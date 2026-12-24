/* MVTC AI – Kho mã hoá, chỉ hoạt động khi app mở từ máy chủ trên máy người dùng (maychu/).
   Mọi thứ được mã hoá trong trình duyệt TRƯỚC khi gửi cho máy chủ:
   - Mật khẩu → PBKDF2-SHA-512 → một nửa mở khoá kho, một nửa chứng minh với máy chủ là đã biết mật khẩu.
   - Khoá kho là 256 bit ngẫu nhiên, chỉ lưu ở dạng đã bọc bằng mật khẩu và bằng mã khôi phục.
   - Tài liệu, ảnh, sổ tay, API key: AES-256-GCM, IV ngẫu nhiên mỗi lần ghi, gắn với tên ô lưu nên không tráo được.
   Máy chủ không bao giờ thấy mật khẩu, khoá kho, tên tệp hay nội dung. */
const Vault = {
  on: !!document.querySelector('meta[name="mvtc-server"]'),
  ITER: 600000, MIN: 12, token: null, enc: null, mac: null, send: false, idle: 15, ai: null, seen: Date.now(), empty: true, leaving: false,

  /* ---------- Tiện ích ---------- */
  rnd: n => crypto.getRandomValues(new Uint8Array(n)),
  b64: u => btoa(Array.from(new Uint8Array(u), c => String.fromCharCode(c)).join('')),
  un64: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  utf: s => new TextEncoder().encode(s),
  async req(method, path, body, raw) {
    const h = { 'X-MVTC': '1' }; if (this.token) h['X-MVTC-Token'] = this.token;
    const r = await fetch('/api/' + path, { method, headers: h, body: body === undefined ? undefined : raw ? body : JSON.stringify(body), cache: 'no-store', credentials: 'omit' });
    if (r.ok) return raw === 'get' ? r.arrayBuffer() : r.json();
    const e = new Error((await r.json().catch(() => ({}))).error || 'HTTP ' + r.status); e.code = r.status;
    if (r.status === 401 && e.message === 'session' && !this.leaving && (App.dirty || App.busyN)) { await this.again(); return this.req(method, path, body, raw); } // còn phần chưa lưu: hỏi mật khẩu tại chỗ, không tải lại trang
    if (r.status === 401 && e.message === 'session' && !this.leaving) { this.leave('Phiên đã hết hạn hoặc kho vừa được mở ở cửa sổ khác. Mời bạn nhập lại mật khẩu.'); return new Promise(() => {}); }
    throw e;
  },
  again() {
    return this.asking ||= this.form('<h1>Nhập lại mật khẩu</h1><p>Phiên đã hết hạn nhưng còn phần chưa lưu. Mở khoá để lưu tiếp.</p><label>Mật khẩu<input type="password" name="p" autocomplete="current-password"></label><button class="btn pri">Mở khoá</button>', async f => { await this.open(f.p.value); return true; }).then(() => { this.closeScreen(); this.asking = null; });
  },
  closeScreen() { $('#lock')?.remove(); document.body.classList.remove('locked'); $('.shell').inert = false; },
  leave(msg) { this.leaving = true; if (msg) sessionStorage.setItem('mvtc-msg', msg); location.reload(); },

  /* ---------- Khoá ---------- */
  async derive(secret, salt, iter) {
    const k = await crypto.subtle.importKey('raw', this.utf(secret.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt, iterations: iter }, k, 512));
    const kek = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const auth = this.b64(b.slice(32)); b.fill(0); return { kek, auth };
  },
  async wrap(dek, kek, kind) { const iv = this.rnd(12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.utf('mvtc-dek-' + kind) }, kek, dek)); return this.b64(new Uint8Array([...iv, ...c])); },
  async unwrap(w, kek, kind) { const b = this.un64(w); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: this.utf('mvtc-dek-' + kind) }, kek, b.slice(12))); },
  async use(dek) {
    const h = await crypto.subtle.importKey('raw', dek, 'HKDF', false, ['deriveKey']), p = i => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: this.utf(i) });
    this.enc = await crypto.subtle.deriveKey(p('mvtc-enc'), h, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    this.mac = await crypto.subtle.deriveKey(p('mvtc-ten'), h, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']);
  },
  /* Mã khôi phục 160 bit, bỏ các chữ dễ nhầm (0/O, 1/I) */
  newCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(this.rnd(32), x => A[x & 31]).join('').match(/.{4}/g).join('-'); },
  code: s => s.toUpperCase().replace(/[^A-Z0-9]/g, ''),
  async create(pass) {
    const dek = this.rnd(32), salt = this.rnd(32), rsalt = this.rnd(32), code = this.newCode();
    const a = await this.derive(pass, salt, this.ITER), r = await this.derive(this.code(code), rsalt, this.ITER);
    const out = await this.req('POST', 'setup', { iter: this.ITER, salt: this.b64(salt), auth: a.auth, wrap: await this.wrap(dek, a.kek, 'p'), rsalt: this.b64(rsalt), rauth: r.auth, rwrap: await this.wrap(dek, r.kek, 'r') });
    this.token = out.token; await this.use(dek); dek.fill(0); return code;
  },
  async login(secret, kind, trust = false) {
    const s = await this.req('GET', 'status'), rec = kind === 'r', k = await this.derive(rec ? this.code(secret) : secret, this.un64(rec ? s.rsalt : s.salt), s.iter);
    const out = await this.req('POST', 'login', { kind, auth: k.auth, ...(trust ? { trust: true } : {}) });
    this.token = out.token; this.send = out.send; this.idle = out.idle; this.prev = { at: out.prev || '', bad: out.bad || 0 };
    return { dek: await this.unwrap(out.wrap, k.kek, kind), auth: k.auth, iter: s.iter };
  },
  async open(secret, kind = 'p', trust = false) { const { dek } = await this.login(secret, kind, trust); await this.use(dek); dek.fill(0); },
  /* Chứng minh lại mật khẩu (không mở phiên mới), dùng khi bật gửi dữ liệu ra mạng */
  async proof(pass) { const s = await this.req('GET', 'status'); return (await this.derive(pass, this.un64(s.salt), s.iter)).auth; },
  /* Đổi mật khẩu hoặc tạo mã khôi phục mới: chỉ bọc lại khoá kho, không phải mã hoá lại tài liệu */
  async rekey(old, oldKind, next, nextKind) {
    const { dek, auth, iter } = await this.login(old, oldKind), salt = this.rnd(32), k = await this.derive(nextKind === 'r' ? this.code(next) : next, salt, iter), p = nextKind === 'r' ? 'r' : '';
    const out = await this.req('POST', 'rekey', { old: auth, oldKind, [p + 'salt']: this.b64(salt), [p + 'auth']: k.auth, [p + 'wrap']: await this.wrap(dek, k.kek, nextKind) });
    this.token = out.token; dek.fill(0);
  },
  why(e, what = 'Mật khẩu') {
    if (e.code === 429) { const s = +e.message || 30; return `Nhập sai nhiều lần nên kho tạm khoá. Thử lại sau ${s > 90 ? Math.ceil(s / 60) + ' phút' : s + ' giây'}.`; }
    if (e.code === 401) return what + ' không đúng.';
    if (e.code === 409 && e.message === 'code') return 'Mã nguồn app đã thay đổi. Đọc cảnh báo phía trên rồi đánh dấu xác nhận.';
    if (e instanceof TypeError) return 'Không kết nối được máy chủ. Hãy chạy lại file 1-MO-MVTC-AI.';
    return 'Có lỗi: ' + e.message;
  },

  /* ---------- Đọc, ghi ô dữ liệu ---------- */
  async name(k) { return [...new Uint8Array(await crypto.subtle.sign('HMAC', this.mac, this.utf(k)))].map(x => x.toString(16).padStart(2, '0')).join(''); },
  chain: new Map(),
  set(k, v) { const p = (this.chain.get(k) || Promise.resolve()).catch(() => {}).then(() => this.put(k, v)); this.chain.set(k, p); return p; },
  async put(k, v) {
    const n = await this.name(k);
    if (v === null || v === undefined) return this.req('DELETE', 'blob/' + n);
    const isB = v instanceof Blob, head = this.utf(JSON.stringify(isB ? { b: 1, type: v.type, name: v.name || '' } : { b: 0 })), body = isB ? new Uint8Array(await v.arrayBuffer()) : this.utf(JSON.stringify(v));
    const plain = new Uint8Array(4 + head.length + body.length); new DataView(plain.buffer).setUint32(0, head.length); plain.set(head, 4); plain.set(body, 4 + head.length);
    const iv = this.rnd(12), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.utf('1|' + k) }, this.enc, plain);
    return this.req('PUT', 'blob/' + n, new Blob([new Uint8Array([1]), iv, c]), true);
  },
  async get(k) {
    let raw; try { raw = new Uint8Array(await this.req('GET', 'blob/' + await this.name(k), undefined, 'get')); } catch (e) { if (e.code === 404) return undefined; throw e; }
    let p; try { if (raw[0] !== 1) throw 0; p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(1, 13), additionalData: this.utf('1|' + k) }, this.enc, raw.subarray(13))); } catch { throw new Error('Dữ liệu bị hỏng hoặc đã bị sửa từ bên ngoài'); }
    const n = new DataView(p.buffer).getUint32(0), h = JSON.parse(new TextDecoder().decode(p.subarray(4, 4 + n))), body = p.subarray(4 + n);
    return h.b ? new File([body], h.name || 'tep', { type: h.type }) : JSON.parse(new TextDecoder().decode(body));
  },
  /* Xoá hẳn những ô không còn sổ tay nào dùng tới */
  async gc(st) {
    const keep = new Set(await Promise.all(['state', 'aikeys', ...st.notebooks.flatMap(n => ['music:' + n.id, ...(n.sources || []).map(s => 'file:' + s.id), ...(n.images || []).map(i => 'img:' + i.id)])].map(k => this.name(k))));
    const { names } = await this.req('GET', 'blobs'); for (const n of names) if (!keep.has(n)) await this.req('DELETE', 'blob/' + n);
  },

  /* ---------- Màn hình khoá ---------- */
  screen(html) {
    let el = $('#lock'); if (!el) { el = document.createElement('div'); el.id = 'lock'; document.body.append(el); document.body.classList.add('locked'); $('.shell').inert = true; }
    el.innerHTML = `<form class="lockbox" novalidate><img src="brand/logo.svg" alt="" width="72" height="72">${html}</form>`; $('input', el)?.focus(); return $('form', el);
  },
  weak(p) {
    if (p.normalize('NFC').length < this.MIN) return `Mật khẩu cần ít nhất ${this.MIN} ký tự. Dễ nhớ nhất là ghép 4–5 từ không liên quan.`;
    if (new Set(p).size < 6 || /(.+?)\1{2,}/.test(p) || /(1234567|abcdefg|qwerty|matkhau|password)/i.test(fold(p).replace(/\s/g, ''))) return 'Mật khẩu này dễ đoán. Hãy dùng chuỗi từ ít gặp hơn.';
    return '';
  },
  form(html, run) {
    return new Promise(done => {
      const f = this.screen(html + '<p class="lock-err" role="alert"></p>'), err = $('.lock-err', f);
      f.onsubmit = async e => {
        e.preventDefault(); const b = $('button.pri', f); if (b.disabled) return; err.textContent = ''; b.disabled = true; const t = b.textContent; b.textContent = 'Đang xử lý…';
        try { const r = await run(f); if (r !== undefined) return done(r); } catch (x) { err.textContent = x.user || this.why(x); }
        b.disabled = false; b.textContent = t;
      };
      $('[data-go]', f)?.addEventListener('click', e => done('go'));
    });
  },
  bad(m) { throw Object.assign(new Error(m), { user: m }); },
  newPass(f) { const p = f.p1.value, w = this.weak(p); if (w) this.bad(w); if (p !== f.p2.value) this.bad('Hai lần nhập không giống nhau.'); return p; },
  async showCode(code, lead) {
    await this.form(`<h1>Mã khôi phục</h1><p>${lead}</p><output class="code">${code}</output><div class="row"><button type="button" class="btn" id="lk-copy">Sao chép</button></div>
      <p>Chép ra giấy và cất nơi an toàn. Quên mật khẩu mà mất cả mã này thì <b>không ai mở lại được kho</b>, kể cả người làm app.</p>
      <label class="tick"><input type="checkbox" name="ok"> Tôi đã cất mã khôi phục</label><button class="btn pri">Vào MVTC AI</button>`, f => f.ok.checked ? true : this.bad('Hãy cất mã rồi đánh dấu vào ô trên.'), $('#lk-copy'));
  },
  async unlock() {
    const msg = sessionStorage.getItem('mvtc-msg') || ''; sessionStorage.removeItem('mvtc-msg');
    if (!crypto?.subtle) { this.screen('<h1>Trình duyệt quá cũ</h1><p>Hãy mở bằng Edge, Chrome hoặc Firefox bản mới.</p>'); return new Promise(() => {}); }
    document.addEventListener('click', e => { if (e.target.id === 'lk-copy') navigator.clipboard.writeText($('#lock .code').textContent).then(() => { e.target.textContent = 'Đã sao chép'; }, () => {}); });
    let st; for (;;) { try { st = await this.req('GET', 'status'); break; } catch (e) { await this.form(`<h1>Chưa kết nối</h1><p>${esc(this.why(e))}</p><button class="btn pri">Thử lại</button>`, () => true); } }
    if (!st.setup) {
      const code = await this.form(`<h1>Tạo kho bảo mật</h1><p>Tài liệu được mã hoá bằng mật khẩu này trước khi ghi xuống máy. Mật khẩu không được lưu ở đâu cả.</p>
        <label>Mật khẩu mới<input type="password" name="p1" autocomplete="new-password"></label><label>Nhập lại<input type="password" name="p2" autocomplete="new-password"></label>
        <button class="btn pri">Tạo kho</button>`, f => this.create(this.newPass(f)));
      await this.showCode(code, 'Dùng mã này để mở kho nếu bạn quên mật khẩu. Mã chỉ hiện một lần.');
    } else for (;;) {
      // Mã nguồn app khác lần mở trước: báo rõ tệp nào, chỉ mở khi người dùng xác nhận là vừa cập nhật
      const ch = st.changed || [], warn = ch.length ? `<div class="lock-warn" role="alert"><b>Mã nguồn app đã thay đổi kể từ lần mở khoá trước</b> (${ch.length} tệp: ${esc(ch.slice(0, 6).join(', '))}${ch.length > 6 ? '…' : ''}). Nếu bạn vừa cập nhật app thì không sao. Nếu không, <b>đừng nhập mật khẩu</b>: tắt máy chủ và kiểm tra máy.</div><label class="tick"><input type="checkbox" name="trust"> Tôi vừa cập nhật app, tin các thay đổi này</label>` : '';
      const r = await this.form(`<h1>MVTC AI đang khoá</h1>${msg ? `<p>${esc(msg)}</p>` : ''}${warn}<label>Mật khẩu<input type="password" name="p" autocomplete="current-password"></label><button class="btn pri">Mở khoá</button><button type="button" class="link" data-go>Quên mật khẩu</button>`,
        async f => { if (ch.length && !f.trust.checked) this.bad('Hãy đọc cảnh báo và đánh dấu xác nhận trước.'); await this.open(f.p.value, 'p', !!ch.length); return true; });
      if (r === true) break;
      const q = await this.form(`<h1>Mở bằng mã khôi phục</h1><label>Mã khôi phục<input name="c" autocomplete="off" spellcheck="false"></label><label>Mật khẩu mới<input type="password" name="p1" autocomplete="new-password"></label><label>Nhập lại<input type="password" name="p2" autocomplete="new-password"></label><button class="btn pri">Đặt mật khẩu mới</button><button type="button" class="link" data-go>Quay lại</button>`,
        async f => { const p = this.newPass(f); try { await this.rekey(f.c.value, 'r', p, 'p'); } catch (e) { if (e.code === 401) this.bad('Mã khôi phục không đúng.'); throw e; } await this.open(p, 'p', !!(st.changed || []).length); return true; });
      if (q === true) break;
    }
    this.closeScreen();
    this.ai = await this.get('aikeys'); this.watch(); this.told();
  },
  /* Sau khi mở: báo lần mở khoá trước và số lần nhập sai từ đó, để phát hiện người khác thử mở */
  told() {
    const p = this.prev; if (!p?.at) return;
    const t = new Date(p.at), when = isNaN(t) ? '' : t.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
    toast(`Lần mở khoá trước: ${when}.${p.bad ? ` Có ${p.bad} lần nhập sai mật khẩu kể từ đó, nếu không phải bạn thì hãy đổi mật khẩu.` : ''}`, p.bad ? 'err' : '');
  },
  /* ---------- Bản sao lưu mã hoá (.mvtc): chạy cả khi không có máy chủ ---------- */
  MAGIC: 'MVTC-SEAL-1',
  async sealKey(pass, salt) { const k = await crypto.subtle.importKey('raw', this.utf(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-512', salt, iterations: this.ITER }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); },
  async seal(text, pass) {
    const salt = this.rnd(32), iv = this.rnd(12), m = this.utf(this.MAGIC), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: m }, await this.sealKey(pass, salt), this.utf(text)));
    return new Blob([m, salt, iv, c], { type: 'application/octet-stream' });
  },
  isSeal(buf) { return new TextDecoder().decode(new Uint8Array(buf).slice(0, this.MAGIC.length)) === this.MAGIC; },
  async unseal(buf, pass) {
    const b = new Uint8Array(buf), n = this.MAGIC.length, m = b.slice(0, n);
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(n + 32, n + 44), additionalData: m }, await this.sealKey(pass, b.slice(n, n + 32)), b.slice(n + 44))); }
    catch { throw new Error('Mật khẩu bản sao lưu không đúng, hoặc file đã bị sửa'); }
  },

  /* ---------- Tự khoá khi không dùng ---------- */
  watch() {
    this.seen = Date.now(); let ping = Date.now();
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(e => document.addEventListener(e, () => { this.seen = Date.now(); }, { passive: true, capture: true }));
    const tick = () => {
      if (this.leaving) return;
      const work = App.busyN || App.ctrl || Sao.ctrl || !$('#presenter').hidden; // đang tạo slide, đang trả lời, đang trình chiếu thì không khoá giữa chừng
      if (!work && Date.now() - this.seen > this.idle * 60000) return this.lock('Kho tự khoá vì bạn không dùng một lúc.');
      if ((work || this.seen > ping) && Date.now() - ping > 50000) { ping = Date.now(); this.req('POST', 'ping').catch(() => {}); }
    };
    setInterval(tick, 10000); document.addEventListener('visibilitychange', tick);
    // Ctrl+Shift+L: khoá ngay, khi phải rời máy gấp
    document.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) { e.preventDefault(); this.lock(); } });
    window.addEventListener('beforeunload', e => { if (App.dirty && !this.leaving) e.preventDefault(); });
    const b = document.createElement('button'); b.className = 'nav'; b.id = 'lock-btn'; b.title = 'Bảo mật và khoá kho'; b.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg><span>Bảo mật</span>';
    b.onclick = () => this.panel(); $('#ai-pill').before(b);
  },
  async lock(msg = 'Đã khoá kho.') { if (App.dirty && !await App.flush()) return toast('Chưa lưu được nên chưa khoá. Kiểm tra máy chủ.', 'err'); this.leaving = true; try { await this.req('POST', 'logout'); } catch {} this.leave(msg); },

  /* ---------- Bảng Bảo mật ---------- */
  async panel() {
    const [s, { log }] = await Promise.all([this.req('GET', 'settings'), this.req('GET', 'log')]);
    App.modal('Bảo mật', `<div class="sec">
      <p>Kho đang mở trên máy này. Tài liệu, ảnh, sổ tay và API key đều được mã hoá AES-256 trước khi ghi xuống đĩa.</p>
      ${this.prev?.at ? `<p class="muted">Lần mở khoá trước: ${esc(new Date(this.prev.at).toLocaleString('vi-VN'))}${this.prev.bad ? ` · ${this.prev.bad} lần nhập sai trước lần mở này` : ''}. Phím tắt khoá ngay: Ctrl+Shift+L.</p>` : ''}
      <div class="row"><button class="btn pri" id="sc-lock">Khoá ngay</button><label class="in-l">Tự khoá sau <select id="sc-idle">${[5, 15, 30, 60].map(m => `<option value="${m}" ${m === s.idle ? 'selected' : ''}>${m} phút</option>`).join('')}</select></label></div>
      <label class="tick"><input type="checkbox" id="sc-send" ${s.send ? 'checked' : ''}><span><b>Cho phép dùng AI qua mạng</b><br><small>Bật: câu hỏi và phần tài liệu liên quan được gửi tới nhà cung cấp AI bạn chọn. Tắt: trình duyệt chặn app gửi dữ liệu tới AI, chỉ còn tìm và trích nguyên văn.</small></span></label>
      <div class="row"><button class="btn" id="sc-pass">Đổi mật khẩu</button><button class="btn" id="sc-code">Tạo mã khôi phục mới</button></div>
      <details class="opt"><summary>Nhật ký mở khoá</summary><pre class="slog">${esc(log.slice().reverse().join('\n'))}</pre></details></div>`);
    $('#sc-lock').onclick = () => this.lock();
    $('#sc-idle').onchange = async e => { this.idle = (await this.req('POST', 'settings', { idle: +e.target.value })).idle; toast('Đã đổi thời gian tự khoá.'); };
    $('#sc-send').onchange = async e => {
      if (!e.target.checked) { await this.req('POST', 'settings', { send: false }); return this.lock('Đã chặn gửi ra ngoài. Mở khoá để áp dụng.'); }
      e.target.checked = false; // bật gửi ra mạng phải nhập lại mật khẩu
      this.ask('Cho phép dùng AI qua mạng', '<p>Khi bật, câu hỏi và phần tài liệu liên quan được gửi tới nhà cung cấp AI bạn chọn, và app được tìm ảnh trên Wikimedia Commons (chỉ gửi từ khoá). Nhập mật khẩu để xác nhận.</p><label>Mật khẩu<input type="password" name="old" autocomplete="current-password"></label>', async f => { await this.req('POST', 'settings', { send: true, auth: await this.proof(f.old.value) }); this.lock('Đã cho phép dùng AI. Mở khoá để áp dụng.'); });
    };
    $('#sc-pass').onclick = () => this.ask('Đổi mật khẩu', '<label>Mật khẩu hiện tại<input type="password" name="old" autocomplete="current-password"></label><label>Mật khẩu mới<input type="password" name="p1" autocomplete="new-password"></label><label>Nhập lại<input type="password" name="p2" autocomplete="new-password"></label>', async f => { await this.rekey(f.old.value, 'p', this.newPass(f), 'p'); App.closeModal(); toast('Đã đổi mật khẩu.'); });
    $('#sc-code').onclick = () => this.ask('Tạo mã khôi phục mới', '<p>Mã cũ sẽ hết hiệu lực.</p><label>Mật khẩu hiện tại<input type="password" name="old" autocomplete="current-password"></label>', async f => { const c = this.newCode(); await this.rekey(f.old.value, 'p', c, 'r'); App.modal('Mã khôi phục mới', `<p>Chép ra giấy, cất nơi an toàn. Mã chỉ hiện một lần.</p><output class="code">${c}</output><div class="row end"><button class="btn pri" data-close>Tôi đã cất mã</button></div>`); });
  },
  ask(title, html, run) {
    App.modal(title, `<form class="form" id="sc-f">${html}<p class="lock-err" role="alert"></p><div class="row end"><button type="button" class="btn" data-close>Huỷ</button><button class="btn pri">Đồng ý</button></div></form>`);
    $('#sc-f').onsubmit = async e => { e.preventDefault(); const f = e.target, b = $('button.pri', f); b.disabled = true; $('.lock-err', f).textContent = ''; try { await run(f); } catch (x) { $('.lock-err', f).textContent = x.user || this.why(x); b.disabled = false; } };
  }
};

if (Vault.on) {
  Store.open = () => Vault.unlock();
  Store.get = k => Vault.get(k);
  Store.set = async (k, v) => { try { await Vault.set(k, v); return true; } catch (e) { if (!(e instanceof TypeError)) console.warn('Không lưu được:', e.message); return false; } };
}

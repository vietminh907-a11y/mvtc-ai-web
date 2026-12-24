/* Ứng dụng: sổ tay, nguồn, trò chuyện với agent, studio, hộp thoại. */
const App = {
  st: { notebooks: [], cur: null }, busyN: 0, ctrl: null,
  nb() { return this.st.notebooks.find(n => n.id === this.st.cur) || this.st.notebooks[0]; },

  async start() {
    await Store.open();
    let saved; try { saved = await Store.get('state'); } catch (e) { Vault.screen(`<h1>Không đọc được kho</h1><p>${esc(e.message)}. App dừng lại để không ghi đè. Hãy chép lại thư mục dulieu từ bản sao lưu gần nhất rồi mở lại.</p>`); return; }
    if (saved?.notebooks?.length) this.st = saved;
    else { this.st.notebooks = [this.sampleNotebook()]; this.st.cur = this.st.notebooks[0].id; }
    this.bind(); this.renderAll(); this.dressOld();
    if (Vault.on) { if (saved) Vault.gc(this.st).catch(() => {}); else this.save(); $('#savestate').textContent = 'Tài liệu được mã hoá và lưu trên máy của bạn.'; }
    AI.init(() => this.refreshAI());
  },
  saveT: null, dirty: false, rev: 0,
  save() { this.dirty = true; this.rev++; clearTimeout(this.saveT); this.saveT = setTimeout(() => this.flush(), 400); },
  async flush() {
      clearTimeout(this.saveT); this.dirty = true; const rev = this.rev;
      const data = JSON.parse(JSON.stringify(this.st, (k, v) => k === '_t' ? undefined : v));
      const ok = await Store.set('state', data);
      if (ok && rev === this.rev) this.dirty = false;
      $('#savestate').textContent = ok ? (Vault.on ? 'Đã mã hoá và lưu trên máy của bạn' : 'Đã lưu trên trình duyệt này') : Vault.on ? 'Chưa lưu được: máy chủ không phản hồi' : 'Chưa lưu được (trình duyệt chặn bộ nhớ)';
      if (!ok && Vault.on) { if (!this.warned) toast('Chưa lưu được vì máy chủ không phản hồi. App sẽ tự thử lại, đừng đóng trang này.', 'err'); this.warned = true; this.dirty = true; clearTimeout(this.saveT); this.saveT = setTimeout(() => this.flush(), 5000); } else this.warned = false;
      return ok;
  },

  /* ---------- Sổ tay ---------- */
  newNotebook(title = 'Sổ tay mới') {
    return { id: uid(), title, seq: 0, sources: [], notes: [], chat: [], deck: null, guide: null, created: Date.now() };
  },
  addSource(nb, name, type, text, scan) {
    nb.seq = (nb.seq || 0) + 1;
    const tag = 'S' + nb.seq;
    text = fixText(text); name = String(name).normalize('NFC');
    const enc = legacyVN(text);
    if (enc) toast(`“${name}” được gõ bằng bảng mã cũ ${enc}, chữ sẽ hiện sai dấu. Hãy chuyển sang Unicode (Unikey → Công cụ chuyển mã) rồi tải lại để slide đúng phông.`, 'err');
    const chunks = chunkText(text).map((t, i) => ({ id: `${tag}-${i + 1}`, text: t }));
    const s = { id: uid(), tag, name, type, text, chunks, on: true, words: text.split(/\s+/).filter(Boolean).length, summary: scan?.summary || '', topics: scan?.topics || [], added: Date.now() };
    nb.sources.push(s); return s;
  },
  sampleNotebook() {
    const nb = this.newNotebook('Sao Mai Omnichannel 2026');
    nb.sample = true;
    SEED_SOURCES.forEach((s, i) => this.addSource(nb, s.name, s.type, s.text, SEED_SCAN[i]));
    nb.notes = SEED_NOTES.map(n => ({ ...n, id: uid(), at: Date.now() }));
    nb.chat = clone(SEED_CHAT);
    nb.deck = clone(SEED_DECK);
    nb.guide = { overview: 'Ba tài liệu nội bộ của một chuỗi bán lẻ: kết quả kinh doanh 2025, khảo sát khách hàng và đề xuất dự án Omnichannel 80 tỷ đồng nhằm xử lý điểm nghẽn ở quầy thanh toán.', questions: ['Dự án Omnichannel hoàn vốn sau bao lâu?', 'Vì sao doanh thu quý 4 tăng mạnh?', 'Rủi ro lớn nhất khi triển khai là gì?'] };
    return nb;
  },

  /* ---------- Vẽ giao diện ---------- */
  renderAll() { this.renderHeader(); this.renderSources(); this.renderChat(); this.renderStudio(); const nb = this.nb(); Img.load(nb).then(() => nb === this.nb() && this.renderStudio()); },
  renderOverview() {
    const nb = this.nb(); if (!nb) return;
    const on = nb.sources.filter(s => s.on), d = nb.deck, h = new Date().getHours(), n = v => v.toLocaleString('vi-VN');
    $('#ov-hi').textContent = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    $('#ov-lead').textContent = nb.sources.length ? `Sổ tay “${nb.title}” có ${on.length} tài liệu đang dùng. Hỏi ngay, hoặc chọn một việc bên dưới.` : 'Thêm tài liệu của bạn, rồi hỏi hoặc nhờ AI dựng slide.';
    const cards = [
      ['data-tab="sources"', 'quote', 'Thêm tài liệu', nb.sources.length ? `${nb.sources.length} tài liệu, ${n(on.reduce((a, s) => a + (s.words || 0), 0))} chữ đang dùng` : 'PDF, Word, PowerPoint hoặc văn bản'],
      ['data-tab="chat"', 'talk', 'Hỏi AI', 'Trả lời theo tài liệu, bấm được vào đoạn gốc'],
      ['data-do="newdeck"', 'chart', 'Tạo slide', 'Có hình ở mọi slide, xuất được PowerPoint']
    ];
    $('#ov-cards').innerHTML = cards.map(([go, art, t, p]) => `<button class="step" ${go}><img alt="" src="${esc(Art.url(art, null, 'card'))}"><div><b>${t}</b><span>${esc(p)}</span></div></button>`).join('');
    $('#ov-deck').innerHTML = d ? `<button class="deck-prev" data-do="deck" aria-label="Mở bài ${esc(d.title)}">${Deck.render(d.slides[0], d.theme)}</button><p class="muted">${esc(d.title)} · ${d.slides.length} slide</p>`
      : '<div class="card empty">Chưa có bài nào. Bấm “Tạo slide” để AI dựng từ tài liệu.</div>';
    $('#ov-src').innerHTML = nb.sources.length ? nb.sources.slice(0, 5).map(s => `<li><button data-view="${s.id}"><b>${esc(s.name)}</b><small>${n(s.words || 0)} chữ${s.scanning ? ' · đang đọc…' : ''}</small></button></li>`).join('') : '<li class="empty">Chưa có tài liệu.</li>';
  },
  renderHeader() {
    const cur = this.nb();
    $('#nb-select').innerHTML = this.st.notebooks.map(n => `<option value="${n.id}" ${n === cur ? 'selected' : ''}>${esc(n.title)}</option>`).join('');
    $('#nb-list').innerHTML = this.st.notebooks.map(n => `<button data-nb="${n.id}" ${n === cur ? 'aria-current="true"' : ''}><svg class="ic"><use href="#i-folder"/></svg><span>${esc(n.title)}</span><small>${n.sources.length || ''}</small></button>`).join('');
    $('#nb-title').textContent = cur.title;
    $('#nb-sample').hidden = !cur.sample;
  },
  pickNotebook(id) { Sao.reset(); this.st.cur = id; Deck.hist = []; Deck.fut = []; Cite.cache = null; this.save(); this.renderAll(); },
  /* Bộ slide cũ chưa có hình: gắn hình ngay khi mở sổ tay */
  async dressOld() { const nb = this.nb(), d = nb.deck; if (!d || d.slides.every(s => s.img)) return; await Img.load(nb); await Img.dress(nb, d); this.save(); this.renderStudio(); },
  refreshAI() {
    const p = $('#ai-pill'); p.firstElementChild.textContent = AI.label(); p.dataset.mode = AI.mode; p.title = AI.mode === 'api' ? 'Đội AI: ' + AI.names(Object.keys(PROVIDERS).filter(k => AI.cfg.keys[k])) : 'Đội AI';
    $('#pptx-btn').hidden = !(window.PptxGenJS && (AI.downloads || !AI.inClaude));
    $('#exp-nb').hidden = !(AI.downloads || !AI.inClaude);
    this.renderOverview();
  },
  renderSources() {
    const nb = this.nb();
    $('#src-count').textContent = nb.sources.length ? `${nb.sources.filter(s => s.on).length}/${nb.sources.length}` : '';
    $('#src-list').innerHTML = nb.sources.length ? nb.sources.map(s => `
      <li class="src ${s.on ? '' : 'off'}" data-id="${s.id}">
        <input type="checkbox" ${s.on ? 'checked' : ''} aria-label="Dùng nguồn ${esc(s.name)}" data-act="toggle">
        <button class="src-main" data-act="view"><span class="tag">${s.tag}</span><b>${esc(s.name)}</b><small>${s.words.toLocaleString('vi-VN')} chữ · ${s.chunks.length} đoạn${s.scanning ? ' · đang đọc…' : ''}</small><span class="sum">${esc(s.summary || '')}</span></button>
        <button class="icon" data-act="del" aria-label="Xoá nguồn">×</button>
      </li>`).join('') : `<li class="empty">Chưa có tài liệu. Kéo thả tệp vào ô phía trên hoặc bấm “Chọn tệp”.</li>`;
    $('#chk-all').checked = nb.sources.length > 0 && nb.sources.every(s => s.on); $('.chkall').hidden = nb.sources.length < 2;
    this.renderHeader(); this.renderOverview();
  },
  renderChat() {
    const nb = this.nb(), g = nb.guide;
    const qs = g?.questions?.length ? g.questions : nb.sources.flatMap(s => (s.topics || []).slice(0, 1)).slice(0, 3).map(t => `Tóm tắt về ${t}`);
    $('#guide').innerHTML = nb.sources.length ? `<h2>${esc(nb.title)}</h2><p>${esc(g?.overview || nb.sources.map(s => s.summary).filter(Boolean).join(' ') || 'Đã nạp ' + nb.sources.length + ' nguồn.')}</p>` : `<h2>${esc(nb.title)}</h2><p>Thêm tài liệu trước, rồi hỏi bất cứ điều gì về chúng.</p><button class="btn pri" style="margin-top:12px" data-tab="sources">Thêm tài liệu</button>`;
    $('#suggest').innerHTML = qs.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('') + (nb.sources.length ? `<button class="chip ghost" id="guide-refresh">Làm mới tổng quan</button>` : '');
    $('#msgs').innerHTML = nb.chat.map((m, i) => this.msgHTML(m, i)).join('') || `<div class="hello"><img alt="" src="${esc(Art.url('talk', null, 'spot'))}"><p>Hỏi một câu, nhờ tóm tắt, so sánh, hoặc bảo “làm 10 slide” để dựng bài trình chiếu.</p></div>`;
    $('#chat').classList.toggle('has-msgs', nb.chat.length > 0);
    this.scrollChat(); this.renderOverview();
  },
  msgHTML(m, i) {
    if (m.role === 'user') return `<div class="msg me">${esc(m.text)}</div>`;
    return `<div class="msg ai" data-i="${i}"><div class="mdx">${md(m.text)}</div>${m.steps?.length ? `<details class="steps"><summary>AI đã làm ${m.steps.length} bước</summary><ul>${m.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : ''}<div class="msg-act"><button data-act="note">Lưu vào ghi chú</button><button data-act="copy">Sao chép</button></div></div>`;
  },
  scrollChat() { const m = $('#msgs'); m.scrollTop = m.scrollHeight; },
  renderStudio() {
    const nb = this.nb(), d = nb.deck;
    $('#deck-card').innerHTML = d ? `<button class="deck-prev" id="deck-open" aria-label="Mở bài trình chiếu">${Deck.render(d.slides[0], d.theme)}</button>
      <div class="dinfo"><h3>${esc(d.title)}</h3><p>${d.slides.length} slide · ${esc(THEMES[d.theme]?.name || '')}</p>
      <div class="row"><button class="btn pri" id="deck-edit">Mở bài trình chiếu</button><button class="btn" id="deck-new">Tạo bài mới</button></div></div>`
      : `<img class="hero" alt="" src="${esc(Art.url('chart', null, 'card'))}"><div class="dinfo"><h3>Bài trình chiếu</h3><p>AI đọc hết tài liệu, lập dàn ý, viết slide, chọn hình cho từng slide và đối chiếu lại với nguồn.</p><button class="btn pri" id="deck-new">Tạo bài trình chiếu</button></div>`;
    const kinds = { briefing: 'Tóm tắt', faq: 'FAQ', study: 'Đề cương', timeline: 'Mốc thời gian', mindmap: 'Sơ đồ', quiz: 'Trắc nghiệm', audio: 'Podcast', chat: 'Từ chat', mine: 'Ghi chú' };
    $('#notes').innerHTML = nb.notes.length ? nb.notes.map(n => `<li><button data-note="${n.id}"><small>${kinds[n.kind] || 'Ghi chú'}</small><b>${esc(n.title)}</b></button></li>`).join('') : '<li class="empty">Nội dung bạn tạo và câu trả lời bạn lưu sẽ nằm ở đây.</li>';
    this.renderOverview();
  },

  /* ---------- Thêm và quét nguồn ---------- */
  async addFiles(files) {
    const nb = this.nb();
    for (const f of files) {
      if (f.size > 250e6) { toast(`${f.name}: file quá lớn (tối đa 250 MB).`, 'err'); continue; }
      this.busy(true, `Đang đọc ${f.name}…`);
      try {
        const text = (await Parse.file(f, m => this.busyMsg(`${f.name}: ${m}`))).trim();
        if (text.length < 20) { toast(`${f.name}: không trích được chữ (file ảnh scan cần OCR).`, 'err'); continue; }
        const s = this.addSource(nb, f.name, Parse.kind(f.name), text);
        if (Vault.on) { this.busyMsg(`${f.name}: đang mã hoá bản gốc…`); if (await Store.set('file:' + s.id, f)) s.orig = f.size; else toast(`Chưa lưu được bản gốc ${f.name}.`, 'err'); }
        this.busyMsg(`${f.name}: đang lấy ảnh trong tài liệu…`);
        const pics = await Img.extract(nb, f, f.name).catch(() => 0);
        if (pics) toast(`Đã lấy ${pics} ảnh trong ${f.name} để dùng cho slide.`);
        this.renderSources(); this.save();
        this.scan(nb, s);
      } catch (e) { toast(`${f.name}: ${e.message}`, 'err'); }
      finally { this.busy(false); }
    }
  },
  addPasted(title, text) {
    const nb = this.nb();
    if (text.trim().length < 20) return toast('Văn bản quá ngắn.', 'err');
    const s = this.addSource(nb, title.trim() || 'Văn bản dán ' + (nb.seq + 1), 'txt', text.trim());
    this.renderSources(); this.save(); this.scan(nb, s);
  },
  async scan(nb, s) {
    s.scanning = true; this.renderSources();
    try {
      const r = await AI.json(`Đọc tài liệu và trả về {"summary":"tóm tắt 2-3 câu, nêu số liệu chính","topics":["4-6 chủ đề ngắn ≤4 từ"]}.\nTÀI LIỆU "${s.name}":\n${s.text.slice(0, 30000)}`, { tier: 'default' });
      s.summary = String(r.summary || ''); s.topics = (r.topics || []).map(String).slice(0, 8);
    } catch (e) {
      if (e.message !== 'offline') toast('Quét bằng AI lỗi, dùng quét nhanh: ' + e.message, 'err');
      s.summary = sentences(s.text).slice(0, 2).join(' ') || s.text.slice(0, 240);
      s.topics = keywords(s.text, 6);
    }
    s.scanning = false; this.renderSources(); this.save();
    if (this.nb() === nb) { this.refreshGuide(true); }
    toast(`Đã quét xong ${s.name}`);
  },
  async refreshGuide(quiet) {
    const nb = this.nb(); if (!nb.sources.length) return;
    try {
      const g = await AI.json(`Viết tổng quan sổ tay từ các nguồn: {"overview":"3 câu nêu các nguồn nói về gì và điểm đáng chú ý nhất","questions":["3 câu hỏi hay nên hỏi, ≤12 từ"]}\n${nb.sources.filter(s => s.on).map(s => `${s.tag} ${s.name}: ${s.summary}`).join('\n')}`, { tier: 'default' });
      nb.guide = { overview: String(g.overview || ''), questions: (g.questions || []).map(String).slice(0, 4) };
    } catch (e) {
      if (e.message !== 'offline' && !quiet) toast(e.message, 'err');
      const on = nb.sources.filter(s => s.on);
      nb.guide = { overview: on.map(s => s.summary).join(' '), questions: on.flatMap(s => (s.topics || []).slice(0, 1)).slice(0, 3).map(t => `${t} có điểm gì đáng chú ý?`) };
    }
    this.save(); this.renderChat();
  },

  /* ---------- Agent trò chuyện ---------- */
  async ask(q) {
    q = q.trim(); const nb = this.nb();
    if (!q || this.ctrl) return;
    if (!nb.sources.some(s => s.on)) return toast('Hãy thêm hoặc bật ít nhất một nguồn trước.', 'err');
    await this.needAI(); if (this.ctrl || this.nb() !== nb) return;
    nb.chat.push({ role: 'user', text: q });
    const m = { role: 'ai', text: '', steps: [] }; nb.chat.push(m);
    this.renderChat();
    const el = $(`#msgs .msg.ai[data-i="${nb.chat.length - 1}"] .mdx`);
    el.innerHTML = '<span class="typing">Đang tra cứu nguồn…</span>';
    this.ctrl = new AbortController(); $('#send').textContent = 'Dừng';
    const deep = this.mode === 'deep', hits = search(nb, q, 12);
    const ctx = await this.context(nb, q, hits, deep, m);
    let pendingDeck = null;
    const tools = [
      { name: 'search_sources', description: 'Tìm các đoạn liên quan trong nguồn của sổ tay. Dùng khi cần thêm bằng chứng.', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
        execute: ({ query }) => { const r = search(nb, query, 6); m.steps.push(`Tìm thêm: “${query}” → ${r.length} đoạn`); return r.map(x => ({ id: x.c.id, source: x.s.name, text: x.c.text })); } },
      { name: 'read_source', description: 'Đọc toàn văn một nguồn theo mã (vd "S2").', inputSchema: { type: 'object', properties: { tag: { type: 'string' } }, required: ['tag'] },
        execute: ({ tag }) => { const s = nb.sources.find(x => x.tag === tag); if (!s) throw new Error('Không có nguồn ' + tag); m.steps.push(`Đọc toàn văn ${tag}`); return s.chunks.map(c => `[${c.id}] ${c.text}`).join('\n\n').slice(0, 12000); } },
      { name: 'create_deck', description: 'Tạo bài trình chiếu PowerPoint từ nguồn khi người dùng yêu cầu slide/thuyết trình.', inputSchema: { type: 'object', properties: { focus: { type: 'string' }, count: { type: 'number' }, audience: { type: 'string' } } },
        execute: (a) => { pendingDeck = a; m.steps.push('Lên lịch tạo bài trình chiếu'); return 'Sẽ tạo deck ngay sau câu trả lời này.'; } },
      { name: 'save_note', description: 'Lưu một ghi chú vào sổ tay.', inputSchema: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' } }, required: ['title', 'content'] },
        execute: ({ title, content }) => { nb.notes.unshift({ id: uid(), kind: 'chat', title: String(title), body: String(content), at: Date.now() }); m.steps.push('Lưu ghi chú: ' + title); this.renderStudio(); return 'Đã lưu.'; } }
    ];
    let pendingEdit = '';
    if (nb.deck) tools.push({ name: 'edit_deck', description: `Sửa bài trình chiếu đang có ("${nb.deck.title}", ${nb.deck.slides.length} slide) khi người dùng yêu cầu thay đổi bài đó. Ghi lại đầy đủ yêu cầu.`, inputSchema: { type: 'object', properties: { request: { type: 'string' } }, required: ['request'] },
      execute: ({ request }) => { pendingEdit = String(request); m.steps.push('Chuyển cho Sao sửa bài trình chiếu'); return 'Trợ lý Sao sẽ mở bài và sửa ngay sau câu trả lời này. Chỉ cần nói ngắn gọn là đang chuyển sang sửa bài.'; } });
    const hist = nb.chat.slice(-10, -2).map(x => ({ role: x.role === 'user' ? 'user' : 'assistant', content: x.text })).filter(x => x.content);
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const prompt = `Bạn là chuyên gia nghiên cứu tài liệu của sổ tay "${nb.title}". Trả lời bằng ngôn ngữ của câu hỏi, chỉ dựa trên nguồn. Câu đầu tiên trả lời thẳng câu hỏi; sau đó mới là dẫn chứng, so sánh giữa các nguồn, nguyên nhân, ý nghĩa nếu nguồn có. Sau mỗi khẳng định ghi mã đoạn như [S1-2]. Con số, tên riêng, mốc thời gian chép đúng nguyên văn; phép tính thì nêu cách tính. Nguồn mâu thuẫn nhau thì chỉ ra. Nguồn không có thông tin thì nói rõ thiếu gì, không đoán. Dùng Markdown gọn, bảng khi so sánh từ 3 mục trở lên.${deep ? ' Câu hỏi cần trả lời kỹ: xét đủ các khía cạnh, tra thêm bằng công cụ khi thấy thiếu bằng chứng.' : ''} Bạn có công cụ: search_sources, read_source, create_deck (khi được yêu cầu làm slide/thuyết trình), save_note (khi được yêu cầu ghi lại).
Danh sách nguồn: ${nb.sources.filter(s => s.on).map(s => `${s.tag}=${s.name}`).join('; ')}

ĐOẠN LIÊN QUAN:
${ctx || '(không tìm thấy đoạn khớp — hãy dùng search_sources hoặc read_source)'}

CÂU HỎI: ${q}`;
    try {
      const text = await AI.ask([...hist, { role: 'user', content: prompt }], {
        tools, signal: this.ctrl.signal, tier: deep ? 'deep' : 'default', council: deep,
        onStep: t => { m.steps.push(t); if (!m.text) { el.innerHTML = `<span class="typing">${esc(t)}…</span>`; } }, onBy: p => m.steps.push('Bản cuối: ' + PROVIDERS[p].name + ' · ' + (AI.cfg.models[p] || (p === 'anthropic' && AI._best) || PROVIDERS[p].model)),
        onText: ({ text }) => { m.text = text; el.innerHTML = md(text); this.scrollChat(); }
      });
      m.text = text;
      if (deep) {
        const st = document.createElement('p'); st.className = 'typing'; st.textContent = 'Đang tự kiểm tra lại với tài liệu…'; el.append(st); this.scrollChat();
        const r = await Verify.revise(text, q, ctx, nb, this.ctrl.signal).catch(e => { if (e.name === 'AbortError') throw e; return { text, cites: 0, bad: [] }; });
        m.text = r.text; m.steps.push(`Tự kiểm tra ${r.cites} trích dẫn: ${r.fixed ? `đã sửa ${r.fixed} chỗ` : ''}${r.fixed && r.bad.length ? ', ' : ''}${r.bad.length ? `còn ${r.bad.length} chỗ nên xem lại: ${r.bad.slice(0, 3).join('; ')}` : r.fixed ? '' : 'khớp với tài liệu'}`);
      } else { const r = Verify.answer(text, nb); if (r.bad.length) m.steps.push(`Nên xem lại: ${r.bad.slice(0, 3).join('; ')}`); }

    } catch (e) {
      if (e.name === 'AbortError' || /abort/i.test(e.message)) m.text ||= '_Đã dừng._';
      else if (e.message === 'offline') { const r = this.offlineAnswer(nb, q, hits); m.text = r.text; pendingDeck = r.deck; m.steps.push('Trả lời bằng trích đoạn (chế độ ngoại tuyến)'); }
      else m.text = 'Lỗi: ' + e.message;
    }
    this.ctrl = null; $('#send').textContent = 'Gửi';
    this.save(); this.renderChat(); this.renderStudio();
    if (pendingEdit && !pendingDeck && this.nb() === nb) { Deck.open(0); Sao.send(pendingEdit); }
    if (pendingDeck) Deck.generate({ count: pendingDeck.count ? Math.min(40, Math.max(4, +pendingDeck.count)) : 0, audience: pendingDeck.audience || 'Giảng viên và lớp học', tone: 'Giảng dạy, mạch lạc', lang: 'tiếng Việt', purpose: 'Thuyết trình môn học', req: q, focus: pendingDeck.focus || '', theme: 'auto', chinhluan: VANPHONG.genres.includes(Style.detect(nb)) });
  },
  mode: localStorage.getItem('mvtc-mode') || 'deep',
  /* Phần tài liệu gửi kèm câu hỏi: tài liệu vừa phải thì gửi đủ; dài thì tách câu hỏi thành nhiều truy vấn, gộp đoạn khớp và đoạn liền kề */
  async context(nb, q, hits, deep, m) {
    const all = nb.sources.filter(s => s.on).flatMap(s => s.chunks.map(c => ({ s, c }))), total = all.reduce((a, x) => a + x.c.text.length, 0);
    const out = l => l.map(r => `[${r.c.id}] (${r.s.name})\n${r.c.text}`).join('\n\n');
    if (AI.mode !== 'offline' && total <= (deep ? 70000 : 24000)) { m.steps.push(`Đọc toàn bộ ${nb.sources.filter(s => s.on).length} tài liệu (${all.length} đoạn)`); return out(all); }
    const pick = new Set(hits.map(h => h.c.id));
    if (deep && AI.mode !== 'offline') {
      try {
        const r = await AI.json(`Tách câu hỏi thành 3-5 truy vấn tìm kiếm ngắn (từ khoá, từ đồng nghĩa, thuật ngữ có thể có trong tài liệu) để tìm đủ bằng chứng. Trả về {"queries":[""]}.\nTài liệu: ${nb.sources.filter(s => s.on).map(s => s.name + ' (' + (s.topics || []).join(', ') + ')').join('; ')}\nCÂU HỎI: ${q}`, { tier: 'default', signal: this.ctrl?.signal });
        const qs = (r.queries || []).map(String).slice(0, 5); for (const x of qs) search(nb, x, 7).forEach(h => pick.add(h.c.id));
        m.steps.push('Tách câu hỏi: ' + qs.join(' · '));
      } catch (e) { if (e.name === 'AbortError') throw e; }
      all.forEach((x, i) => { if (hits.slice(0, 5).some(h => h.c.id === x.c.id)) [i - 1, i + 1].forEach(j => { if (all[j]?.s === x.s) pick.add(all[j].c.id); }); });
    }
    let len = 0; const list = all.filter(x => pick.has(x.c.id) && (len += x.c.text.length) < 60000);
    m.steps.push(`Tìm trong tài liệu: ${list.length} đoạn liên quan`); return out(list);
  },
  offlineAnswer(nb, q, hits) {
    if (/slide|thuyết trình|trình chiếu|ppt|powerpoint|deck/i.test(q)) return { text: 'Tôi đang dựng bài trình chiếu từ các nguồn đang bật. Slide Studio sẽ mở ngay khi xong.', deck: { focus: q, count: +(q.match(/(\d+)\s*(?:slide|trang)/i)?.[1] || 8) } };
    if (!hits.length) return { text: 'Không tìm thấy đoạn nào trong nguồn khớp với câu hỏi. Hãy thử từ khoá khác.' };
    const qt = new Set(tokens(q));
    const picks = [];
    for (const h of hits.slice(0, 4)) {
      const best = sentences(h.c.text).map(s => ({ s, sc: tokens(s).filter(t => qt.has(t)).length })).sort((a, b) => b.sc - a.sc)[0];
      if (best && best.sc) picks.push(`- ${best.s} [${h.c.id}]`);
    }
    return { text: `**Các đoạn khớp nhất trong nguồn:**\n${picks.join('\n') || hits.slice(0, 3).map(h => `- ${h.c.text.slice(0, 220)}… [${h.c.id}]`).join('\n')}\n\nChưa nối đội AI nên app chỉ trích nguyên văn từ tài liệu.` };
  },

  /* ---------- Hộp thoại và xem nội dung ---------- */
  modal(title, html, onOpen) {
    $('#modal-title').textContent = title; $('#modal-body').innerHTML = html;
    const d = $('#modal'); d.hidden = false; onOpen?.(d);
    setTimeout(() => ($('#modal-body input, #modal-body textarea, #modal-body button') || $('#modal-x')).focus(), 30);
  },
  closeModal() { $('#modal').hidden = true; Audio2.stop(); const go = this.afterAI; if (go) { this.afterAI = null; this.skipAI = AI.mode === 'offline'; go(); } },
  /* Việc cần AI mà chưa nối: hỏi đúng một lần, nối xong (hoặc bỏ qua) thì làm tiếp việc đang dở */
  needAI() {
    if (AI.mode !== 'offline' || this.skipAI || (Vault.on && !Vault.send)) return Promise.resolve();
    return new Promise(ok => { this.settings(); this.afterAI = ok; });
  },
  confirm(msg, yes) {
    this.modal('Xác nhận', `<p>${esc(msg)}</p><div class="row end"><button class="btn" data-close>Huỷ</button><button class="btn danger" id="cf-yes">Đồng ý</button></div>`);
    $('#cf-yes').onclick = () => { this.closeModal(); yes(); };
  },
  viewSource(id, chunkId) {
    const nb = this.nb(), s = nb.sources.find(x => x.id === id); if (!s) return;
    this.modal(`${s.tag} · ${s.name}`, `<div class="src-sum"><p>${esc(s.summary || 'Chưa có tóm tắt.')}</p><div class="chips">${(s.topics || []).map(t => `<button class="chip" data-q="${esc('Giải thích về ' + t)}">${esc(t)}</button>`).join('')}</div>${s.orig ? `<button class="btn sm" id="src-orig">Tải bản gốc (${(s.orig / 1048576).toFixed(1)} MB)</button>` : ''}</div>
      <div class="src-text">${s.chunks.map(c => `<div class="chunk ${c.id === chunkId ? 'hl' : ''}" id="ck-${c.id}"><span class="tag">${c.id}</span>${esc(c.text)}</div>`).join('')}</div>`);
    if (s.orig) $('#src-orig').onclick = async () => {
      try { const f = await Store.get('file:' + s.id); if (!f) throw new Error('Không thấy bản gốc'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f], { type: 'application/octet-stream' })); a.download = s.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Bản tải về không còn được mã hoá, hãy cất cẩn thận.'); } catch (e) { toast(e.message, 'err'); }
    };
    if (chunkId) setTimeout(() => $('#ck-' + CSS.escape(chunkId))?.scrollIntoView({ block: 'center' }), 60);
  },
  openNote(id) {
    const nb = this.nb(), n = nb.notes.find(x => x.id === id); if (!n) return;
    const editable = n.body !== undefined;
    this.modal(n.title, Studio.view(n) + `<div class="row end note-act">${editable ? '<button class="btn" id="nt-edit">Sửa</button><button class="btn" id="nt-copy">Sao chép</button>' : ''}<button class="btn" id="nt-src">Thêm làm nguồn</button><button class="btn danger" id="nt-del">Xoá</button></div>`);
    if (n.kind === 'mindmap') requestAnimationFrame(() => Studio.drawMindmap(n.data));
    if (n.kind === 'quiz') {
      let right = 0, done = 0;
      $$('.qopts button').forEach(b => b.onclick = () => {
        const q = n.data[+b.dataset.qi], box = b.parentElement;
        if (box.dataset.done) return; box.dataset.done = 1; done++;
        if (+b.dataset.qo === +q.answer) { b.classList.add('ok'); right++; } else { b.classList.add('bad'); box.children[q.answer]?.classList.add('ok'); }
        box.nextElementSibling.hidden = false;
        $('#quiz-score').textContent = `Đúng ${right}/${done} câu đã làm (tổng ${n.data.length}).`;
      });
    }
    if (n.kind === 'audio') {
      $('#pod-play').onclick = () => Audio2.play(n.data, i => { $$('.script p').forEach(p => p.classList.toggle('now', +p.dataset.line === i)); $(`.script p[data-line="${i}"]`)?.scrollIntoView({ block: 'nearest' }); $('#pod-state').textContent = i >= 0 ? `Đang đọc ${i + 1}/${n.data.length}` : ''; });
      $('#pod-stop').onclick = () => Audio2.stop();
    }
    const txt = () => n.body ?? (n.kind === 'audio' ? n.data.map(l => `${l.who}: ${l.text}`).join('\n') : n.kind === 'quiz' ? n.data.map((q, i) => `${i + 1}. ${q.q}\n${q.options.map((o, j) => `${'ABCD'[j]}. ${o}`).join('\n')}\nĐáp án: ${'ABCD'[q.answer]}`).join('\n\n') : JSON.stringify(n.data, null, 1));
    $('#nt-copy') && ($('#nt-copy').onclick = () => navigator.clipboard.writeText(n.body).then(() => toast('Đã sao chép.'), () => toast('Không sao chép được.', 'err')));
    $('#nt-edit') && ($('#nt-edit').onclick = () => {
      this.modal('Sửa: ' + n.title, `<label>Tiêu đề<input id="ne-t" value="${esc(n.title)}"></label><label>Nội dung (Markdown)<textarea id="ne-b" rows="14">${esc(n.body)}</textarea></label><div class="row end"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="ne-s">Lưu</button></div>`);
      $('#ne-s').onclick = () => { n.title = $('#ne-t').value || n.title; n.body = $('#ne-b').value; this.save(); this.renderStudio(); this.openNote(n.id); };
    });
    $('#nt-src').onclick = () => { const s = this.addSource(nb, n.title + ' (ghi chú)', 'md', txt(), { summary: n.title, topics: [] }); s.summary = ''; this.renderSources(); this.save(); this.scan(nb, s); this.closeModal(); };
    $('#nt-del').onclick = () => this.confirm(`Xoá “${n.title}”?`, () => { nb.notes = nb.notes.filter(x => x !== n); this.save(); this.renderStudio(); });
  },
  /* Cảm hứng thiết kế từ Pinterest, Dribbble, Canva và chuyển bộ slide sang Canva.
     Trang web tĩnh không gọi được API của các dịch vụ này (cần ứng dụng nhà phát triển và đăng nhập riêng),
     nên ở đây mở trang tìm kiếm theo phong cách của thể loại và xuất .pptx để nhập vào Canva. */
  inspire() {
    const d = Deck.deck(), nb = this.nb(), g = d?.genre || Style.detect(nb), G = GENRES[g] || GENRES.business;
    const q = encodeURIComponent(G.inspire);
    const links = [
      ['Pinterest', `https://www.pinterest.com/search/pins/?q=${q}`, 'Bảng màu, bố cục, chất liệu trang trí'],
      ['Dribbble', `https://dribbble.com/search/${q}`, 'Thiết kế slide và giao diện của nhà thiết kế chuyên nghiệp'],
      ['Canva – mẫu', `https://www.canva.com/templates/?query=${q}`, 'Mẫu trình chiếu có sẵn để tham khảo bố cục'],
      ['Behance', `https://www.behance.net/search/projects?search=${q}`, 'Dự án thiết kế trình chiếu hoàn chỉnh']
    ];
    this.modal('Cảm hứng thiết kế & Canva', `<div class="insp">
      <p>Thể loại tài liệu: <b>${esc(G.name)}</b> · hướng thiết kế: <i>${esc(G.inspire)}</i></p>
      <p class="muted">Cách dựng nội dung cho thể loại này: ${esc(G.style)}.</p>
      <div class="insp-grid">${links.map(([n, u, t]) => `<a class="insp-card" href="${u}" target="_blank" rel="noopener noreferrer"><b>${n}</b><span>${t}</span></a>`).join('')}</div>
      <label>Giao diện gợi ý cho thể loại<select id="insp-theme">${Object.entries(THEMES).map(([k, t]) => `<option value="${k}" ${k === (d?.theme || G.theme) ? 'selected' : ''}>${t.name}${k === G.theme ? ' (hợp thể loại)' : ''}</option>`).join('')}</select></label>
      <h3>Đưa sang Canva</h3>
      <ol class="muted"><li>Nhanh nhất: <b>Gửi sang Canva</b> – app dùng kết nối Canva của bạn trong Claude để dựng bài thuyết trình ngay.</li><li>Hoặc tải .pptx rồi mở Canva → <b>Tạo thiết kế</b> → <b>Nhập tệp</b>: giữ đúng 100% câu chữ, bố cục và ghi chú người nói.</li></ol>
      <div class="row end"><button class="btn" data-close>Đóng</button>${d ? '<button class="btn" id="insp-apply">Dùng giao diện này</button><button class="btn" id="insp-canva">Tải .pptx cho Canva</button><button class="btn pri" id="insp-send">Gửi sang Canva</button>' : ''}</div></div>`);
    if (!d) return;
    $('#insp-send').onclick = () => { d.theme = $('#insp-theme').value; this.save(); this.canva(); };
    $('#insp-apply').onclick = () => { Deck.snap(); d.theme = $('#insp-theme').value; this.save(); this.closeModal(); Deck.recheck().then(() => Deck.draw()); };
    $('#insp-canva').onclick = async () => { this.closeModal(); d.pptFonts = 'safe'; await Deck.exportPPTX(); window.open('https://www.canva.com/', '_blank', 'noopener'); };
  },
  /* Gửi bộ slide đã kiểm định sang Canva bằng kết nối Canva của người xem (chạy khi app mở trong Claude). */
  async canva() {
    const d = Deck.deck(), nb = this.nb(); if (!d) return toast('Hãy tạo bộ slide trước.');
    const prev = d.canva?.url ? `<p>Lần gửi trước: <a href="${esc(d.canva.url)}" target="_blank" rel="noopener noreferrer">mở thiết kế trong Canva</a> <span class="muted">(${new Date(d.canva.at).toLocaleString('vi-VN')})</span></p>` : '';
    this.modal('Gửi sang Canva', `<div class="insp">
      <p>Canva dựng <b>${d.slides.length} slide</b> thành bài thuyết trình chỉnh sửa được, từ dàn ý đã kiểm tra với tài liệu: giữ nguyên câu chữ, số liệu và dòng nguồn của từng slide.</p>
      ${prev}
      <div id="cv-body"><p class="muted">Đang kiểm tra kết nối Canva…</p></div>
      <p class="muted">Canva dùng AI để trình bày, nên sau khi dựng xong hãy xem lại từng slide trong Canva. Nếu thấy câu chữ khác bản gốc, dùng file .pptx (giữ đúng 100% câu chữ) và nhập vào Canva.</p>
      <div class="row end"><button class="btn" data-close>Đóng</button><button class="btn" id="cv-pptx">Tải .pptx</button><button class="btn pri" id="cv-go" disabled>Tạo trong Canva</button></div></div>`);
    $('#cv-pptx').onclick = () => { this.closeModal(); Deck.exportPPTX(); };
    const body = $('#cv-body'), go = $('#cv-go');
    if (!(await Canva.available())) { if (body.isConnected) body.innerHTML = `<p>${esc(Canva.explain({ code: 'not_granted' }))}</p>`; return; }
    if (!body.isConnected) return;
    body.innerHTML = `<label>Bộ nhận diện thương hiệu<select id="cv-kit"><option value="">Không dùng – theo giao diện ${esc(THEMES[d.theme]?.name || '')}</option></select></label><p id="cv-st" class="muted" aria-live="polite"></p>`;
    go.disabled = false;
    Canva.brandKits().then(kits => { const s = $('#cv-kit'); if (s) for (const k of kits) s.append(new Option(String(k.name || k.brand_kit_id), String(k.brand_kit_id))); });
    go.onclick = async () => {
      go.disabled = true; const st = $('#cv-st');
      const say = t => { if (st) st.textContent = t; };
      await Deck.recheck();
      const bad = (d.checks || []).filter(c => !c.ok).map(c => c.slide);
      if (bad.length && !go.dataset.force) {
        say(`Bước kiểm tra còn báo lỗi ở slide ${bad.join(', ')} (xem nút Báo cáo). Nên sửa trước; bấm lần nữa nếu vẫn muốn gửi.`);
        go.dataset.force = '1'; go.textContent = 'Vẫn gửi sang Canva'; go.disabled = false; return;
      }
      try {
        const r = await Canva.send(d, nb, { kit: $('#cv-kit')?.value || '', onStatus: say });
        d.canva = r; (d.audit ||= []).push({ ok: true, step: 'Gửi sang Canva: ' + d.slides.length + ' slide' }); this.save();
        if (st) { st.textContent = 'Xong. '; if (r.url) { const a = document.createElement('a'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Mở thiết kế trong Canva'; st.append(a); } }
        go.textContent = 'Tạo bản mới'; go.disabled = false;
        if (r.url) window.open(r.url, '_blank', 'noopener');
      } catch (e) {
        say(Canva.explain(e, true)); go.disabled = false;
      }
    };
  },
  /* Nhạc cho bài báo cáo: AI viết phong cách + lời cho Suno, người dùng tạo bài trên Suno rồi gắn file nhạc lại vào app */
  suno() {
    const nb = this.nb(), d = Deck.deck(), g = d?.genre || Style.detect(nb), last = nb.suno;
    const opt = (o, v) => Object.entries(o).map(([k, x]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(x.name || x)}</option>`).join('');
    const m = nb.music;
    this.modal('Nhạc Suno cho bài báo cáo', `<div class="insp suno">
      <p class="muted">Suno chưa mở API công khai và chưa có kết nối trong Claude, nên MVTC AI viết sẵn <b>phong cách nhạc</b> và <b>lời bài hát</b> từ đúng nội dung tài liệu; bạn chỉ cần dán vào Suno, tạo bài, tải file về và gắn lại ở bước 3. Lời là sáng tác, nhưng mọi tên, mốc, con số phải có trong tài liệu.</p>
      <h3>1. Viết đề bài cho Suno</h3>
      <div class="grid2"><label>Loại nhạc<select id="su-kind">${opt(Suno.KINDS, last?.kind || (g === 'military' ? 'anthem' : 'bg'))}</select></label>
      <label>Cảm xúc<select id="su-mood">${Suno.MOODS.map(x => `<option ${x === (last?.mood || (g === 'military' ? 'Hào hùng' : 'Lạc quan')) ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
      <div class="grid2"><label>Giọng hát<select id="su-voice">${opt(Suno.VOICES, last?.voice || (g === 'military' ? 'choir' : 'male'))}</select></label>
      <label>Yêu cầu thêm (tuỳ chọn)<input id="su-extra" maxlength="200" placeholder="vd: nhịp hành khúc, có tiếng kèn đồng mở đầu"></label></div>
      <div class="row end"><button class="btn pri" id="su-write">${last ? 'Viết lại' : 'Viết lời và phong cách'}</button></div>
      <div id="su-out"></div>
      <h3>3. Gắn file nhạc đã tải từ Suno</h3>
      <div id="su-file">${m ? `<p>Đang dùng: <b>${esc(m.name)}</b> <span class="muted">(${(m.size / 1048576).toFixed(1)} MB${m.dur ? ', ' + Math.floor(m.dur / 60000) + ':' + String(Math.round(m.dur / 1000) % 60).padStart(2, '0') : ''})</span></p>
        <audio controls src="" id="su-audio"></audio>
        <div class="grid2"><label>Âm lượng khi trình chiếu<input type="range" id="su-vol" min="0.05" max="1" step="0.05" value="${m.vol}"></label>
        <div class="checks"><label class="ck"><input type="checkbox" id="su-play" ${m.play ? 'checked' : ''}> Tự phát khi bấm Trình chiếu</label><label class="ck"><input type="checkbox" id="su-ppt" ${m.ppt ? 'checked' : ''}> Nhúng vào file .pptx (tự phát, chạy suốt bài)</label></div></div>` : '<p class="muted">Chưa có file nhạc.</p>'}
        <div class="row"><label class="btn">${m ? 'Đổi file nhạc' : 'Chọn file .mp3 / .m4a / .wav'}<input type="file" id="su-up" accept="audio/*,.mp3,.m4a,.wav" hidden></label>${m ? '<button class="btn ghost" id="su-del">Gỡ nhạc</button>' : ''}</div></div>
      <div class="row end"><button class="btn" data-close>Đóng</button></div></div>`);
    const show = r => {
      const box = $('#su-out'); if (!box || !r) return;
      box.innerHTML = `<h3>2. Dán vào Suno</h3>
        <label>Tên bài (Title)<input id="su-title" value="${esc(r.title)}"></label>
        <label>Phong cách (Style of Music) <span class="muted" id="su-n">${r.style.length}/200</span><textarea id="su-style" rows="2" maxlength="200">${esc(r.style)}</textarea></label>
        <label>Lời bài hát (Lyrics)<textarea id="su-lyr" rows="10">${esc(r.lyrics)}</textarea></label>
        ${r.warn?.length ? `<p class="bad">Con số trong lời không thấy trong tài liệu: ${r.warn.map(esc).join(', ')}. Hãy sửa trước khi dùng.</p>` : ''}
        ${r.facts?.length ? `<p class="muted">Chi tiết lấy từ tài liệu: ${r.facts.map(f => `${esc(f.text)}${f.source ? ` <span class="cite" data-cite="${esc(f.source)}">[${esc(f.source)}]</span>` : ''}`).join(' · ')}</p>` : ''}
        <ol class="muted"><li>Bấm <b>Chép lời + mở Suno</b>, trên Suno chọn chế độ <b>Custom</b>.</li><li>Dán lời vào ô Lyrics, bấm <b>Chép phong cách</b> rồi dán vào ô Style of Music, điền Title.${r.kind === 'bg' || r.kind === 'outro' ? ' Bật <b>Instrumental</b>.' : ''}</li><li>Bấm Create, nghe 2 bản Suno tạo, tải bản ưng ý (MP3) rồi gắn ở bước 3.</li></ol>
        <div class="row end"><button class="btn" id="su-cs">Chép phong cách</button><button class="btn" id="su-ct">Chép tên bài</button><button class="btn pri" id="su-open">Chép lời + mở Suno</button></div>`;
      const keep = () => { r.title = $('#su-title').value; r.style = $('#su-style').value; r.lyrics = $('#su-lyr').value; $('#su-n').textContent = r.style.length + '/200'; nb.suno = r; this.save(); };
      ['#su-title', '#su-style', '#su-lyr'].forEach(s => $(s).oninput = keep);
      $('#su-cs').onclick = async () => toast(await Suno.copy($('#su-style').value) ? 'Đã chép phong cách nhạc.' : 'Trình duyệt chặn chép, hãy bôi đen và chép tay.');
      $('#su-ct').onclick = async () => toast(await Suno.copy($('#su-title').value) ? 'Đã chép tên bài.' : 'Không chép được.');
      $('#su-open').onclick = async () => { await Suno.copy($('#su-lyr').value); window.open(Suno.URL, '_blank', 'noopener'); toast('Đã chép lời. Dán vào ô Lyrics trên Suno.'); };
    };
    show(last);
    $('#su-write').onclick = async () => {
      const b = $('#su-write'); b.disabled = true; b.textContent = 'Đang viết…';
      try {
        const o = { kind: $('#su-kind').value, mood: $('#su-mood').value, voice: $('#su-voice').value, extra: $('#su-extra').value.trim() };
        const r = await Suno.write(nb, d, o); Object.assign(r, { mood: o.mood, voice: o.voice });
        nb.suno = r; this.save(); show(r);
      } catch (e) { toast('Không viết được: ' + e.message, 'err'); }
      if (b.isConnected) { b.disabled = false; b.textContent = 'Viết lại'; }
    };
    $('#su-up').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { await Suno.attach(nb, f); this.save(); toast('Đã gắn nhạc: ' + f.name); this.suno(); } catch (er) { toast(er.message, 'err'); }
    };
    if (m) {
      Suno.blob(nb).then(b => { const a = $('#su-audio'); if (a && b) { a.src = URL.createObjectURL(b); a.volume = m.vol; } else if (a) a.replaceWith(Object.assign(document.createElement('p'), { className: 'bad', textContent: 'Không đọc được file nhạc đã lưu trên trình duyệt này, hãy chọn lại file.' })); });
      $('#su-vol').oninput = e => { m.vol = +e.target.value; const a = $('#su-audio'); if (a) a.volume = m.vol; if (Suno.el) Suno.el.volume = m.vol; this.save(); };
      $('#su-play').onchange = e => { m.play = e.target.checked; this.save(); };
      $('#su-ppt').onchange = e => { m.ppt = e.target.checked; this.save(); };
      $('#su-del').onclick = async () => { await Suno.remove(nb); this.save(); toast('Đã gỡ nhạc.'); this.suno(); };
    }
  },
  /* Kho hình ảnh: biểu tượng vẽ sẵn, ảnh của người dùng (ghi nguồn), tìm ảnh ở nguồn chính thống, tự gắn hình vào slide */
  async images(topic = 'quandoi', o = {}) {
    const nb = this.nb(), d = Deck.deck(); await Img.load(nb);
    const at = d && Number.isInteger(o.slide) ? o.slide : null;
    const syms = Img.symbols(), T = Img.TOPICS, q = T[topic]?.q || '';
    const card = (url, name, sub, del) => `<figure class="ia-card"><img src="${esc(url)}" alt="${esc(name)}"><figcaption><b>${esc(name)}</b><span>${esc(sub)}</span>${del ? `<button class="linkbtn" data-imgdel="${esc(del)}">Xoá</button>` : ''}</figcaption></figure>`;
    this.modal('Kho hình ảnh', `<div class="insp imgs">
      <p class="muted">Ảnh trên báo chí và trang thông tin có bản quyền: app không tự lấy ảnh của các trang này. Hãy dùng ảnh của đơn vị, ảnh có giấy phép tự do (Wikimedia Commons) hoặc ảnh bạn được phép dùng, và ghi nguồn ảnh. Ảnh chỉ lưu trên trình duyệt này.</p>
      <h3>Tìm ảnh thật có giấy phép (Wikimedia Commons)</h3>
      <form id="ia-find" class="row"><input id="ia-q" maxlength="120" value="${esc(o.q || T[topic]?.q || '')}" placeholder="vd: duyệt binh, bộ đội huấn luyện, Chủ tịch Hồ Chí Minh" aria-label="Từ khoá tìm ảnh"><button class="btn pri">Tìm ảnh</button></form>
      <p class="muted">Chỉ hiện ảnh dùng lại được (CC0, phạm vi công cộng, CC BY, CC BY-SA). Tên tác giả và giấy phép tự ghi dưới ảnh, trong app và file PowerPoint. Chỉ từ khoá được gửi tới Wikimedia, tài liệu của bạn thì không. Không ra ảnh thì thử từ khoá tiếng Anh.</p>
      <div class="ia-grid" id="ia-res"></div>
      <h3>Biểu tượng vẽ sẵn</h3>
      <div class="ia-grid">${Object.values(syms).map(s => card(Img.svgUrl(s.svg), s.name, T[s.topic].name)).join('')}</div>
      <h3>Ảnh của sổ tay (${(nb.images || []).length})</h3>
      <div class="ia-grid">${(nb.images || []).map(m => card(Img.cache.get(m.id) || '', m.name, `${T[m.topic]?.name || ''}${m.credit ? ' · Ảnh: ' + m.credit : ''}`, m.id)).join('') || '<p class="muted">Chưa có ảnh.</p>'}</div>
      <div class="grid2"><label>Chủ đề của ảnh<select id="ia-topic">${Object.entries(T).map(([k, t]) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>
      <label>Nguồn ảnh (ghi dưới ảnh)<input id="ia-credit" maxlength="80" placeholder="vd: Ảnh của đơn vị / Báo QĐND / Wikimedia Commons"></label></div>
      <div class="row"><label class="btn">Tải ảnh lên (PNG, JPG)<input type="file" id="ia-up" accept="image/png,image/jpeg,image/webp" multiple hidden></label><label class="btn">Lấy ảnh từ bài có sẵn (PowerPoint, Word)<input type="file" id="ia-from" accept=".pptx,.docx" multiple hidden></label></div>
      <p class="muted">Lấy ảnh từ bài có sẵn: app chỉ lấy ảnh, không đưa chữ trong bài đó vào tài liệu. Ảnh được gắn vào slide có nội dung gần với chỗ ảnh từng đứng.</p>
      <h3>Tìm ảnh ở nguồn chính thống</h3>
      <div class="chips">${Object.entries(T).filter(([k]) => k !== 'khac').map(([k, t]) => `<button class="chip ${k === topic ? 'on' : ''}" data-iatopic="${k}">${t.name}</button>`).join('')}</div>
      <div class="insp-grid">${Img.SITES.map(([n, u, t]) => `<a class="insp-card" href="${esc(u(q))}" target="_blank" rel="noopener noreferrer"><b>${n}</b><span>${t}</span></a>`).join('')}</div>
      <div class="row end"><button class="btn" data-close>Đóng</button>${d ? '<button class="btn pri" id="ia-auto">Chọn lại hình cho cả bộ</button>' : ''}</div></div>`);
    $$('[data-iatopic]').forEach(b => b.onclick = () => this.images(b.dataset.iatopic, { slide: at ?? undefined }));
    let found = [];
    const find = async () => {
      const box = $('#ia-res'), q = $('#ia-q').value.trim(); if (!q) return;
      box.innerHTML = '<p class="muted ia-wide">Đang tìm trên Wikimedia Commons…</p>';
      try {
        const r = await Commons.find(q); found = r.list;
        box.innerHTML = (r.used !== q && found.length ? `<p class="muted ia-wide">Không có kết quả cho “${esc(q)}”, đây là kết quả cho “${esc(r.used)}”.</p>` : '') + found.map((x, i) => `<figure class="ia-card"><img src="${esc(x.thumb)}" alt="${esc(x.title)}" loading="lazy" referrerpolicy="no-referrer"><figcaption><b>${esc(x.title)}</b><span>${esc(x.artist)} · ${esc(x.lic)} · ${x.w}×${x.h}${x.note ? ' · Lưu ý: ' + esc(Commons.warn(x.note)) : ''}</span><a class="linkbtn" href="${esc(x.page)}" target="_blank" rel="noopener noreferrer">Trang ảnh</a> <button class="linkbtn" data-cmuse="${i}">${at !== null ? `Dùng cho slide ${at + 1}` : 'Thêm vào kho'}</button></figcaption></figure>`).join('') || '<p class="muted ia-wide">Không có ảnh có giấy phép tự do cho từ khoá này. Thử từ khoá khác hoặc tiếng Anh.</p>';
      } catch (e) { box.innerHTML = `<p class="bad ia-wide">${esc(e.message)}</p>`; }
    };
    $('#ia-find').onsubmit = e => { e.preventDefault(); find(); };
    $('#ia-res').onclick = async e => {
      const b = e.target.closest('[data-cmuse]'); if (!b || b.disabled) return; const x = found[+b.dataset.cmuse]; b.disabled = true; b.textContent = 'Đang tải ảnh…';
      try {
        const id = await Commons.take(nb, x, $('#ia-topic')?.value || 'khac');
        if (at !== null && d.slides[at]) { const s = d.slides[at]; Deck.snap(); s.img = { kind: 'lib', id, pos: s.img?.pos && s.img.pos !== 'band' ? s.img.pos : COVERS.includes(s.layout) ? 'bg' : 'right', manual: true, ...(s.img?.frame ? { frame: s.img.frame } : {}) }; await Deck.recheck(); Deck.draw(); }
        this.save(); b.textContent = at !== null ? 'Đã gắn vào slide' : 'Đã thêm vào kho'; toast(at !== null ? `Đã gắn ảnh vào slide ${at + 1}, có ghi tác giả và giấy phép.` : 'Đã thêm ảnh vào kho, có ghi tác giả và giấy phép.');
      } catch (er) { b.disabled = false; b.textContent = 'Thử lại'; toast(er.message, 'err'); }
    };
    if (o.q) find();
    $$('[data-imgdel]').forEach(b => b.onclick = async () => {
      const id = b.dataset.imgdel; await Img.remove(nb, id);
      for (const s of nb.deck?.slides || []) if (s.img?.kind === 'lib' && s.img.id === id) delete s.img;
      if (d) await Img.dress(nb, d);
      this.save(); this.images($('#ia-topic').value); if (d) Deck.draw();
    });
    $('#ia-from').onchange = async e => {
      const files = [...e.target.files]; let n = 0; this.busy(true, 'Đang lấy ảnh trong bài…');
      try { for (const f of files) n += await Img.extract(nb, f, f.name).catch(er => { toast(`${f.name}: ${er.message}`, 'err'); return 0; }); } finally { this.busy(false); }
      this.save(); toast(n ? `Đã lấy ${n} ảnh. Bấm “Chọn lại hình cho cả bộ” để gắn vào slide.` : 'Không có ảnh nào đủ lớn để dùng.', n ? '' : 'err'); this.images($('#ia-topic')?.value || topic);
    };
    $('#ia-up').onchange = async e => {
      const files = [...e.target.files]; let ok = 0;
      for (const f of files) { try { await Img.add(nb, f, { topic: $('#ia-topic').value, credit: $('#ia-credit').value.trim() }); ok++; } catch (er) { toast(`${f.name}: ${er.message}`, 'err'); } }
      if (ok) { this.save(); toast(`Đã thêm ${ok} ảnh.`); this.images($('#ia-topic')?.value || topic); if (d) Deck.draw(); }
    };
    if (d) $('#ia-auto').onclick = async () => { Deck.snap(); d.slides.forEach(s => { if (!s.img?.manual) delete s.img; }); const n = await Img.dress(nb, d); this.save(); this.closeModal(); await Deck.recheck(); Deck.draw(); toast(n ? `Đã gắn hình cho ${n} slide. Đổi hình ở mục “Hình ảnh” bên phải.` : 'Chưa có hình hợp chủ đề, hãy tải ảnh lên.'); };
  },
  /* Sao lưu sổ tay: mặc định mã hoá bằng mật khẩu riêng (.mvtc); bản .json không mã hoá chỉ khi người dùng chọn */
  backup() {
    const nb = this.nb(), name = nb.title.replace(/[\\/:*?"<>|]/g, '').slice(0, 80) || 'so-tay';
    this.modal('Sao lưu sổ tay', `<form class="form" id="bk-f"><p>Bản sao lưu được mã hoá AES-256 bằng mật khẩu riêng. Ai cầm file mà không có mật khẩu thì không đọc được. Mất mật khẩu này thì không mở lại được bản sao lưu.</p>
      <label>Mật khẩu bản sao lưu<input type="password" name="p1" autocomplete="new-password"></label><label>Nhập lại<input type="password" name="p2" autocomplete="new-password"></label>
      <label class="tick"><input type="checkbox" name="plain"> Lưu bản không mã hoá (.json): ai cầm file cũng đọc được toàn bộ tài liệu</label>
      <p class="muted">Ảnh và tệp gốc trong kho không nằm trong bản sao lưu này.</p><p class="lock-err" role="alert"></p><div class="row end"><button type="button" class="btn" data-close>Huỷ</button><button class="btn pri">Lưu bản sao lưu</button></div></form>`);
    $('#bk-f').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = $('button.pri', f), text = JSON.stringify(nb, (k, v) => k === '_t' ? undefined : v, 1); b.disabled = true;
      try { if (f.plain.checked) await saveFile(name + '.json', text); else { const p = Vault.newPass(f); b.textContent = 'Đang mã hoá…'; await saveFile(name + '.mvtc', await Vault.seal(text, p)); } this.closeModal(); }
      catch (x) { $('.lock-err', f).textContent = x.user || x.message; b.disabled = false; b.textContent = 'Lưu bản sao lưu'; }
    };
  },
  openDeckDialog() {
    const nb = this.nb();
    const sv = Deck.survey(nb), genre = Style.detect(nb);
    this.modal('Tạo bài trình chiếu', `<form id="dk-gen" class="form">
      <p class="dk-sv"><b>${sv.pages}</b> trang · <b>${sv.words.toLocaleString('vi')}</b> chữ · <b>${sv.docs.reduce((a, d) => a + d.heads.length, 0)}</b> đề mục · đề xuất <b>${sv.auto}</b> slide</p>
      <div class="grid2"><label>Mục đích<select name="purpose"><option>Thuyết trình môn học</option><option>Bài giảng chính trị</option><option>Thi báo cáo viên</option><option>Giảng dạy trên lớp</option><option>Báo cáo, đề xuất</option><option>Giới thiệu, quảng bá</option><option>Ôn tập, tóm tắt</option></select></label>
      <label>Số slide<input name="count" type="number" min="4" max="40" placeholder="Tự động (${sv.auto})"></label></div>
      <label>Yêu cầu riêng (tuỳ chọn)<textarea name="req" rows="2" placeholder="vd: có slide câu hỏi thảo luận, nêu rõ ý nghĩa thực tiễn, trình bày trong 15 phút"></textarea></label>
      <label>Mong muốn thiết kế (tuỳ chọn)<textarea name="look" rows="2" placeholder="vd: nền trắng, xanh than và vàng, chữ không chân, chuyển cảnh mờ dần chậm rãi; slide bìa vẽ cột mốc biên giới lúc bình minh"></textarea></label>
      <fieldset><legend>Giao diện</legend><div class="themes"><label class="th th-auto"><input type="radio" name="theme" value="auto" checked><span><b>Tự động</b><small>theo nội dung</small></span></label>${Object.entries(THEMES).map(([k, t]) => `<label class="th" title="${t.name}"><input type="radio" name="theme" value="${k}"><span>${Deck.render({ layout: 'title', title: t.name, subtitle: 'Aa' }, k)}</span></label>`).join('')}</div></fieldset>
      <details class="opt"><summary>Tuỳ chọn thêm</summary><div class="form">
      <label>Thể loại văn bản<select name="genre">${Object.entries(GENRES).map(([k, g]) => `<option value="${k}" ${k === genre ? 'selected' : ''}>${g.name}${k === genre ? ' (tự nhận diện)' : ''}</option>`).join('')}</select></label>
      <label>Dạng bài<select name="plan"><option value="auto">Tự nhận diện</option>${Object.entries(MAU.PLANS).map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('')}<option value="none">Không theo mẫu</option></select></label>
      <label class="ck"><input type="checkbox" name="chinhluan" ${VANPHONG.genres.includes(genre) ? 'checked' : ''}> ${VANPHONG.name}: lập luận chặt chẽ, dẫn chứng cụ thể, viết hoa theo Nghị định 30/2020/NĐ-CP</label>
      <div class="grid2"><label>Đơn vị (tuỳ chọn, ghi lên slide bìa)<input name="unit" maxlength="80" placeholder="vd: Đại đội 7 – Tiểu đoàn 8"></label>
      <label>Người thực hiện (tuỳ chọn)<input name="presenter" maxlength="80" placeholder="vd: Thượng uý Nguyễn Văn A"></label></div>
      <label>Trọng tâm (tuỳ chọn)<input name="focus" placeholder="vd: chương 2, các mốc lịch sử chính"></label>
      <div class="grid2"><label>Khán giả<select name="audience"><option>Giảng viên và lớp học</option><option>Cán bộ, chiến sĩ</option><option>Chiến sĩ mới</option><option>Hội đồng thi báo cáo viên</option><option>Sinh viên</option><option>Ban lãnh đạo</option><option>Đồng nghiệp</option><option>Khách hàng</option><option>Nhà đầu tư</option></select></label>
      <label>Giọng văn<select name="tone"><option>Giảng dạy, mạch lạc</option><option>Trang trọng, học thuật</option><option>Truyền cảm hứng</option><option>Thuyết phục, rõ ràng</option><option>Trung lập, phân tích</option></select></label>
      <label>Ngôn ngữ<select name="lang"><option>tiếng Việt</option><option>English</option></select></label></div>
      </div></details>
      <p class="muted">${AI.mode === 'offline' ? 'Chế độ ngoại tuyến: câu chữ trích nguyên văn từ tài liệu, app vẫn rà trích dẫn, số liệu, phông và chữ tràn.' : 'Quy trình: khảo sát tài liệu → đọc, ghi chép toàn bộ → dàn ý theo trình tự → viết → biên tập. Sau mỗi bước, AI đối chiếu với tài liệu gốc; ý không có căn cứ bị loại, chỗ sai được viết lại theo đúng câu chữ nguồn.'}</p>
      <div class="row end"><button type="button" class="btn" data-close>Huỷ</button><button class="btn pri">Tạo ${nb.deck ? '(thay bài hiện tại)' : ''}</button></div></form>`);
    $('#dk-gen').onsubmit = e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      this.closeModal(); Deck.generate({ ...f, count: f.count ? Math.min(40, Math.max(4, +f.count)) : 0 });
    };
  },
  /* Đội AI: một màn hình cho cả ba khoá, kiểm tra cùng lúc, khoá nào chạy được thì lưu */
  settings() {
    if (Vault.on && !Vault.send) {
      this.modal('Đội AI', '<p>Lớp bảo mật đang giữ tài liệu ở lại máy này, nên Claude, ChatGPT và Gemini chưa được đọc.</p><p>Nếu cho phép, câu hỏi và phần tài liệu liên quan sẽ được gửi tới Anthropic, OpenAI, Google (những bên bạn có khoá). Đừng cho phép với tài liệu không được đưa lên mạng.</p><div class="row end"><button class="btn" data-close>Giữ tài liệu trên máy</button><button class="btn pri" id="ai-allow">Cho phép gửi</button></div>');
      $('#ai-allow').onclick = async () => { await Vault.req('POST', 'settings', { send: true }); Vault.lock('Đã cho phép gửi. Mở khoá, rồi bấm “Đội AI” để dán khoá.'); };
      return;
    }
    if (AI.sample) return this.modal('Đội AI', '<p>Bạn đang mở MVTC AI ngay trong Claude, nên app dùng Claude theo tài khoản của bạn, không cần khoá.</p><p>Trang chạy trong Claude không gọi được ChatGPT và Gemini. Muốn cả ba AI cùng làm, hãy mở bản web trên GitHub.</p><div class="row end"><button class="btn pri" data-close>Đã hiểu</button></div>');
    const c = AI.cfg, P = Object.entries(PROVIDERS);
    this.modal('Đội AI', `<form id="team" class="form" autocomplete="off"><p>Claude, ChatGPT và Gemini cùng làm một việc: hai AI viết nháp độc lập, trưởng nhóm đối chiếu và viết bản cuối, rồi một AI khác soát lỗi. Dán khoá một lần, lần sau app tự nhớ.</p>
      ${P.map(([k, p]) => `<div class="tm"><div class="tm-h"><b>${p.name}</b><small>${esc(p.role)}</small><a href="${p.url}" target="_blank" rel="noopener noreferrer">Lấy khoá ${p.name}</a></div>
        <input name="${k}" type="password" autocomplete="off" spellcheck="false" aria-label="Khoá API ${p.name}" placeholder="${esc(p.hint)}" value="${esc(c.keys[k] || '')}"><p class="tm-s" data-st="${k}" role="status"></p></div>`).join('')}
      <details><summary>Chọn model (không bắt buộc)</summary><p class="muted">Để trống thì app tự dùng: Claude Opus mới nhất, ${esc(PROVIDERS.openai.model)}, Gemini Pro mới nhất.</p><div class="grid2">${P.map(([k, p]) => `<label>${p.name}<input name="m-${k}" list="l-${k}" placeholder="Tự chọn" value="${esc(c.models[k] || '')}"></label><datalist id="l-${k}"></datalist>`).join('')}</div></details>
      <p class="muted">Chỉ có một hoặc hai khoá vẫn chạy được. Khoá lưu ${Vault.on ? 'trong kho mã hoá trên máy bạn' : 'trong trình duyệt này'} và chỉ gửi tới đúng hãng đó. Mỗi hãng tính tiền riêng theo lượng dùng; chế độ Kỹ gọi cả ba nên tốn hơn, chế độ Nhanh chỉ gọi một AI.</p>
      <div class="row end"><button type="button" class="btn" data-close>Để sau</button><button class="btn pri">Kiểm tra và dùng</button></div></form>`);
    $('#team').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = $('button.pri', f), keys = {}, models = { ...c.models }; let bad = 0;
      const val = P.map(([k]) => [k, f.elements[k].value.trim()]);
      if (!val.some(x => x[1]) && !Object.keys(c.keys).length) return toast('Dán ít nhất một khoá trước.', 'err');
      b.disabled = true; b.textContent = 'Đang kiểm tra…';
      await Promise.all(val.map(async ([k, key]) => {
        const st = $(`[data-st=${k}]`, f), m = f.elements['m-' + k].value.trim(); st.className = 'tm-s'; st.textContent = key ? 'Đang kiểm tra…' : '';
        if (m) models[k] = m; else delete models[k];
        if (key !== c.keys[k] && k === 'openai') delete models.image;
        if (!key) return;
        try {
          const ids = await AI.listModels(k, key); $('#l-' + k).innerHTML = ids.map(i => `<option value="${esc(i)}">`).join('');
          const use = m || (PROVIDERS[k].model && ids.includes(PROVIDERS[k].model) && k !== 'anthropic' ? PROVIDERS[k].model : AI.bestModel(k, ids));
          if (!use || (m && !ids.includes(m))) throw new Error(m ? `Khoá này không có model ${m}. Xoá ô model để app tự chọn.` : 'Khoá này chưa dùng được model nào.');
          if (!m && use !== PROVIDERS[k].model && k !== 'anthropic') models[k] = use;
          keys[k] = key; st.classList.add('ok'); st.textContent = 'Khoá chạy được · ' + use;
        } catch (x) { bad++; st.classList.add('bad'); st.textContent = /fetch|network/i.test(x.message) ? 'Chưa kết nối được tới hãng này. Kiểm tra mạng rồi thử lại.' : x.message; }
      }));
      AI.cfg = { provider: null, keys, models }; AI.down = {}; AI._best = undefined; AI.saveCfg(); this.skipAI = false; this.refreshAI();
      if (!f.isConnected || $('#modal').hidden) return;
      b.disabled = false; b.textContent = 'Kiểm tra và dùng';
      if (bad) return;
      const n = Object.keys(keys).length; this.closeModal(); toast(n > 1 ? `${AI.names()} đang cùng làm việc.` : n ? `Đang dùng ${AI.names()}. Thêm khoá thứ hai để các AI soát lẫn nhau.` : 'Đã xoá các khoá.');
    };
  },

  busy(on, msg) {
    this.busyN = Math.max(0, this.busyN + (on ? 1 : -1));
    const b = $('#busy'); b.hidden = !this.busyN; if (on && msg) b.querySelector('span').textContent = msg;
  },
  busyMsg(m) { $('#busy span').textContent = m; },

  /* ---------- Sự kiện ---------- */
  bind() {
    const on = (sel, ev, fn) => document.addEventListener(ev, e => { const t = e.target.closest(sel); if (t) fn(e, t); });
    $('#nb-select').onchange = e => { this.pickNotebook(e.target.value); this.dressOld(); };
    on('[data-nb]', 'click', (e, t) => { this.pickNotebook(t.dataset.nb); this.dressOld(); });
    $('#ov-ask').onsubmit = e => { e.preventDefault(); const v = $('#ov-q').value.trim(); if (!v) return; if (!this.nb().sources.some(s => s.on)) { this.tab('sources'); return toast('Thêm tài liệu trước, rồi hỏi tiếp nhé.'); } $('#ov-q').value = ''; this.tab('chat'); this.ask(v); };
    const setMode = v => { this.mode = v; localStorage.setItem('mvtc-mode', v); $$('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === v)); };
    setMode(this.mode); on('#mode button', 'click', (e, t) => setMode(t.dataset.mode));
    // Menu thả xuống: bấm ra ngoài hoặc chọn một mục thì đóng
    document.addEventListener('click', e => $$('details.more[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('.menu button')) d.open = false; }));
    on('[data-slideimg]', 'click', async () => {
      const d = Deck.deck(), s = d.slides[Deck.cur]; this.busy(true, 'AI đang vẽ hình cho slide này…');
      try { Deck.snap(); const r = await Img.draw(this.nb(), s, THEMES[d.theme] || THEMES.plate, { want: $('#dk-want')?.value.trim() || '', kieu: $('#dk-kieu')?.value || '' }); this.save(); Deck.draw(); toast(`Đã vẽ hình: ${Img.verdict(r)}.`, r.faults.length ? 'err' : ''); }
      catch (er) { toast(er.message === 'offline' ? 'Vẽ bằng AI cần Claude hoặc API key. Bạn vẫn chọn được hình có sẵn hoặc tải ảnh lên.' : er.message, 'err'); } finally { this.busy(false); }
    });
    on('[data-slidereal]', 'click', () => { const d = Deck.deck(), s = d.slides[Deck.cur]; this.images('khac', { q: $('#dk-want')?.value.trim() || s.title || '', slide: Deck.cur }); });
    on('#dk-upimg', 'change', async (e, t) => {
      const f = t.files[0], s = Deck.deck().slides[Deck.cur]; if (!f) return;
      try { const id = await Img.add(this.nb(), f, {}); Deck.snap(); s.img = { kind: 'lib', id, pos: s.img?.pos || (COVERS.includes(s.layout) ? 'bg' : 'right'), manual: true, ...(s.img?.frame ? { frame: s.img.frame } : {}) }; this.save(); await Deck.recheck(); Deck.draw(); } catch (er) { toast(er.message, 'err'); }
    });
    $('#dk-renew').onclick = () => this.openDeckDialog();
    $('#nb-new').onclick = () => { const n = this.newNotebook(); this.st.notebooks.unshift(n); this.st.cur = n.id; this.save(); this.renderAll(); this.rename(); };
    $('#nb-rename').onclick = () => this.rename();
    $('#nb-del').onclick = () => this.confirm(`Xoá sổ tay “${this.nb().title}” cùng mọi nguồn, ghi chú và deck?`, () => {
      this.st.notebooks = this.st.notebooks.filter(n => n !== this.nb());
      if (!this.st.notebooks.length) this.st.notebooks.push(this.newNotebook());
      this.st.cur = this.st.notebooks[0].id; this.renderAll();
      if (Vault.on) this.flush().then(ok => ok && Vault.gc(this.st)).catch(() => {}); else this.save();
    });
    $('#nb-load-sample').onclick = () => { const n = this.sampleNotebook(); this.st.notebooks.unshift(n); this.st.cur = n.id; this.save(); this.renderAll(); toast('Đã thêm sổ tay mẫu.'); };
    $('#exp-nb').onclick = () => this.backup();
    $('#imp-nb').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const take = text => { const n = JSON.parse(text); if (!Array.isArray(n.sources)) throw new Error('Không phải file sổ tay'); n.id = uid(); n.notes ||= []; n.chat ||= []; this.st.notebooks.unshift(n); this.st.cur = n.id; this.save(); this.renderAll(); toast('Đã nhập sổ tay.'); };
      try {
        const buf = await f.arrayBuffer();
        if (!Vault.isSeal(buf)) return take(new TextDecoder().decode(buf));
        // Bản sao lưu mã hoá: hỏi mật khẩu của bản sao lưu
        this.modal('Mở bản sao lưu mã hoá', `<form class="form" id="bk-o"><p>File “${esc(f.name)}” được mã hoá. Nhập mật khẩu đã đặt khi sao lưu.</p><label>Mật khẩu bản sao lưu<input type="password" name="p" autocomplete="off"></label><p class="lock-err" role="alert"></p><div class="row end"><button type="button" class="btn" data-close>Huỷ</button><button class="btn pri">Mở</button></div></form>`);
        $('#bk-o').onsubmit = async ev => { ev.preventDefault(); const fm = ev.target, b = $('button.pri', fm); b.disabled = true; try { const t = await Vault.unseal(buf, fm.p.value); this.closeModal(); take(t); } catch (x) { $('.lock-err', fm).textContent = x.message; b.disabled = false; } };
      } catch (err) { toast('Nhập lỗi: ' + err.message, 'err'); }
    };
    $('#ai-pill').onclick = () => this.settings();
    $('#file').onchange = e => { this.addFiles([...e.target.files]); e.target.value = ''; };
    $('#paste-btn').onclick = () => {
      this.modal('Dán văn bản làm nguồn', `<label>Tên nguồn<input id="p-t" placeholder="vd: Biên bản họp 12/12"></label><label>Nội dung<textarea id="p-b" rows="12" placeholder="Dán nội dung vào đây"></textarea></label><div class="row end"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="p-s">Thêm nguồn</button></div>`);
      $('#p-s').onclick = () => { this.addPasted($('#p-t').value, $('#p-b').value); this.closeModal(); };
    };
    $('#chk-all').onchange = e => { this.nb().sources.forEach(s => s.on = e.target.checked); this.save(); this.renderSources(); };
    const drop = document.body, dz = $('#sources');
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); if ($('#deckview').hidden) { this.tab('sources'); dz.classList.add('drag'); } } }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { if (ev === 'dragleave' && drop.contains(e.relatedTarget)) return; dz.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); if ($('#deckview').hidden) this.addFiles([...e.dataTransfer.files]); });
    on('#src-list [data-act]', 'click', (e, t) => {
      const nb = this.nb(), s = nb.sources.find(x => x.id === t.closest('.src').dataset.id);
      if (t.dataset.act === 'view') this.viewSource(s.id);
      if (t.dataset.act === 'del') this.confirm(`Xoá nguồn “${s.name}”?`, () => { nb.sources = nb.sources.filter(x => x !== s); this.save(); if (s.orig) Store.set('file:' + s.id, null); this.renderSources(); this.renderChat(); });
    });
    on('#src-list [data-act=toggle]', 'change', (e, t) => { const s = this.nb().sources.find(x => x.id === t.closest('.src').dataset.id); s.on = t.checked; this.save(); this.renderSources(); });
    $('#ask').onsubmit = e => { e.preventDefault(); if (this.ctrl) { this.ctrl.abort(); return; } const v = $('#q').value; $('#q').value = ''; this.ask(v); };
    $('#q').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#ask').requestSubmit(); } };
    on('[data-q]', 'click', (e, t) => { this.closeModal(); this.tab('chat'); this.ask(t.dataset.q); });
    on('#guide-refresh', 'click', () => this.refreshGuide());
    // Khung trò chuyện: mở rộng toàn màn hình và đổi cỡ chữ, nhớ lựa chọn trên trình duyệt này
    const FS = [['fs-s', 'nhỏ'], ['', 'vừa'], ['fs-l', 'lớn']];
    const setWide = w => { document.body.classList.toggle('wide', w); $('#chat-wide').setAttribute('aria-pressed', w); $('#chat-wide').textContent = w ? 'Hiện thanh bên' : 'Toàn khung'; localStorage.setItem('mvtc-wide', w ? '1' : ''); };
    const setFs = i => { const c = $('#chat'); FS.forEach(([k]) => k && c.classList.remove(k)); if (FS[i][0]) c.classList.add(FS[i][0]); $('#chat-font').textContent = 'Cỡ chữ: ' + FS[i][1]; localStorage.setItem('mvtc-fs', i); };
    let fs = +(localStorage.getItem('mvtc-fs') ?? 1) || 0; if (!FS[fs]) fs = 1;
    setFs(fs); setWide(false);
    $('#chat-wide').onclick = () => setWide(!document.body.classList.contains('wide'));
    $('#chat-font').onclick = () => setFs(fs = (fs + 1) % FS.length);
    $('#guide').onclick = e => { if (e.target.tagName === 'P') $('#guide').classList.toggle('open'); };
    document.addEventListener('keydown', e => { if (e.altKey && (e.key === 'w' || e.key === 'W') && $('#deckview').hidden) { e.preventDefault(); setWide(!document.body.classList.contains('wide')); } });
    on('#clear-chat', 'click', () => this.confirm('Xoá toàn bộ cuộc trò chuyện của sổ tay này?', () => { this.nb().chat = []; this.save(); this.renderChat(); }));
    on('.cite', 'click', (e, t) => { const r = chunkById(this.nb(), t.dataset.cite); if (r) { if (!$('#presenter').hidden) return; this.viewSource(r.s.id, r.c.id); } else toast('Không tìm thấy đoạn ' + t.dataset.cite); });
    on('.msg-act button', 'click', (e, t) => {
      const m = this.nb().chat[+t.closest('.msg').dataset.i];
      if (t.dataset.act === 'copy') navigator.clipboard.writeText(m.text).then(() => toast('Đã sao chép.'), () => toast('Không sao chép được.', 'err'));
      else { const prev = this.nb().chat[+t.closest('.msg').dataset.i - 1]; this.nb().notes.unshift({ id: uid(), kind: 'chat', title: (prev?.text || 'Câu trả lời').slice(0, 60), body: m.text, at: Date.now() }); this.save(); this.renderStudio(); toast('Đã lưu vào ghi chú.'); }
    });
    on('[data-tool]', 'click', (e, t) => Studio.run(t.dataset.tool));
    on('[data-note]', 'click', (e, t) => this.openNote(t.dataset.note));
    on('#add-note', 'click', () => {
      this.modal('Ghi chú mới', `<label>Tiêu đề<input id="ne-t"></label><label>Nội dung (Markdown)<textarea id="ne-b" rows="10"></textarea></label><div class="row end"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="ne-s">Lưu</button></div>`);
      $('#ne-s').onclick = () => { this.nb().notes.unshift({ id: uid(), kind: 'mine', title: $('#ne-t').value || 'Ghi chú', body: $('#ne-b').value, at: Date.now() }); this.save(); this.renderStudio(); this.closeModal(); };
    });
    on('#deck-open, #deck-edit', 'click', () => Deck.open(0));
    on('#deck-new', 'click', () => this.openDeckDialog());
    on('[data-close], #modal-x', 'click', () => this.closeModal());
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') this.closeModal(); });
    on('button[data-tab]', 'click', (e, t) => this.tab(t.dataset.tab));
    on('[data-do]', 'click', (e, t) => ({
      file: () => $('#file').click(),
      paste: () => $('#paste-btn').click(),
      new: () => $('#nb-new').click(),
      ai: () => this.settings(), images: () => this.images(), newdeck: () => this.nb().sources.length ? this.openDeckDialog() : (this.tab('sources'), toast('Thêm tài liệu trước, rồi tạo slide.')),
      deck: () => this.nb().deck ? Deck.open(0) : this.openDeckDialog()
    })[t.dataset.do]?.());
    on('[data-view]', 'click', (e, t) => this.viewSource(t.dataset.view));

    /* Slide Studio */
    $('#dk-close').onclick = () => Deck.close();
    $('#dk-title').onchange = e => { Deck.snap(); Deck.deck().title = e.target.value; this.save(); };
    $('#dk-theme').onchange = e => { Deck.snap(); const d = Deck.deck(); d.theme = e.target.value; if (d.theme === 'luado') { d.transition = 'lia'; d.opening = true; toast('Giao diện Lụa đỏ đi cùng chuyển cảnh Máy quay lia và mở màn ngôi sao vàng. Cả hai đổi được ở trên và ở Sửa tay của slide 1.'); } if (d.theme === 'giaydo') { d.transition = 'phu'; toast('Giao diện Giấy kem nền đỏ đi cùng chuyển cảnh Lụa phủ. Đổi được ở ô Chuyển cảnh.'); } Deck.afterChange(); };
    $('#dk-trans').onchange = e => { Deck.deck().transition = e.target.value; this.save(); Deck.shown = null; Deck.draw(); };
    $('#dk-speed').onchange = e => { Deck.deck().speed = e.target.value; this.save(); Deck.shown = null; Deck.draw(); };
    $('#dk-font').onchange = e => {
      Deck.deck().pptFonts = e.target.value; this.save();
      if (e.target.value === 'design') toast('Phông như thiết kế (Playfair Display, Be Vietnam Pro…) chỉ hiện đúng trên máy đã cài các phông này. Máy chưa cài sẽ tự thay phông khác.');
    };
    on('.thumb', 'click', (e, t) => { Deck.cur = +t.dataset.i; Deck.draw(); });
    let dragI = null;
    on('.thumb', 'dragstart', (e, t) => { dragI = +t.dataset.i; });
    on('.thumb', 'dragover', e => e.preventDefault());
    on('.thumb', 'drop', (e, t) => { e.preventDefault(); if (dragI !== null) Deck.move(dragI, +t.dataset.i); dragI = null; });
    let typing = null;
    $('#dk-form').addEventListener('input', e => {
      const k = e.target.dataset.k; if (!k) return;
      if (!typing) Deck.snap(); clearTimeout(typing); typing = setTimeout(() => typing = null, 800);
      Deck.setField(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
      const d = Deck.deck(), s = d.slides[Deck.cur];
      $('#dk-stage').innerHTML = Deck.render(s, d.theme);
      $(`.thumb[data-i="${Deck.cur}"]`).innerHTML = `<span>${Deck.cur + 1}</span>` + Deck.render(s, d.theme);
      if (k === 'layout' || k === 'chart.type' || k === 'imgref') Deck.form(s);
      this.save();
    });
    $('#dk-form').addEventListener('change', e => { if (e.target.dataset.k === 'sources') Deck.draw(); });
    const act = { 'dk-add': () => Deck.addSlide(), 'dk-dup': () => Deck.dupSlide(), 'dk-del': () => Deck.delSlide(), 'dk-up': () => Deck.move(Deck.cur, Deck.cur - 1), 'dk-down': () => Deck.move(Deck.cur, Deck.cur + 1),
      'dk-undo': () => Deck.undo(), 'dk-redo': () => Deck.redo(), 'dk-prev': () => Deck.go(-1), 'dk-next': () => Deck.go(1), 'dk-check': () => Deck.factCheck(), 'dk-report': () => Deck.report(), 'dk-logic': () => Logic.show(), 'pr-zoom': () => Zoom.step(1), 'dk-insp': () => this.inspire(), 'dk-canva': () => this.canva(), 'dk-suno': () => this.suno(), 'dk-img': () => this.images(), 'pr-music': () => { const on = Suno.toggle(this.nb()); $('#pr-music').textContent = on ? 'Nhạc: bật' : 'Nhạc: tắt'; }, 'dk-play': () => Deck.present(),
      'pptx-btn': () => Deck.exportPPTX(), 'dk-md': () => navigator.clipboard.writeText(Deck.outline()).then(() => toast('Đã sao chép dàn ý Markdown.'), () => toast('Không sao chép được.', 'err')),
       'pr-prev': () => Deck.go(-1), 'pr-next': () => Deck.go(1), 'pr-end': () => Deck.endPresent(),
      'pr-read': () => { const s = Deck.deck().slides[Deck.cur]; if (s.notes) Audio2.play([{ who: 'Minh', text: s.notes }]); } };
    for (const [id, fn] of Object.entries(act)) $('#' + id).onclick = fn;
    Sao.bind(); Zoom.bind();
    document.addEventListener('keydown', e => {
      const typingIn = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
      if (!$('#presenter').hidden) {
        if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); Deck.go(1); }
        if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); Deck.go(-1); }
        if (/^[zZ]$/.test(e.key)) Zoom.step(e.shiftKey ? -1 : 1);
        if (e.key === '+' || e.key === '=') Zoom.by(1.35, null, null, 300); if (e.key === '-') Zoom.by(1 / 1.35, null, null, 300); if (e.key === '0') Zoom.out();
        if (e.key === 'Escape') Zoom.k > 1 ? Zoom.out() : Deck.endPresent();
        return;
      }
      if (e.key === 'Escape' && !$('#modal').hidden) return this.closeModal();
      if (!$('#deckview').hidden && !typingIn) {
        if (e.key === 'ArrowRight') Deck.go(1);
        if (e.key === 'ArrowLeft') Deck.go(-1);
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? Deck.redo() : Deck.undo(); }
        if (e.key === 'Escape') Deck.close();
      }
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !$('#presenter').hidden) { /* vẫn trình chiếu trong khung */ } });
  },
  rename() {
    const nb = this.nb();
    this.modal('Đổi tên sổ tay', `<label>Tên<input id="rn" value="${esc(nb.title)}"></label><div class="row end"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="rn-s">Lưu</button></div>`);
    const go = () => { nb.title = $('#rn').value.trim() || nb.title; this.save(); this.renderHeader(); this.renderChat(); this.closeModal(); };
    $('#rn-s').onclick = go; $('#rn').onkeydown = e => { if (e.key === 'Enter') go(); };
  },
  tab(name) {
    document.body.dataset.tab = name;
    $$('.rail [data-tab]').forEach(b => b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    if (name === 'chat') { this.scrollChat(); if (matchMedia('(min-width:901px)').matches) $('#q').focus(); } else { document.body.classList.remove('wide'); $('#' + name)?.scrollTo?.(0, 0); }
  }
};
$('script[src*="pptxgen"]')?.addEventListener('load', () => App.nb() && App.refreshAI());
App.start();

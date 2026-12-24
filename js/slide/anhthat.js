/* Ảnh thật có giấy phép tự do trên Wikimedia Commons.
   Tìm theo từ khoá, chỉ giữ ảnh có giấy phép dùng lại được, tải về kho kèm tên tác giả và giấy phép.
   Chỉ từ khoá được gửi đi, tài liệu của người dùng thì không. */
const Commons = {
  API: 'https://commons.wikimedia.org/w/api.php',
  // CC0, phạm vi công cộng, CC BY, CC BY-SA: dùng lại được khi ghi tác giả và giấy phép
  OK: /^(cc0|public domain|pdm|cc[ -]by(-sa)?[ -]\d|cc[ -]by(-sa)?$|attribution$|no restrictions)/i,
  can() { return !(typeof Vault !== 'undefined' && Vault.on && !Vault.send); },
  text(h) { return h ? (new DOMParser().parseFromString(String(h), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim() : ''; },
  url(o) { const u = new URL(this.API); Object.entries({ format: 'json', origin: '*', ...o }).forEach(([k, v]) => u.searchParams.set(k, v)); return u; },
  async get(o, signal, lan = 0) {
    const r = await fetch(this.url(o), { signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Api-User-Agent': 'MVTC-AI/1.0 (ung dung lam slide)' } });
    if (!r.ok) throw new Error(`Wikimedia Commons chưa trả lời (mã ${r.status}), thử lại sau`);
    const j = await r.json();
    if (j.error) {
      // Máy tìm kiếm của Wikimedia bận: chờ rồi thử lại hai lần, vẫn bận thì báo rõ, không nói là không có ảnh
      if (/busy|ratelimit|maxlag/i.test(j.error.code || '') && lan < 2) { await new Promise(ok => setTimeout(ok, 1500 * (lan + 1))); return this.get(o, signal, lan + 1); }
      throw new Error(/busy|ratelimit/i.test(j.error.code || '') ? 'Wikimedia Commons đang bận, thử lại sau ít phút.' : 'Wikimedia Commons báo lỗi: ' + (j.error.info || j.error.code));
    }
    return j;
  },
  async search(q, { limit = 30, signal } = {}) {
    if (!this.can()) throw new Error('Bảo mật đang tắt gửi ra mạng. Bật “Cho phép dùng AI qua mạng” trong Bảo mật để tìm ảnh trên Wikimedia Commons (chỉ gửi từ khoá).');
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 120); if (!q) return [];
    let j;
    try {
      j = await this.get({ action: 'query', generator: 'search', gsrsearch: q + ' filetype:bitmap', gsrnamespace: 6, gsrlimit: limit, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: 500, iiextmetadatafilter: 'LicenseShortName|UsageTerms|Artist|Restrictions|ImageDescription' }, signal);
    } catch (e) { if (e.name === 'AbortError') throw e; throw new Error(/Wikimedia/.test(e.message) ? e.message : 'Không kết nối được Wikimedia Commons. Kiểm tra mạng.'); }
    return Object.values(j.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).map(p => {
      const i = p.imageinfo?.[0]; if (!i) return null;
      const m = i.extmetadata || {}, lic = this.text(m.LicenseShortName?.value) || this.text(m.UsageTerms?.value);
      return { title: p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '), file: p.title, w: i.width, h: i.height, mime: i.mime, thumb: i.thumburl || i.url, url: i.url, page: i.descriptionurl, lic, artist: this.text(m.Artist?.value).slice(0, 80) || 'không rõ tác giả', note: this.text(m.Restrictions?.value), desc: this.text(m.ImageDescription?.value).slice(0, 200) };
    }).filter(x => x && /^image\/(jpeg|png|webp)$/.test(x.mime) && x.w >= 640 && x.h >= 400 && this.OK.test(x.lic) && !this.AIGEN.test(x.title + ' ' + x.desc));
  },
  // Ảnh do AI tạo không phải ảnh thật: loại khỏi kết quả
  AIGEN: /dall[- ·]?e|midjourney|stable[- ]diffusion|ai[- ]generated|generated (by|with) ai|chatgpt|gpt-image|firefly|flux\.?1|do ai tạo/i,
  /* Tìm có dự phòng: không ra thì nhờ AI đổi sang từ khoá tiếng Anh (chỉ gửi từ khoá) */
  async find(q, { limit = 30, signal } = {}) {
    let list = await this.search(q, { limit, signal }), used = q;
    if (!list.length && AI.mode !== 'offline') {
      const en = String(await AI.ask(`Đổi cụm từ tìm ảnh sau sang từ khoá tiếng Anh ngắn (2-6 từ) để tìm trên Wikimedia Commons; nếu nói về Việt Nam thì giữ chữ Vietnam hoặc tên riêng. Chỉ trả về từ khoá, không giải thích.\n${q}`, { signal }).catch(() => '')).replace(/["“”\n]/g, ' ').trim().slice(0, 80);
      if (en) { used = en; list = await this.search(en, { limit, signal }); }
    }
    return { list, used };
  },
  warn(n) {
    const t = { personality: 'có người trong ảnh, không dùng để quảng cáo', insignia: 'có quân hiệu, huy hiệu', trademarked: 'có nhãn hiệu', ngo: 'ảnh của tổ chức' };
    return String(n || '').split(/[|,;]\s*/).filter(Boolean).map(k => t[k.trim().toLowerCase()] || k).join('; ');
  },
  credit(x) { return `${x.artist} · ${x.lic} · Wikimedia Commons`.slice(0, 160); },
  /* Tải bản rộng 1280px (ảnh nhỏ hơn thì lấy ảnh gốc) vào kho của sổ tay; trả về id ảnh */
  async take(nb, x, topic = 'khac', signal) {
    let src = x.url;
    if (x.w > 1600) { const j = await this.get({ action: 'query', titles: x.file, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 1280 }, signal).catch(() => null); src = Object.values(j?.query?.pages || {})[0]?.imageinfo?.[0]?.thumburl || src; }
    const r = await fetch(src, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error(`Không tải được ảnh (mã ${r.status})`);
    const b = await r.blob(), type = /png/.test(b.type) ? 'image/png' : /webp/.test(b.type) ? 'image/webp' : 'image/jpeg';
    const id = await Img.add(nb, new File([b], 'commons', { type }), { name: x.title.slice(0, 60), topic, credit: this.credit(x), from: x.page });
    Object.assign(nb.images.find(m => m.id === id), { lic: x.lic, page: x.page });
    return id;
  },
  /* Chọn ảnh hợp nhất cho một vị trí: ảnh nền cần ngang, khung lục giác hay bo góc hợp ảnh đứng hoặc vuông */
  pick(list, pos, frame) {
    const ok = x => pos === 'bg' ? x.w >= x.h * 1.3 : frame === 'luc' || frame === 'bo' ? x.h >= x.w * 0.7 : true;
    return list.find(ok) || list[0] || null;
  }
};

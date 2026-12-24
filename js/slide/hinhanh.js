/* MVTC AI – Kho hình ảnh cho bài giảng, báo cáo.
   - Biểu tượng vẽ sẵn bằng SVG (không lấy ảnh của ai): Quốc kỳ, cờ Đảng, ngôi sao vàng, hoa văn trống đồng Đông Sơn.
   - Ảnh của người dùng: tải lên từ máy (ảnh của đơn vị, ảnh trong bài giảng cũ…), lưu trong IndexedDB, có ghi nguồn ảnh.
   - Tìm ảnh ở nguồn chính thống: mở trang tìm kiếm theo chủ đề; ảnh báo chí có bản quyền, người dùng tự tải và ghi nguồn. */
const Img = {
  TOPICS: {
    dang: { name: 'Đảng Cộng sản Việt Nam', q: 'Đảng Cộng sản Việt Nam', words: ['dang cong san', 'dang ta', 'bo chinh tri', 'ban chap hanh trung uong', 'nghi quyet', 'dai hoi', 'dang vien', 'to chuc dang', 'xay dung dang'] },
    quandoi: { name: 'Quân đội nhân dân Việt Nam', q: 'Quân đội nhân dân Việt Nam', words: ['quan doi', 'bo doi', 'chien si', 'quoc phong', 'huan luyen', 'quan nhan', 'don vi', 'sy quan', 'si quan', 'san sang chien dau'] },
    bacho: { name: 'Chủ tịch Hồ Chí Minh', q: 'Chủ tịch Hồ Chí Minh', words: ['ho chi minh', 'bac ho', 'chu tich ho chi minh', 'nguoi', 'tu tuong ho chi minh'] },
    doan: { name: 'Đoàn Thanh niên Cộng sản Hồ Chí Minh', q: 'Đoàn Thanh niên Cộng sản Hồ Chí Minh', words: ['doan thanh nien', 'thanh nien', 'doan vien', 'tuoi tre', 'doan co so'] },
    dungnuoc: { name: 'Truyền thống dựng nước và giữ nước', q: 'truyền thống dựng nước và giữ nước Việt Nam', words: ['dung nuoc', 'giu nuoc', 'truyen thong', 'hung vuong', 'trong dong', 'chong giac', 'lich su dan toc', 'anh hung', 'bao ve to quoc'] },
    khac: { name: 'Khác', q: '', words: [] }
  },
  /* Nơi tìm ảnh: chỉ mở trang tìm kiếm cho người dùng, app không tự tải ảnh về */
  SITES: [
    ['Wikimedia Commons', q => `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q)}&title=Special:MediaSearch&type=image`, 'Nhiều ảnh có giấy phép tự do, ghi rõ tác giả và giấy phép'],
    ['Báo Quân đội nhân dân', q => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' site:qdnd.vn')}`, 'Ảnh báo chí, có bản quyền: ghi nguồn khi dùng'],
    ['Báo điện tử Đảng Cộng sản', q => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' site:dangcongsan.org.vn OR site:dangcongsan.vn')}`, 'Ảnh tư liệu về Đảng, có bản quyền'],
    ['Cổng thông tin Hồ Chí Minh', q => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' site:hochiminh.vn OR site:baotanghochiminh.vn')}`, 'Ảnh tư liệu về Chủ tịch Hồ Chí Minh'],
    ['Đoàn Thanh niên', q => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' site:doanthanhnien.vn')}`, 'Ảnh hoạt động của Đoàn']
  ],

  /* ---------- Biểu tượng vẽ sẵn ---------- */
  star(cx, cy, r, fill, extra = '') {
    const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.382 : r; return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`; }).join(' ');
    return `<polygon points="${p}" fill="${fill}" ${extra}/>`;
  },
  SYMBOLS: null,
  symbols() {
    if (this.SYMBOLS) return this.SYMBOLS;
    const S = this.star.bind(this);
    // Hoa văn trống đồng: ngôi sao 14 cánh ở tâm, các vành tia, vành chấm, vành răng cưa
    const rays = (r1, r2, n, w) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return `<line x1="${(300 + r1 * Math.cos(a)).toFixed(1)}" y1="${(300 + r1 * Math.sin(a)).toFixed(1)}" x2="${(300 + r2 * Math.cos(a)).toFixed(1)}" y2="${(300 + r2 * Math.sin(a)).toFixed(1)}" stroke-width="${w}"/>`; }).join('');
    const dots = (r, n, d) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return `<circle cx="${(300 + r * Math.cos(a)).toFixed(1)}" cy="${(300 + r * Math.sin(a)).toFixed(1)}" r="${d}"/>`; }).join('');
    const sun = Array.from({ length: 28 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 14, rr = i % 2 ? 22 : 62; return `${(300 + rr * Math.cos(a)).toFixed(1)},${(300 + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');

    this.SYMBOLS = {
      quocky: { name: 'Quốc kỳ Việt Nam', topic: 'dungnuoc', w: 900, h: 600, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#DA251D"/>${S(450, 300, 180, '#FFFF00')}</svg>` },
      codang: { name: 'Cờ Đảng', topic: 'dang', w: 900, h: 600, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#DA251D"/><g transform="translate(230 80) scale(2.2)">${QD.bualiem('#FFFF00')}</g></svg>` },
      sao: { name: 'Quân hiệu', topic: 'quandoi', w: 600, h: 600, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">${QD.hieu(300, 300, 296)}</svg>` },
      trongdong: { name: 'Hoa văn trống đồng', topic: 'dungnuoc', w: 600, h: 600, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><circle cx="300" cy="300" r="300" fill="#5A3A12"/><g fill="none" stroke="#E8C27A" stroke-width="3"><circle cx="300" cy="300" r="290"/><circle cx="300" cy="300" r="270"/><circle cx="300" cy="300" r="200"/><circle cx="300" cy="300" r="180"/><circle cx="300" cy="300" r="120"/><circle cx="300" cy="300" r="100"/><circle cx="300" cy="300" r="76"/></g><g stroke="#E8C27A">${rays(270, 290, 120, 2)}${rays(100, 120, 72, 2)}</g><g fill="#E8C27A">${dots(190, 60, 4)}${dots(88, 36, 3)}</g><g fill="none" stroke="#E8C27A" stroke-width="2.5"><path d="${Array.from({ length: 48 }, (_, i) => { const a1 = i * Math.PI / 24, a2 = (i + .5) * Math.PI / 24; return `${i ? 'L' : 'M'}${(300 + 205 * Math.cos(a1)).toFixed(1)} ${(300 + 205 * Math.sin(a1)).toFixed(1)} L${(300 + 265 * Math.cos(a2)).toFixed(1)} ${(300 + 265 * Math.sin(a2)).toFixed(1)}`; }).join(' ')} Z"/></g><polygon points="${sun}" fill="#E8C27A"/></svg>` }
    };
    return this.SYMBOLS;
  },
  /* Trang bìa có cờ hoặc biểu tượng: hình nằm bên phải, nguyên màu, không chữ nào đè lên */
  emblem(s, T) {
    const flag = s.w > s.h, w = flag ? 520 : 480, h = w * s.h / s.w, x = 1260 - w / 2, y = 450 - h / 2, in1 = s.svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><rect width="1600" height="900" fill="#${T.titleBg}"/><g fill="#${T.titleInk}"><circle cx="1260" cy="450" r="440" opacity=".05"/><circle cx="1260" cy="450" r="370" opacity=".06"/></g><rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="${flag ? 10 : (w + 16) / 2}" fill="#F5C542"/>${in1}</svg>`;
  },
  svgUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); },

  /* ---------- Ảnh của người dùng ---------- */
  cache: new Map(),
  key(id) { return 'img:' + id; },
  async add(nb, file, meta) {
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) throw new Error('Chỉ nhận ảnh PNG, JPG, WEBP');
    if (file.size > 15 * 1024 * 1024) throw new Error('Ảnh lớn hơn 15 MB');
    const blob = await this.shrink(file);
    const id = uid();
    const dim = await new Promise(ok => { const im = new Image(); im.onload = () => ok([im.naturalWidth, im.naturalHeight]); im.onerror = () => ok([1600, 900]); im.src = URL.createObjectURL(blob); });
    await Store.set(this.key(id), blob);
    (nb.images ||= []).unshift({ id, ctx: meta.ctx || '', from: meta.from || '', name: meta.name || file.name.replace(/\.[^.]+$/, ''), topic: meta.topic || 'khac', credit: meta.credit || '', w: dim[0], h: dim[1], at: Date.now() });
    this.cache.set(id, URL.createObjectURL(blob));
    return id;
  },
  /* Thu ảnh về tối đa 1920px để file .pptx không quá nặng */
  async shrink(file) {
    try {
      const bm = await createImageBitmap(file), k = Math.min(1, 1920 / Math.max(bm.width, bm.height));
      if (k === 1 && file.size < 1.5e6) return file;
      const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return await new Promise(ok => c.toBlob(b => ok(b || file), 'image/jpeg', 0.88));
    } catch { return file; }
  },
  async remove(nb, id) { await Store.set(this.key(id), null); nb.images = (nb.images || []).filter(x => x.id !== id); const u = this.cache.get(id); if (u) URL.revokeObjectURL(u); this.cache.delete(id); },
  async load(nb) {
    for (const m of nb.images || []) if (!this.cache.has(m.id)) { const b = await Store.get(this.key(m.id)); if (b instanceof Blob) this.cache.set(m.id, URL.createObjectURL(b)); }
  },
  meta(nb, ref, T) {
    if (!ref || ref.kind === 'none') return null;
    if (ref.kind === 'art') { const a = Art.SCENES[ref.id]; if (!a) return null; const [w, h] = Art.size(ref.pos); return { name: a.name, credit: '', w, h, url: Art.url(ref.id, T, ref.pos) }; }
    if (ref.kind === 'sym') { const s = this.symbols()[ref.id]; return !s ? null : ref.pos === 'bg' && T ? { name: s.name, credit: '', w: 1600, h: 900, url: this.svgUrl(this.emblem(s, T)) } : { name: s.name, credit: '', w: s.w, h: s.h, url: this.svgUrl(s.svg) }; }
    const m = (nb.images || []).find(x => x.id === ref.id); return m ? { ...m, url: this.cache.get(m.id) || '' } : null;
  },
  /* Ảnh dạng "image/png;base64,…" để nhúng vào .pptx (biểu tượng SVG được vẽ ra PNG) */
  /* Khung ảnh học từ mẫu (ảnh bên phải slide): lục giác viền vàng, bo góc viền mảnh, tách nền mờ dần.
     Vẽ sẵn thành PNG trong suốt để PowerPoint hiện đúng như trong app */
  FRAMES: { luc: 'Lục giác viền vàng', bo: 'Bo góc, viền mảnh', mo: 'Tách nền, mờ dần vào slide' },
  FR: { luc: [920, 1000], bo: [840, 1000], mo: [768, 1200] },
  async framed(url, kind, T) {
    const im = new Image(); im.src = url; await im.decode();
    const [w, h] = this.FR[kind], c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const cover = () => { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); };
    const hex = i => { g.beginPath(); [[.5, 0], [1, .25], [1, .75], [.5, 1], [0, .75], [0, .25]].forEach(([a, b], j) => { const X = i + (w - 2 * i) * a, Y = i + (h - 2 * i) * b; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    const rr = (i, r) => { g.beginPath(); g.roundRect(i, i, w - 2 * i, h - 2 * i, r); };
    if (kind === 'luc') { hex(0); g.fillStyle = '#' + T.a2; g.fill(); g.save(); hex(16); g.clip(); cover(); g.restore(); }
    else if (kind === 'bo') { rr(0, 46); g.fillStyle = '#' + T.a2; g.fill(); g.save(); rr(11, 36); g.clip(); cover(); g.restore(); }
    else {
      cover(); g.globalCompositeOperation = 'destination-in';
      let gr = g.createLinearGradient(0, 0, w * .32, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      gr = g.createLinearGradient(0, h, 0, h * .74); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    return { data: c.toDataURL('image/png').replace(/^data:/, ''), w, h, framed: kind };
  },
  async pptData(nb, ref, T) {
    const m = this.meta(nb, ref, T); if (!m) return null;
    if (ref.frame && this.FR[ref.frame] && (!ref.pos || ref.pos === 'right') && m.url) { const r = await this.framed(m.url, ref.frame, T).catch(() => null); if (r) return { ...r, credit: m.credit || '', name: m.name }; }
    if (ref.kind !== 'lib') {
      const im = new Image(); im.src = m.url; await im.decode();
      const z = ref.kind === 'sym' && m.w < 1200 ? 2 : ref.pos === 'spot' ? 1.5 : 1.25, c = document.createElement('canvas'); c.width = m.w * z; c.height = m.h * z; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      return { data: c.toDataURL('image/png').replace(/^data:/, ''), w: m.w, h: m.h, credit: '', name: m.name };
    }
    const b = await Store.get(this.key(ref.id)); if (!(b instanceof Blob)) return null;
    if (ref.pos === 'spot' && m.w !== m.h) { // hình tròn nhỏ: cắt vuông ở giữa, không kéo méo
      const bm = await createImageBitmap(b), k = Math.min(bm.width, bm.height), c = document.createElement('canvas'); c.width = c.height = 480;
      c.getContext('2d').drawImage(bm, (bm.width - k) / 2, (bm.height - k) / 2, k, k, 0, 0, 480, 480); return { data: c.toDataURL('image/jpeg', .9).replace(/^data:/, ''), w: 480, h: 480, credit: m.credit, name: m.name };
    }
    const s = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
    return { data: s.replace(/^data:/, ''), w: m.w, h: m.h, credit: m.credit };
  },

  /* ---------- Chủ đề của một slide (đếm từ khoá) và tự gắn hình ---------- */
  topicOf(text) {
    const f = ' ' + fold(text).replace(/[^a-z0-9]+/g, ' ') + ' ';
    let best = null, top = 0;
    for (const [k, t] of Object.entries(this.TOPICS)) { const sc = t.words.reduce((a, w) => a + (f.split(' ' + w + ' ').length - 1) * (w.includes(' ') ? 2 : 1), 0); if (sc > top) { top = sc; best = k; } }
    return best;
  },
  /* Ảnh nằm trong file Word, PowerPoint người dùng tải lên: lấy ra kèm đoạn chữ đứng cạnh để gắn đúng slide */
  decorative(bm) {
    const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0, 48, 48);
    const p = g.getImageData(0, 0, 48, 48).data, tones = new Set(); let clear = 0;
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 200) clear++; tones.add((p[i] >> 5) + ',' + (p[i + 1] >> 5) + ',' + (p[i + 2] >> 5)); }
    return clear > 115 || tones.size < 7;
  },
  async extract(nb, file, srcName) {
    const k = Parse.kind(file.name); if (!['pptx', 'docx'].includes(k) || !window.JSZip) return 0;
    const zip = await JSZip.loadAsync(await file.arrayBuffer()), found = new Map(), plain = x => [...x.matchAll(/<(?:a|w):t(?: [^>]*)?>([^<]*)</g)].map(m => m[1]).join(' ').normalize('NFC').replace(/\s+/g, ' ').trim();
    const rels = async p => { const t = await zip.file(p)?.async('string') || '', m = {}; for (const r of t.matchAll(/<Relationship\b[^>]*>/g)) { const id = r[0].match(/\bId="([^"]+)"/)?.[1], tg = r[0].match(/\bTarget="([^"]+)"/)?.[1]; if (id && /media\//.test(tg || '')) m[id] = tg.split('/').pop(); } return m; };
    const hit = (f, ctx) => { const o = found.get(f) || { n: 0, ctx: '' }; o.n++; o.ctx = (o.ctx + ' ' + ctx).slice(0, 900); found.set(f, o); };
    if (k === 'pptx') for (const n of Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
      const x = await zip.file(n).async('string'), m = await rels(n.replace('slides/', 'slides/_rels/') + '.rels');
      for (const f of new Set([...x.matchAll(/r:embed="([^"]+)"/g)].map(a => m[a[1]]).filter(Boolean))) hit(f, plain(x));
    } else {
      const x = await zip.file('word/document.xml')?.async('string') || '', m = await rels('word/_rels/document.xml.rels');
      for (const a of x.matchAll(/r:embed="([^"]+)"/g)) if (m[a[1]]) hit(m[a[1]], plain(x.slice(Math.max(0, a.index - 9000), a.index + 5000)).slice(-900));
    }
    const dir = k === 'pptx' ? 'ppt/media/' : 'word/media/'; let n = 0;
    for (const [f, o] of found) {
      // Lặp ở nhiều trang là logo hoặc hoạ tiết trang trí, không phải ảnh nội dung
      if (n >= 24 || o.n > 2 || !/\.(png|jpe?g|webp)$/i.test(f) || !zip.file(dir + f)) continue;
      const buf = await zip.file(dir + f).async('arraybuffer'); if (buf.byteLength < 15000 || buf.byteLength > 15e6) continue;
      const type = /png$/i.test(f) ? 'image/png' : /webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
      try {
        const bm = await createImageBitmap(new Blob([buf], { type })), big = bm.width >= 360 && bm.height >= 240, r = bm.width / bm.height, deco = this.decorative(bm); bm.close?.();
        if (!big || r > 4 || r < .3 || deco) continue;
        await this.add(nb, new File([buf], f, { type }), { name: 'Ảnh trong ' + srcName.replace(/\.[^.]+$/, '') + ' ' + (n + 1), topic: this.topicOf(o.ctx) || 'khac', credit: 'trong tài liệu ' + srcName.replace(/\.[^.]+$/, '').slice(0, 50), ctx: o.ctx, from: srcName }); n++;
      } catch {}
    }
    return n;
  },
  /* Chọn hình cho mọi slide chưa có: ảnh trong kho khớp nội dung → biểu tượng (chỉ khi bài nói về Đảng, Quân đội, Tổ quốc) → hình vẽ minh hoạ.
     Bìa, chương, kết luận: ảnh nền. Slide chữ: hình cột phải. Slide đã kín bề ngang (biểu đồ, nhiều thẻ, các mốc): hình tròn nhỏ cạnh tiêu đề. */
  auto(nb, d) {
    const syms = this.symbols(), lib = nb.images || [], used = new Map(), key = r => r.kind + ':' + r.id;
    const take = r => { used.set(key(r), (used.get(key(r)) || 0) + 1); return r; };
    d.slides.forEach(s => s.img && s.img.kind !== 'none' && take(s.img));
    const txt = s => Verify.strings({ ...s, sources: null }).join(' '), whole = d.title + ' ' + d.slides.map(txt).join(' ');
    const civic = MAU.civic(nb, d), main = this.topicOf(whole);
    const photo = (s, cover) => {
      const w = new Set(Verify.words(txt(s))), t = this.topicOf(txt(s)) || (cover ? main : null);
      return lib.filter(m => this.cache.has(m.id) && !used.get('lib:' + m.id)).map(m => {
        const c = new Set(Verify.words(m.ctx || m.name)), same = [...w].filter(x => c.has(x)).length;
        return { m, sc: (same >= 5 || (same >= 3 && same / c.size >= .6) ? same / Math.sqrt(c.size + 1) : 0) + (t && m.topic === t && !m.from ? 3 : 0) + (cover && !m.from && m.topic !== 'khac' && m.topic === main ? 1 : 0) };
      }).filter(x => x.sc >= 1.2).sort((a, b) => b.sc - a.sc)[0]?.m;
    };
    let n = 0;
    const KIN = { chart: ['money', 'goal', 'steps'], money: ['chart', 'shop'], shop: ['people', 'talk'], people: ['talk', 'shop'], tech: ['gear', 'idea'], gear: ['tech', 'steps'], goal: ['steps', 'idea'], steps: ['goal', 'time'], book: ['idea', 'quote'], heritage: ['book', 'globe'], nature: ['globe', 'health'], law: ['shield', 'book'],
      chiensi: ['doingu', 'chao', 'chaoco'], chao: ['chiensi', 'doingu', 'giangbai'], chaoco: ['cotco', 'doingu', 'chao'], doingu: ['chiensi', 'chao', 'chaoco'], giangbai: ['hoinghi', 'book', 'chao'], hoinghi: ['giangbai', 'langbac'], hoasen: ['langbac', 'cotco'], cotco: ['chaoco', 'hoasen'], langbac: ['hoasen', 'cotco'] };
    d.slides.forEach((s, i) => {
      if (s.img || s.layout === 'map') return;
      const cover = COVERS.includes(s.layout), full = ['chart', 'milestones', 'timeline', 'thap', 'two-col', 'point'].includes(s.layout) || (s.layout === 'cards' && (s.cards || []).length > 2) || (s.layout === 'parts' && (s.bullets || []).length > 5);
      const pos = cover ? 'bg' : full ? 'spot' : 'right', m = photo(s, cover);
      if (m) { s.img = take({ kind: 'lib', id: m.id, pos }); n++; return; }
      if (cover && civic) {
        const t = this.topicOf(txt(s)) || main, ids = Object.entries(syms).filter(([, y]) => y.topic === t).map(([id]) => id).sort((a, b) => (used.get('sym:' + a) || 0) - (used.get('sym:' + b) || 0));
        if (ids[0] && (used.get('sym:' + ids[0]) || 0) < 2) { s.img = take({ kind: 'sym', id: ids[0], pos }); n++; return; }
      }
      const base = s.agenda && civic ? 'giangbai' : { qa: 'talk', quote: 'quote', chart: 'chart', milestones: 'time', timeline: 'time' }[s.layout];
      // Tiêu đề quan trọng hơn thân bài; hình đã dùng bị trừ điểm để cả bộ không lặp lại
      const raw = Art.rank(s.title + ' ' + s.title + ' ' + txt(s), civic).map(([id, v]) => [id, v && Art.SCENES[id].civic ? v + 1.5 : v]).sort((a, b) => b[1] - a[1]), [t0, s0] = raw[0], near = new Set([d.slides[i - 1]?.img?.id, d.slides[i - 2]?.img?.id]);
      const r = raw.map(([id, sc]) => [id, sc + (id === base ? (s.agenda ? 99 : 3) : 0) + ((KIN[t0] || []).includes(id) ? s0 * .5 : 0) - (used.get('art:' + id) || 0) * 2.2 - (near.has(id) && id !== base ? 4 + s0 * .5 : 0)]).sort((a, b) => b[1] - a[1])[0];
      s.img = take({ kind: 'art', id: r[0], pos }); n++;
    });
    return n;
  },
  /* Gắn hình rồi đo lại: slide nào chật vì cột hình bên phải thì chuyển sang hình nhỏ cạnh tiêu đề, không bóp chữ */
  async dress(nb, d) {
    const n = this.auto(nb, d), over = await Verify.fit(d);
    d.slides.forEach((s, i) => { if (s.img?.pos === 'right' && !s.img.manual && s.layout !== 'quote' && (s.fit || over.some(x => x.slide === i + 1))) s.img.pos = 'spot'; });
    await Verify.fit(d); return n;
  },
  /* ---------- AI vẽ hình theo yêu cầu ----------
     1. Đổi lời tả thành danh mục kiểm được (vật gì, mấy cái, màu gì, ở đâu, chữ gì).
     2. Vẽ: SVG có đánh dấu từng vật; hoặc ảnh từ model ảnh của ChatGPT nếu đang dùng khoá ChatGPT và hình không có quân nhân, không có chữ.
     3. Soát: app đếm vật và chữ ngay trong bản vẽ; AI xem lại hình đã vẽ như một người duyệt khác.
     4. Còn sai thì vẽ lại theo đúng danh sách lỗi, tối đa 3 lần, giữ bản ít lỗi nhất. Không chạy mã nào trong SVG. */
  async plan(s, want, old, signal) {
    const nd = Verify.strings({ ...s, notes: null, sources: null, img: null }).join(' · ').slice(0, 900);
    const b = await AI.json(`Chuyển yêu cầu vẽ hình thành danh mục để họa sĩ vẽ và người duyệt đếm được.
${want ? `YÊU CẦU CỦA NGƯỜI DÙNG (phải đúng từng chi tiết, không bớt, không đổi màu, không đổi số lượng): ${want}` : 'Người dùng không tả hình. Tự chọn MỘT cảnh hoặc vật tiêu biểu, đúng nội dung slide, 2-4 vật chính; tránh hình chung chung như bóng đèn, bánh răng.'}
${old ? `HÌNH HIỆN CÓ: ${JSON.stringify(old)}. Yêu cầu trên là chỉnh sửa hình này: giữ mọi thứ không được nhắc tới, trả về danh mục đầy đủ sau khi sửa. Nếu yêu cầu rõ ràng là một hình khác hẳn thì đặt "fresh": true.` : ''}
SLIDE: ${JSON.stringify({ tieu_de: s.title, noi_dung: nd })}
- "items": mỗi loại vật một dòng; "id" chữ thường không dấu; "count" là số lượng đúng (vật nền như trời, đất, biển thì count 1); "color" ghi nếu người dùng nêu hoặc vật có màu cố định; "where" vị trí trong khung.
- "labels": chữ phải hiện trong hình, đúng nguyên văn; không được yêu cầu chữ thì để mảng rỗng.
- "refuse": ghi lý do ngắn nếu yêu cầu là chân dung người có thật, Quốc huy, bản đồ Việt Nam, hoặc hình xúc phạm; không thì để trống.
Trả về JSON: {"scene":"một câu tả toàn cảnh","items":[{"id":"thuyen","what":"thuyền gỗ","count":3,"color":"nâu","where":"giữa khung"}],"labels":[],"style":"nếu người dùng nêu phong cách","avoid":[""],"refuse":"","fresh":false}`, { tier: 'default', signal });
    if (b.refuse) throw new Error(`Hình này không nên để AI vẽ: ${b.refuse}. Bạn hãy tải ảnh chính thức lên.`);
    b.items = (b.items || []).slice(0, 10).map((x, i) => ({ ...x, id: fold(x.id || '').replace(/[^a-z0-9]/g, '') || 'v' + (i + 1), count: Math.max(1, Math.min(40, +x.count || 1)) })); b.labels = (b.labels || []).map(String).filter(Boolean).slice(0, 12);
    if (!b.items.length) throw new Error('AI chưa hiểu hình cần vẽ, bạn tả rõ hơn giúp nhé');
    return b;
  },
  /* Bỏ mọi thứ có thể chạy mã hoặc gọi ra ngoài */
  clean(svg, w, h) {
    // AI hay quên khai báo không gian tên: thiếu thì trình duyệt không coi đây là hình SVG
    for (const [k, v] of [['xmlns', 'http://www.w3.org/2000/svg'], ['xmlns:xlink', 'http://www.w3.org/1999/xlink']]) if (!new RegExp(`^<svg[^>]*\\s${k}=`, 'i').test(svg)) svg = svg.replace(/^<svg/i, `<svg ${k}="${v}"`);
    const el = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement; if (!el || el.nodeName !== 'svg' || el.querySelector('parsererror')) throw new Error('Hình AI vẽ bị lỗi');
    el.querySelectorAll('script,foreignObject,image,iframe,a,animate,animateTransform,animateMotion,set,style').forEach(x => x.remove());
    for (const x of [el, ...el.querySelectorAll('*')]) for (const a of [...x.attributes]) if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !a.value.startsWith('#')) || /url\(\s*['"]?(?!#)/i.test(a.value) || /javascript:/i.test(a.value)) x.removeAttribute(a.name);
    el.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.setAttribute('width', w); el.setAttribute('height', h); el.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return el;
  },
  /* Đếm trong bản vẽ: đủ số vật, vật nằm trong khung, chữ đúng nguyên văn */
  count(el, b, w, h) {
    const box = document.createElement('div'), bad = []; box.style.cssText = `position:fixed;left:-20000px;top:0;width:${w}px;height:${h}px;overflow:hidden`; const g = document.importNode(el, true); box.append(g); document.body.append(box);
    try {
      const F = g.getBoundingClientRect();
      for (const it of b.items) {
        const all = [...g.querySelectorAll(`[data-item="${it.id}"]`)].filter(x => !x.parentElement.closest(`[data-item="${it.id}"]`)), seen = all.filter(x => { const r = x.getBoundingClientRect(), iw = Math.min(r.right, F.right) - Math.max(r.left, F.left), ih = Math.min(r.bottom, F.bottom) - Math.max(r.top, F.top); return iw > 3 && ih > 3 && iw * ih >= Math.min(r.width * r.height, F.width * F.height) * .55; });
        if (seen.length !== it.count) bad.push(seen.length < all.length ? `“${it.what}”: ${all.length - seen.length} cái nằm ngoài khung, cần đủ ${it.count} cái trong khung` : `“${it.what}”: cần ${it.count}, đang có ${seen.length}`);
      }
      const N = t => t.normalize('NFC').replace(/\s+/g, ' ').trim(), T = [...g.querySelectorAll('text')].map(x => N(x.textContent)).filter(Boolean), all = T.join(' ');
      for (const l of b.labels) if (!all.includes(N(l))) bad.push(`Thiếu chữ “${l}”`);
      for (const t of T) if (!b.labels.some(l => N(l).includes(t) || t.includes(N(l)))) bad.push(`Thừa chữ “${t.slice(0, 30)}”`);
      for (const x of g.querySelectorAll('text')) { const r = x.getBoundingClientRect(); if (r.width && (r.left < F.left - 1 || r.right > F.right + 1 || r.bottom > F.bottom + 1 || r.top < F.top - 1)) bad.push(`Chữ “${N(x.textContent).slice(0, 30)}” bị cắt ở mép khung`); }
    } finally { box.remove(); }
    return bad;
  },
  async look(blob, b, signal) {
    const r = await AI.json(`Bạn là người duyệt hình, không phải người vẽ. Nhìn hình kèm theo, so với danh mục. Chỉ nói điều thật sự nhìn thấy; nghi ngờ thì coi là chưa đạt.
DANH MỤC: ${JSON.stringify({ canh: b.scene, vat: b.items, chu: b.labels, phong_cach: b.style || '', tranh: b.avoid || [] })}
Với từng vật: đếm, xem có nhận ra ngay là vật đó không, đúng màu, đúng chỗ không. Rồi xem lỗi chung: vật dính hoặc đè nhau khó nhìn, sai tỉ lệ, méo, hở nền, lơ lửng, người thiếu hoặc thừa tay chân, chữ sai.
Trả về JSON: {"items":[{"id":"","seen":số đếm được,"ok":true,"note":"sai ở đâu"}],"faults":["lỗi chung, kèm cách sửa"],"score":0 đến 10}`, { images: [blob], tier: 'default', signal, seat: 1 });
    const bad = b.items.flatMap(it => { const x = (r.items || []).find(y => y.id === it.id); return !x || x.ok !== false ? [] : [`“${it.what}”: ${x.note || 'chưa đúng'}`]; });
    return { bad: [...bad, ...(r.faults || []).map(String).filter(Boolean)].slice(0, 8), score: +r.score || 0 };
  },
  async png(el, w, h, bg) {
    const im = new Image(); im.src = this.svgUrl(new XMLSerializer().serializeToString(el)); await im.decode();
    const c = document.createElement('canvas'), k = w < 500 ? 2 : 1.5; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.fillStyle = '#' + bg; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  },
  verdict(r) { return (r.faults.length ? `còn ${r.faults.length} chỗ chưa đạt` : r.seen ? 'đúng mô tả, AI đã xem lại hình' : 'đủ vật và số lượng, AI chưa xem lại được hình') + (r.tries > 1 ? ` (vẽ ${r.tries} lần)` : ''); },
  /* Phong cách tranh chân thực, học từ các bài mẫu: như ảnh báo chí, ánh sáng ấm một phía, nền có chiều sâu, tông màu theo giao diện */
  real(T, linh, cut) {
    return `Phong cách: ảnh hiện thực như ảnh báo chí chụp bằng máy ảnh chuyên nghiệp, ánh sáng ấm từ một phía, ${cut ? 'chủ thể đứng trọn trong khung trên nền trong suốt, không có nền, không bóng đổ ra nền' : 'nền phía sau hơi mờ có chiều sâu'}, màu trầm hài hoà với đỏ #${T.a1} và vàng #${T.a2}, trang nghiêm, gọn, không lòe loẹt, không hiệu ứng giả, không viền.${linh ? `\n${MAU.linh}\nNgười trong ảnh là quân nhân chung, không phải người có thật, mặt không giống người nổi tiếng; không có biển tên, chữ, số hiệu đơn vị.` : ''}`;
  },
  async draw(nb, s, T, { want = '', signal, budget = 240000, kieu = '' } = {}) {
    if (AI.mode === 'offline') throw new Error('offline');
    const that = kieu === 'that';
    if (that && !AI.canImage()) throw new Error('Tranh chân thực cần có ChatGPT trong đội AI, với khoá dùng được model tạo ảnh. Với Claude, app vẽ được kiểu tranh phẳng; muốn ảnh thật thì bấm “Tìm ảnh thật”.');
    const pos = s.img?.pos === 'spot' || s.img?.pos === 'bg' ? s.img.pos : COVERS.includes(s.layout) ? 'bg' : 'right', [w, h] = Art.size(pos), t0 = Date.now(), say = t => App.busyMsg(t);
    const cur = s.img?.kind === 'lib' && (nb.images || []).find(m => m.id === s.img.id), prev = want && cur?.brief ? cur : null;
    say('Đang lập danh mục chi tiết của hình…');
    const b = await this.plan(s, want, prev?.brief, signal), base = prev && !b.fresh ? prev.svg : '';
    const chu = fold([want, b.scene, ...b.items.map(x => x.what), ...(want ? [] : Verify.strings({ ...s, notes: null, sources: null, img: null }))].join(' ')), linh = /quan doi|bo doi|chien si|si quan|quan nhan|quan phuc|duyet binh|co dang|co to quoc|quoc ky/.test(chu), si = /si quan|chi huy/.test(chu);
    const cut = that && pos === 'right' && s.img?.frame === 'mo';
    const see = await AI.canSee(), bg = pos === 'bg' ? T.titleBg : T.panel; let paint = AI.canImage() && kieu !== 'phang' && (that || (!linh && !b.labels.length && !base)), best = null, faults = [], tries = 0, svg = base;
    const list = b.items.map(x => `- ${x.id}: ${x.count} × ${x.what}${x.color ? `, màu ${x.color}` : ''}${x.where ? `, ${x.where}` : ''}`).join('\n');
    while (tries < 3 && (!tries || Date.now() - t0 < budget)) {
      tries++; say(tries > 1 ? `Vẽ lại lần ${tries}, sửa ${faults.length} chỗ chưa đạt…` : 'Đang vẽ hình…'); let blob, bad = [], code = '';
      try {
        if (paint) {
          blob = await AI.image(`${b.scene}\nBắt buộc có đúng, không thừa không thiếu:\n${list}\n${that ? this.real(T, linh, cut) + (b.style ? ` Thêm: ${b.style}.` : '') : b.style ? `Phong cách: ${b.style}.` : 'Phong cách: tranh minh hoạ biên tập hiện đại, ánh sáng tự nhiên, bố cục gọn, ít chi tiết thừa.'} ${pos === 'bg' ? 'Vật chính ở một phần ba bên phải, bên trái để trống và tối vì sẽ đặt chữ.' : 'Vật chính ở giữa khung, chừa lề.'} Không có chữ, số, logo, hình mờ. Không vẽ người có thật, Quốc huy, bản đồ.${faults.length ? `\nLần trước sai, phải sửa: ${faults.join('; ')}` : ''}`, w > h * 1.2 ? '1536x1024' : h > w * 1.2 ? '1024x1536' : '1024x1024', signal, { transparent: cut });
        } else {
          const out = await AI.ask(`Vẽ MỘT hình minh hoạ bằng SVG, đúng tuyệt đối danh mục dưới đây. Khung viewBox="0 0 ${w} ${h}", hình chữ nhật nền phủ kín #${bg}.
CẢNH: ${b.scene}
DANH MỤC:
${list}
${b.labels.length ? `CHỮ TRONG HÌNH (đúng nguyên văn, đủ dấu, font-family="Arial", cỡ từ ${Math.round(Math.min(w, h) / 22)} trở lên, không chạm mép): ${b.labels.map(x => `“${x}”`).join(', ')}` : 'KHÔNG có chữ, không có số.'}
${(b.avoid || []).filter(Boolean).length ? `TRÁNH: ${b.avoid.join('; ')}` : ''}
CÁCH VẼ:
- Trước khi viết mã, chia khung thành lưới, định toạ độ và kích thước từng vật để không đè nhau, không ra ngoài khung, đúng tỉ lệ thật với nhau.
- MỖI vật là một nhóm riêng <g data-item="id trong danh mục">…</g>; 3 cái là 3 nhóm riêng. Dùng lại bằng <use href="#…"> thì đặt <use> trong nhóm có data-item. Không gắn data-item cho thứ khác.
- Mỗi vật phải nhận ra ngay: đúng hình dáng đặc trưng, đủ bộ phận chính, 6-20 nét; ánh sáng một phía, mỗi khối có mảng sáng và mảng tối, có bóng chân; 3-4 lớp xa gần.
- ${b.style ? `Phong cách: ${b.style}.` : 'Phong cách: hình khối phẳng hiện đại, đường cong mềm.'} Màu người dùng nêu hoặc màu thật của vật thì giữ đúng; phần còn lại dùng #${T.a1}, #${T.a2}, #${T.ink}, #${T.panel} và sắc độ của chúng, không lòe loẹt.
- ${pos === 'bg' ? 'Vật chính ở một phần ba bên phải, phần trái trống và trầm vì sẽ đặt chữ.' : pos === 'spot' ? 'Hình sẽ bị cắt tròn và thu nhỏ: chỉ vật chính, to, ở giữa.' : 'Vật chính ở giữa khung, chừa lề 6%.'}
- Không dùng <image>, <script>, <style>, <foreignObject>, không tham chiếu bên ngoài, không vẽ người có thật. Dưới 16000 ký tự.${linh ? `\n${MAU.linh}\nQuân phục, quân hiệu, cờ dùng đúng màu thật. Mẫu một ${si ? 'sĩ quan' : 'chiến sĩ'} đã vẽ đúng, rộng 120 cao 330, dùng lại bằng <g transform>: ${QD.man(si ? { off: 1 } : {})}` : ''}
${svg ? `${tries > 1 ? `BẢN VẼ TRƯỚC CÒN SAI. Sửa hết các lỗi sau, giữ nguyên phần đã đúng: ${faults.map((x, i) => `${i + 1}) ${x}`).join(' ')}` : `SỬA BẢN VẼ NÀY theo yêu cầu “${want}”, giữ nguyên phần không được nhắc tới.`}\n${svg}` : ''}
Chỉ trả về mã <svg>…</svg>.`, { tier: 'deep', signal });
          const raw = String(out).match(/<svg[\s\S]*<\/svg>/i)?.[0]; if (!raw) throw new Error('AI chưa vẽ được hình, hãy thử lại');
          const el = this.clean(raw, w, h); code = new XMLSerializer().serializeToString(el); bad = this.count(el, b, w, h); blob = await this.png(el, w, h, bg);
        }
      } catch (e) {
        if (signal?.aborted || e.name === 'AbortError') throw e;
        if (paint && that) throw e; // kiểu chân thực không thay bằng tranh phẳng
        if (paint) { paint = false; tries--; faults = []; continue; } // model ảnh không dùng được: vẽ bằng SVG
        faults = [e.message]; svg = ''; if (best || tries < 2) continue; throw e;
      }
      let score = 0, seen = false;
      if (see && (bad.length < 3 || tries === 3)) { say('AI đang xem lại hình vừa vẽ…'); try { const r = await this.look(blob, b, signal); bad.push(...r.bad); score = r.score; seen = true; } catch (e) { if (signal?.aborted) throw e; } }
      if (!best || bad.length < best.faults.length || (bad.length === best.faults.length && score > best.score)) best = { blob, code, faults: bad, score, seen };
      if (!bad.length) break; faults = bad; svg = code;
    }
    if (!best) throw new Error(faults[0] || 'AI chưa vẽ được hình, hãy thử lại');
    const rep = { tries, faults: best.faults.slice(0, 6), seen: best.seen, n: b.items.length };
    // Tranh chân thực ghi rõ là do AI tạo để người xem không nhầm với ảnh chụp
    const id = await this.add(nb, new File([best.blob], 'ai.png', { type: 'image/png' }), { name: 'AI vẽ: ' + (want || b.scene || s.title).slice(0, 48), topic: 'khac', credit: that ? 'Tranh minh hoạ do AI tạo' : '' });
    Object.assign(nb.images.find(m => m.id === id), { brief: { scene: b.scene, items: b.items, labels: b.labels, style: b.style || '' }, want, check: rep, ...(best.code && best.code.length < 24000 ? { svg: best.code } : {}) });
    s.img = { kind: 'lib', id, pos, manual: true, ...(s.img?.frame ? { frame: s.img.frame } : {}) }; return rep;
  }
};

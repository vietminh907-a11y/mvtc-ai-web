/* MVTC AI – Thu phóng chi tiết.
   Khi trình chiếu: bấm vào thẻ, mốc, hình, con số để phóng to; lăn chuột hoặc chụm hai ngón để phóng tại chỗ; kéo để di chuyển; phím Z đi lần lượt từng ý.
   Slide bật "Thu phóng lần lượt": phím Sau phóng tới từng ý rồi thu về trước khi sang slide khác.
   Trong PowerPoint: mỗi ý thành một trạng thái của cùng slide, nối bằng Morph nên máy chiếu thấy ống kính lướt tới từng ý. */
const Zoom = {
  STEP: '.sl-cd>div,.sl-ms>li,.sl-pa>li,.sl-time>li,.sl-cols>div,.sl-po>aside,.sl-po>div,.sl-qa>.q,.sl-qa>.a,.sl-stat,.sl-chart,.sl-quote,.sl>ul>li',
  MORE: ',.sl-img.side,.sl-img.spot,.sl-take,.sl-band',
  PP: ['cards', 'milestones', 'parts', 'timeline', 'two-col', 'point', 'qa'],
  k: 1, x: 0, y: 0, i: -1, el: null,
  can(s) { return this.PP.includes(s.layout) || ['bullets', 'chart', 'stat'].includes(s.layout); },
  /* Bài mới: chọn tối đa hai slide nhiều chi tiết song song, không liền nhau */
  suggest(d) {
    const r = d.slides.map((s, i) => [s.layout === 'milestones' ? 3 : s.layout === 'timeline' ? 2.5 : s.layout === 'cards' && (s.cards || []).length > 3 ? 2 : 0, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]), on = [];
    for (const [, i] of r) if (on.length < 2 && !on.some(j => Math.abs(i - j) < 3)) { d.slides[i].zoom = true; on.push(i); }
    return on.map(i => i + 1).sort((a, b) => a - b);
  },

  /* ---------- Trên màn trình chiếu ---------- */
  w() { return $('#pr-stage>.slw:not(.ghost)'); },
  fresh() { Diem.i = -1; Diem.end = false; this.k = 1; this.x = this.y = 0; this.i = -1; this.el = null; },
  ms(t) { return matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : t * (SPEED[Deck.deck()?.speed] || 1); },
  set(k, x, y, t) {
    const w = this.w(); if (!w) return; const st = $('#pr-stage'), bx = w.offsetLeft, by = w.offsetTop, W = st.clientWidth, H = st.clientHeight, sw = w.offsetWidth * k, sh = w.offsetHeight * k;
    const hold = (v, b, S, s) => s <= S ? (S - s) / 2 - b : Math.min(-b, Math.max(S - s - b, v)); // không để lộ mép ngoài slide khi slide đã lớn hơn màn
    if (k <= 1.02) { k = 1; x = y = 0; } else { x = hold(x, bx, W, sw); y = hold(y, by, H, sh); }
    this.k = k; this.x = x; this.y = y;
    w.style.transformOrigin = '0 0'; w.style.transition = t ? `transform ${this.ms(t)}ms cubic-bezier(.5,0,.15,1)` : 'none'; w.style.transform = k === 1 ? 'translate(0px,0px) scale(1)' : `translate(${x}px,${y}px) scale(${k})`;
    st.classList.toggle('zoomed', k > 1); if (k === 1) this.mark(null);
  },
  mark(el) { const w = this.w(); this.el = el; if (!w) return; w.querySelectorAll('.z-on').forEach(e => e.classList.remove('z-on')); w.classList.toggle('zooming', !!el); el?.classList.add('z-on'); },
  to(el) {
    // Khung của chi tiết, tính theo toạ độ lúc chưa phóng
    const w = this.w(), o = w.getBoundingClientRect(), r = el.getBoundingClientRect(), z = o.width / w.offsetWidth || 1, st = $('#pr-stage');
    const q = { x: (r.left - o.left) / z, y: (r.top - o.top) / z, w: r.width / z, h: r.height / z }, k = Math.max(1.15, Math.min(st.clientWidth * .82 / q.w, st.clientHeight * .74 / q.h, 3.2));
    this.mark(el); this.set(k, st.clientWidth / 2 - w.offsetLeft - k * (q.x + q.w / 2), st.clientHeight / 2 - w.offsetTop - k * (q.y + q.h / 2), 900);
  },
  out() { this.set(1, 0, 0, 800); },
  steps() { const w = this.w(); if (!w) return []; const l = [...w.querySelectorAll(this.STEP)].filter(e => e.offsetWidth); return l.length ? l : [...w.querySelectorAll('.sl-img.side')]; },
  /* Đi tới ý kế tiếp hoặc lùi lại; trả về false khi không còn gì để đi */
  step(n) {
    const s = Deck.deck()?.slides[Deck.cur]; if (s?.layout === 'map') { if (Diem.end && n > 0) Diem.end = false; return Diem.step(n, s); }
    const l = this.steps(), at = this.i + n; if (!l.length) return false;
    if (at >= 0 && at < l.length) { this.i = at; this.to(l[at]); return true; }
    if (this.k > 1) { this.i = at < 0 ? -1 : l.length; this.out(); return true; }
    return false;
  },
  /* Deck.go hỏi trước khi đổi slide: true nghĩa là phím này dành cho thu phóng */
  take(n, s) {
    if (s?.layout === 'map' && this.k === 1) return Diem.step(n, s);
    if (s?.zoom) return this.step(n > 0 ? 1 : -1);
    if (this.k > 1) { this.i = -1; this.out(); return true; }
    return false;
  },
  by(f, cx, cy, t = 140) {
    const r = $('#pr-stage').getBoundingClientRect(), w = this.w(); if (!w) return; const px = (cx ?? r.left + r.width / 2) - r.left - w.offsetLeft, py = (cy ?? r.top + r.height / 2) - r.top - w.offsetTop, k = Math.max(1, Math.min(6, this.k * f));
    this.mark(null); this.set(k, px - (px - this.x) * k / this.k, py - (py - this.y) * k / this.k, t);
  },
  bind() {
    const st = $('#pr-stage'), P = new Map(); let moved = 0, gap = 0;
    st.addEventListener('wheel', e => { e.preventDefault(); this.by(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0022), e.clientX, e.clientY); }, { passive: false });
    st.addEventListener('pointerdown', e => { if (e.button) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; gap = 0; });
    st.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (P.size > 1) { const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.by(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); gap = g; moved = 99; }
      else if (this.k > 1 && moved > 6) this.set(this.k, this.x + dx, this.y + dy, 0);
    });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) st.addEventListener(n, e => { P.delete(e.pointerId); gap = 0; });
    st.addEventListener('dragstart', e => e.preventDefault());
    st.addEventListener('click', e => {
      if (moved > 6) return; const dm = e.target.closest('.sl-dm'); if (dm) { Diem.end = false; return Diem.to(Diem.i === +dm.dataset.i ? -1 : +dm.dataset.i); }
      const el = e.target.closest(this.STEP + this.MORE);
      if (!el || el === this.el) { if (this.k > 1) this.out(); return; }
      const j = this.steps().indexOf(el); if (j >= 0) this.i = j; this.to(el);
    });
  },

  /* ---------- Trong file PowerPoint ---------- */
  /* Từ XML một slide, tạo các trạng thái phóng tới từng ý. Khung của ý là hình có tên bắt đầu bằng "zt0", "zt1"… */
  W: 12192000, H: 6858000,
  states(x, no) {
    const SH = /<p:(sp|pic|cxnSp|graphicFrame)>[\s\S]*?<\/p:\1>/g, shapes = [...x.matchAll(SH)].map(m => m[0]), box = s => { const m = s.match(/<a:off x="(-?\d+)" y="(-?\d+)"\/>\s*<a:ext cx="(\d+)" cy="(\d+)"\/>/); return m && m.slice(1).map(Number); }, T = new Map();
    for (const s of shapes) { const n = s.match(/<p:cNvPr [^>]*name="zt(\d+)/), b = box(s); if (!n || !b) continue; const c = T.get(+n[1]), r = [b[0], b[1], b[0] + b[2], b[1] + b[3]]; T.set(+n[1], c ? [Math.min(c[0], r[0]), Math.min(c[1], r[1]), Math.max(c[2], r[2]), Math.max(c[3], r[3])] : r); }
    // Tên "!!" cố định để Morph ghép đúng từng hình giữa các trạng thái; hình đã có tên "!!" thì giữ
    const named = x.replace(/<p:cNvPr id="(\d+)" name="(?!!!)[^"]*"/g, (m, id) => `<p:cNvPr id="${id}" name="!!s${no}h${id}"`);
    if (T.size < 2) return null;
    return { base: named, list: [...T.entries()].sort((a, b) => a[0] - b[0]).map(([, r]) => {
      const w = r[2] - r[0], h = r[3] - r[1], k = Math.max(1.2, Math.min(this.W * .8 / w, this.H * .74 / h, 2.6)), dx = this.W / 2 - k * (r[0] + w / 2), dy = this.H / 2 - k * (r[1] + h / 2), n = v => Math.round(v * k);
      return named.replace(SH, s => {
        const b = box(s); if (!b) return s; const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, on = cx >= r[0] && cx <= r[2] && cy >= r[1] && cy <= r[3];
        let o = s.replace(/<a:off x="(-?\d+)" y="(-?\d+)"\/>(\s*)<a:ext cx="(\d+)" cy="(\d+)"\/>/, (m, X, Y, g, CX, CY) => `<a:off x="${Math.round(X * k + dx)}" y="${Math.round(Y * k + dy)}"/>${g}<a:ext cx="${n(CX)}" cy="${n(CY)}"/>`)
          .replace(/(<a:(?:rPr|endParaRPr)\b[^>]*? sz=")(\d+)/g, (m, a, v) => a + Math.min(400000, n(v))).replace(/(<a:(?:rPr|endParaRPr)\b[^>]*? spc=")(-?\d+)/g, (m, a, v) => a + n(v))
          .replace(/( (?:lIns|rIns|tIns|bIns|marL|indent)=")(-?\d+)/g, (m, a, v) => a + n(v)).replace(/(<a:spcPts val=")(\d+)/g, (m, a, v) => a + Math.min(158400, n(v))).replace(/(<a:ln w=")(\d+)/g, (m, a, v) => a + n(v)).replace(/( (?:blurRad|dist)=")(\d+)/g, (m, a, v) => a + n(v));
        // Phần ngoài ý đang xem mờ đi để mắt tập trung
        if (!on) o = o.replace(/<a:srgbClr val="([0-9A-Fa-f]{6})"\s*(?:\/>|><\/a:srgbClr>)/g, '<a:srgbClr val="$1"><a:alpha val="30000"/></a:srgbClr>').replace(/(<a:blip [^>]*?)(?:\/>|><\/a:blip>)/g, '$1><a:alphaModFix amt="30000"/></a:blip>');
        return o;
      });
    }) };
  },
  /* Thêm các trang trạng thái vào gói .pptx, ngay sau trang gốc; trang cuối cùng trở về toàn cảnh */
  async insert(zip, path, pages) {
    const last = Math.max(...Object.keys(zip.files).map(f => +(f.match(/^ppt\/slides\/slide(\d+)\.xml$/) || [])[1] || 0)), no = +path.match(/\d+/)[0], rp = n => `ppt/slides/_rels/slide${n}.xml.rels`;
    const rel = await zip.file(rp(no)).async('string'); let ct = await zip.file('[Content_Types].xml').async('string'), pr = await zip.file('ppt/_rels/presentation.xml.rels').async('string'), ps = await zip.file('ppt/presentation.xml').async('string');
    const rid = pr.match(new RegExp(`<Relationship [^>]*slides/slide${no}\\.xml"[^>]*>`))[0].match(/Id="([^"]+)"/)[1]; let sid = Math.max(...[...ps.matchAll(/<p:sldId [^>]*?\bid="(\d+)"/g)].map(m => +m[1])), rmax = Math.max(...[...pr.matchAll(/Id="rId(\d+)"/g)].map(m => +m[1])), ins = '';
    const nt = rel.match(/notesSlides\/notesSlide(\d+)\.xml/)?.[1];
    for (const [j, xml] of pages.entries()) {
      const m = last + j + 1; let r = rel;
      zip.file(`ppt/slides/slide${m}.xml`, xml); ct = ct.replace('</Types>', `<Override PartName="/ppt/slides/slide${m}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>`);
      if (nt) { // mỗi trang có bản ghi chú riêng để người giảng luôn thấy lời
        const M = 5000 + m; r = r.replace(`notesSlide${nt}.xml`, `notesSlide${M}.xml`);
        zip.file(`ppt/notesSlides/notesSlide${M}.xml`, await zip.file(`ppt/notesSlides/notesSlide${nt}.xml`).async('string')); zip.file(`ppt/notesSlides/_rels/notesSlide${M}.xml.rels`, (await zip.file(`ppt/notesSlides/_rels/notesSlide${nt}.xml.rels`).async('string')).replace(`slides/slide${no}.xml`, `slides/slide${m}.xml`));
        ct = ct.replace('</Types>', `<Override PartName="/ppt/notesSlides/notesSlide${M}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/></Types>`);
      }
      zip.file(rp(m), r); rmax++; sid++; pr = pr.replace('</Relationships>', `<Relationship Id="rId${rmax}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${m}.xml"/></Relationships>`); ins += `<p:sldId id="${sid}" r:id="rId${rmax}"/>`;
    }
    ps = ps.replace(new RegExp(`<p:sldId [^>]*r:id="${rid}"[^>]*/>`), t => t + ins);
    zip.file('[Content_Types].xml', ct); zip.file('ppt/_rels/presentation.xml.rels', pr); zip.file('ppt/presentation.xml', ps);
  }
};

/* Slide Studio: tạo deck từ nguồn, sửa bằng lời, kiểm chứng, trình chiếu, xuất PPTX. */
const THEMES = {
  /* Hai giao diện bài giảng chính trị quân đội, theo bộ mẫu của người dùng: nền xanh lá quân đội hoặc nền giấy kem,
     tiêu đề vàng kim / đỏ, dải tiêu đề, ngôi sao đỏ viền vàng (motif "army") */
  army:      { name: 'Quân đội – xanh, đỏ, vàng', bg: '0E3A22', ink: 'FFF8E6', muted: 'CFE3C6', a1: 'F5C542', a2: 'D7262E', panel: '17502F', font: 'Army', titleBg: '0A2C19', titleInk: 'F5C542', motif: 'army' },
  armylight: { name: 'Quân đội – nền giấy kem', bg: 'FFF8E7', ink: '1F2A1F', muted: '6B5E45', a1: 'C8102E', a2: '1E6B34', panel: 'F4E7C5', font: 'Army', titleBg: '1E6B34', titleInk: 'FFE08A', motif: 'army' },
  /* Theo mẫu quán triệt nghị quyết (kem, đỏ sẫm, vàng; cờ Đảng, Quốc kỳ ở dải tiêu đề) và mẫu tuyên truyền pháp luật (kem, xanh than, đỏ) */
  nghiquyet: { name: 'Nghị quyết – kem, đỏ, vàng', bg: 'FDF2D2', ink: '431412', muted: '7A4B3A', a1: 'A8151C', a2: 'C08A1E', panel: 'FFFAEC', font: 'Army', titleBg: '9E1218', titleInk: 'FFF1CC', motif: 'dang' },
  hoinghi:   { name: 'Nhà nước – kem, xanh than, đỏ', bg: 'FAF6EA', ink: '1B2B44', muted: '56627A', a1: 'B3131B', a2: '1B3A6B', panel: 'FFFFFF', font: 'Slab', titleBg: '12305C', titleInk: 'FFDB7A', motif: 'nhanuoc' },
  giaydo:   { name: 'Giấy kem trên nền đỏ – chính luận', bg: 'FFF7E8', ink: '3B1410', muted: '7A4B3A', a1: 'C3141C', a2: 'C9922E', panel: 'FFFFFF', font: 'Army', titleBg: 'B3121A', titleInk: 'FFF1CC', head: 'C3141C', motif: 'giay' },
  luado:    { name: 'Lụa đỏ – ánh kim (điện ảnh)', bg: '96101A', ink: 'FFF6E0', muted: 'F5CFB0', a1: 'F8D27A', a2: 'DDA63C', panel: '6C0A13', font: 'Kim', titleBg: '7A0C14', titleInk: 'FFE7A8', motif: 'lua' },
  /* Theo hai mẫu bài giảng triết học (khung giáo trình): tiêu đề trong thẻ màu ở góc trái, chấm mục lục các phần ở góc phải,
     trang chương có số La Mã lớn, thẻ nội dung xen kẽ sáng tối (motif "gt") */
  oliu:     { name: 'Ô liu – vàng (giáo trình)', bg: 'F3EEE1', ink: '25251B', muted: '6E6A55', a1: '3A3A28', a2: 'C9A24A', panel: 'FFFFFF', font: 'Army', titleBg: '2F2F20', titleInk: 'F0D58C', motif: 'gt' },
  dodo:     { name: 'Đỏ đô – kem (giáo trình)', bg: 'FBF4E8', ink: '2B1416', muted: '7A5A50', a1: '9C1C24', a2: 'E2B243', panel: 'FFFFFF', font: 'Army', titleBg: '8A1720', titleInk: 'FFE3A0', motif: 'gt' },
  heritage: { name: 'Điện ảnh cổ điển', bg: '0A0504', ink: 'FFF6DC', muted: 'C9B48A', a1: 'F3C779', a2: 'B8762B', panel: '1C0F0C', font: 'Heritage', titleBg: '0A0504', titleInk: 'F3C779', deco: true },
  lacquer: { name: 'Sơn mài đỏ son', bg: '230807', ink: 'FFF1DC', muted: 'E0BFA3', a1: 'F2C14E', a2: 'D4232F', panel: '3A110E', font: 'Heritage', titleBg: '5E0B0E', titleInk: 'FFE3A0', deco: true },
  parchment: { name: 'Giấy dó học thuật', bg: 'F3EBDB', ink: '2A1C10', muted: '6E5A45', a1: '9A3412', a2: '5B4325', panel: 'E7DCC4', font: 'Heritage', titleBg: '2A1C10', titleInk: 'F3EBDB' },
  swiss: { name: 'Tối giản Thụy Sĩ', bg: 'FFFFFF', ink: '111111', muted: '666666', a1: 'E63312', a2: '111111', panel: 'F2F2F2', font: 'BeVN', titleBg: 'E63312', titleInk: 'FFFFFF' },
  plate:  { name: 'Bản khoa học', bg: 'FFFFFF', ink: '10131A', muted: '5A6070', a1: 'C1121F', a2: '0B4F8A', panel: 'F2F4F7', font: 'Georgia', titleBg: '0B4F8A', titleInk: 'FFFFFF' },
  night:   { name: 'Đêm xanh', bg: '0F1217', ink: 'EEF1F6', muted: '9AA3B2', a1: 'FF5A5F', a2: '5AA9FF', panel: '1A1F28', font: 'Georgia', titleBg: '0F1217', titleInk: 'FFFFFF' },
  carmine: { name: 'Đỏ son', bg: 'FFFFFF', ink: '1A1214', muted: '6B5B5E', a1: '0B4F8A', a2: 'C1121F', panel: 'FBEFF0', font: 'Arial', titleBg: 'C1121F', titleInk: 'FFFFFF' },
  paper:   { name: 'Giấy tối giản', bg: 'FAFAF7', ink: '111111', muted: '666666', a1: '111111', a2: '2E7D5B', panel: 'EFEFEA', font: 'Arial', titleBg: 'FAFAF7', titleInk: '111111' }
};
/* Mỗi bài dùng một kiểu chuyển cảnh. "Biến hình": tiêu đề, dải màu, hình trôi từ vị trí cũ sang vị trí mới (Morph trong PowerPoint 2019 trở lên, bản cũ tự thành Mờ dần) */
const TRANS = { morph: 'Biến hình', lia: 'Máy quay lia', phu: 'Lụa phủ', cua: 'Cánh cửa mở', lat: 'Lật trang', fade: 'Mờ dần', wipe: 'Lau ngang', slide: 'Trượt', cover: 'Trượt đè lớp', split: 'Mở màn từ giữa', zoom: 'Phóng', none: 'Không' };
const FONTS = {
  Georgia: { body: "'Literata',Cambria,'Times New Roman',serif", head: "'Literata',Cambria,'Times New Roman',serif", ppt: 'Cambria', pptHead: 'Literata' },
  Arial: { body: 'Arial,Helvetica,sans-serif', head: 'Arial,Helvetica,sans-serif', ppt: 'Arial', pptHead: 'Arial' },
  Heritage: { body: "'Cormorant Garamond','Playfair Display',Cambria,'Times New Roman',serif", head: "'Playfair Display','Cormorant Garamond',Cambria,'Times New Roman',serif", ppt: 'Cambria', pptHead: 'Playfair Display' },
  BeVN: { body: "'Be Vietnam Pro',Arial,sans-serif", head: "'Be Vietnam Pro',Arial,sans-serif", ppt: 'Arial', pptHead: 'Be Vietnam Pro' },
  Slab: { body: "'Be Vietnam Pro',Arial,sans-serif", head: "'Roboto Slab',Cambria,serif", ppt: 'Arial', pptHead: 'Roboto Slab' },
  Kim: { body: "'Be Vietnam Pro',Arial,sans-serif", head: "'Montserrat','Be Vietnam Pro',Arial,sans-serif", ppt: 'Arial', pptHead: 'Montserrat' },
  // Mẫu dùng tiêu đề chữ đứng hẹp, đậm (UTM Swiss Condensed, Anton, Myriad Condensed) và thân chữ Arial / Times New Roman
  Army: { body: "'Be Vietnam Pro',Arial,sans-serif", head: "'Oswald','Arial Narrow',Arial,sans-serif", ppt: 'Arial', pptHead: 'Oswald' }
};
/* Phông có sẵn trong mọi bộ Office, đủ dấu tiếng Việt: dùng khi xuất .pptx ở chế độ an toàn */
const SAFE_HEAD = { Heritage: 'Cambria', BeVN: 'Arial', Georgia: 'Cambria', Arial: 'Arial', Army: 'Arial Narrow', Slab: 'Cambria', Kim: 'Arial' };
/* Ngôi sao vàng viền đỏ (motif quân đội), vẽ bằng SVG */
const STAR = `<svg class="mo-star" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,3 61.8,38.2 98.6,38.2 68.9,59.9 80.2,95 50,73.4 19.8,95 31.1,59.9 1.4,38.2 38.2,38.2" fill="#FFD21F" stroke="#C8141E" stroke-width="3" stroke-linejoin="round"/></svg>`;
/* Mục đã tự mang thứ tự ("Một là, …", "1. …") thì không đánh số chồng lên, chỉ đặt ngôi sao */
const SO = (t, i, arabic) => /^(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười) là(?=[\s,:])|^(\d+|[IVX]+)[.)]\s/iu.test(t || '') ? '★' : arabic ? String(i + 1) : ROMAN(i);
const ROMAN = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n + 1);
/* Vòng trang trí vàng kiểu đồng hồ cổ, vẽ bằng SVG (không cần ảnh) */
const RING = `<svg class="hx-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="var(--a2)" stroke-width="1.2"/><circle cx="100" cy="100" r="88" fill="none" stroke="var(--a1)" stroke-width="2.4" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="100" cy="100" r="78" fill="none" stroke="var(--a2)" stroke-width=".8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 6v9" stroke="var(--a1)" stroke-width="2" transform="rotate(${i * 30} 100 100)"/>`).join('')}</svg>`;
const LAYOUTS = { intro: 'Mở đầu điện ảnh', title: 'Trang bìa', milestones: 'Các mốc lịch sử', section: 'Chương', parts: 'Danh mục đánh số (I, II… / 1, 2…)', point: 'Luận điểm (Một là…)', qa: 'Hỏi – đáp', bullets: 'Gạch đầu dòng', cards: 'Thẻ nội dung', 'two-col': 'Hai cột', stat: 'Con số lớn', quote: 'Trích dẫn', timeline: 'Dòng thời gian', thap: 'Tháp bậc (từ cốt lõi tới rộng)', chart: 'Biểu đồ', map: 'Bản đồ, ảnh nhiều điểm (máy quay bay tới từng điểm)', closing: 'Kết luận' };

/* Georgia không đủ chữ tiếng Việt (ố, ề, ẫ… bị tách dấu) nên không dùng làm phông dự phòng. Nạp sẵn phông của giao diện trước khi đo và trình chiếu. */
const loadFonts = async k => { const F = FONTS[(THEMES[k] || THEMES.plate).font] || FONTS.Arial; try { await Promise.race([Promise.all([F.body, F.head].flatMap(f => [400, 600, 700].map(w => document.fonts.load(w + ' 20px ' + f, 'aăâđêôơư ếữạộẫ ỲỮ')))), sleep(5000)]); } catch {} };
const COVERS = ['intro', 'title', 'closing', 'section'];
const Deck = {
  cur: 0, hist: [], fut: [], timer: null,
  nb() { return App.nb(); },
  deck() { return this.nb().deck; },

  /* Slide thuộc phần thứ mấy: no là số thứ tự của trang chương, cur là phần đang giảng, all là số phần của bài */
  phan(s) {
    const L = this.deck?.()?.slides || [], at = L.indexOf(s); let n = 0, cur = 0;
    L.forEach((x, i) => { if (x.layout === 'section') { n++; if (i <= at) cur = n; } });
    return { at, all: n, cur, no: Math.max(1, cur) };
  },
  /* Màu từng tầng của tháp: xen kẽ màu nhấn chính và phụ, chữ trắng hoặc đen tuỳ độ sáng nền */
  tang(T, i) {
    const f = i % 2 ? T.a2 : T.a1, n = parseInt(f, 16), y = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255;
    return [f, y > 0.6 ? '1E1A12' : 'FFFFFF'];
  },
  /* ---------- Vẽ slide (HTML, co giãn theo container) ---------- */
  render(s, themeKey) {
    const T = THEMES[themeKey] || THEMES.plate, c = x => '#' + String(x).replace(/[^0-9a-f]/gi, '').slice(0, 6), F = FONTS[T.font] || FONTS.Arial;
    if (!THEMES[themeKey]) themeKey = 'plate';
    const st = `--bg:${c(T.bg)};--ink:${c(T.ink)};--mu:${c(T.muted)};--a1:${c(T.a1)};--a2:${c(T.a2)};--pn:${c(T.panel)};--tb:${c(T.titleBg)};--ti:${c(T.titleInk)};--ff:${F.body};--fh:${F.head}${T.head ? `;--hd:${c(T.head)}` : ''}`;
    let k = 0;
    const letters = t => String(t || '').normalize('NFC').split(' ').map(w => `<span class="w">${[...w].map(ch => `<span class="ch" style="--i:${k++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
    const ul = b => (b || []).length ? `<ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const h = `<h2>${esc(s.title)}</h2>`;
    let body = '';
    switch (s.layout) {
      case 'intro':
        body = `<div class="sl-op">${s.kicker ? `<p class="k">${esc(s.kicker)}</p>` : ''}<h1>${letters(s.title)}</h1>${s.subtitle ? `<p class="tg">${esc(s.subtitle)}</p>` : ''}${(s.keywords || []).length ? `<ul class="kw">${s.keywords.map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>` : ''}</div>`; break;
      case 'thap': {
        const st = (s.steps || []).slice(0, 5), n = st.length || 1;
        body = h + `<div class="sl-tp"><ol class="tp">${st.map((x, i) => { const f = Deck.tang(T, i); return `<li style="--i:${i};width:${(32 + 68 * (n === 1 ? 1 : i / (n - 1))).toFixed(1)}%;background:#${f[0]};color:#${f[1]}">${String(i + 1).padStart(2, '0')}</li>`; }).join('')}</ol><ol class="tx">${st.map((x, i) => `<li style="--i:${i}"><b>${esc(x.label)}</b><span>${esc(x.text)}</span></li>`).join('')}</ol></div>`; break;
      }
      case 'milestones':
        body = h + `<ol class="sl-ms">${(s.steps || []).map((x, i) => `<li style="--i:${i}"><b>${esc(x.label)}</b><span>${esc(x.text)}</span></li>`).join('')}</ol>`; break;
      case 'cards':
        body = h + `<div class="sl-cd">${(s.cards || []).slice(0, 6).map((x, i) => `<div style="--i:${i}"><em>${String(i + 1).padStart(2, '0')}</em><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join('')}</div>`; break;
      case 'parts':
        body = h + `<ol class="sl-pa">${(s.bullets || []).slice(0, 8).map((x, i) => `<li style="--i:${i}"><b>${SO(x, i, s.arabic)}</b><span>${esc(x)}</span></li>`).join('')}</ol>`; break;
      case 'point': {
        const grp = ['left', 'right'].map(k => s[k]).filter(g => g && ((g.bullets || []).length || g.heading));
        body = h + `<div class="sl-po"><aside>${esc(s.point || '')}</aside><div>${grp.map(g => `${g.heading ? `<h3>* ${esc(g.heading)}</h3>` : ''}${ul(g.bullets)}`).join('') || ul(s.bullets)}</div></div>`; break;
      }
      case 'qa':
        body = h + `<div class="sl-qa"><p class="q"><i>?</i>${esc(s.quiz?.q || '')}</p><p class="a"><b>Trả lời:</b> ${esc(s.quiz?.a || '')}</p></div>`; break;
      case 'title': case 'closing':
        body = `<div class="sl-cover"><h1>${esc(s.title)}</h1>${s.subtitle ? `<p>${esc(s.subtitle)}</p>` : ''}${ul(s.bullets)}</div>`; break;
      case 'section':
        if (T.motif === 'gt') { body = `<div class="gt-sec"><b class="gt-no">${ROMAN(this.phan(s).no - 1)}</b><p class="k">Phần</p><h1>${esc(s.title)}</h1>${s.subtitle ? `<p class="sb">${esc(s.subtitle)}</p>` : ''}</div>`; break; }
        if (Nen.has(T)) { body = `<div class="sl-sec band"><h1>${esc(s.title)}</h1><div class="sl-band"><!--band--><p>${esc(s.subtitle || this.deck?.()?.title || '')}</p></div></div>`; break; }
        body = `<div class="sl-sec"><span></span><h1>${esc(s.title)}</h1>${s.subtitle ? `<p>${esc(s.subtitle)}</p>` : ''}</div>`; break;
      case 'two-col':
        body = h + `<div class="sl-cols">${['left', 'right'].map(k => `<div><h3>${esc(s[k]?.heading)}</h3>${ul(s[k]?.bullets)}</div>`).join('')}</div>`; break;
      case 'map': body = Diem.html(s); break;
      case 'stat':
        body = h + `<div class="sl-stat"><div class="ba" style="font-size:${Math.min(12, (s.img && s.img.kind !== 'none' && s.img.pos !== 'spot' ? 54 : 84) / Math.max(1, (String(s.stat?.value || '') + (s.stat?.from ? s.stat.from + '—→' : '')).length * .76)).toFixed(1)}cqw">${s.stat?.from ? `<b class="cu">${esc(s.stat.from)}</b><u>→</u>` : ''}<b class="to">${esc(s.stat?.value)}</b></div><span>${esc(s.stat?.label)}</span><i>${esc(s.stat?.context)}</i></div>`; break;
      case 'quote':
        body = `<div class="sl-quote"><q>${esc(s.quote?.text)}</q><span>${esc(s.quote?.by)}</span></div>`; break;
      case 'timeline':
        body = h + `<ol class="sl-time">${(s.steps || []).map(x => `<li><b>${esc(x.label)}</b><span>${esc(x.text)}</span></li>`).join('')}</ol>`; break;
      case 'chart':
        body = h + `<div class="sl-chartwrap">${this.chartHTML(s.chart, T)}${(s.bullets || []).length ? `<div class="sl-side">${ul(s.bullets)}</div>` : ''}</div>`; break;
      default:
        body = h + ul(s.bullets);
    }
    if (s.takeaway && !COVERS.includes(s.layout) && !['quote', 'map'].includes(s.layout)) body += `<p class="sl-take">${esc(s.takeaway)}</p>`;
    const cite = !['intro', 'title', 'section'].includes(s.layout) && (s.sources || []).length ? Cite.text(s.sources) : '';
    if (cite) body += `<p class="sl-src">Nguồn: ${esc(cite)}</p>`;
    let deco = '';
    if (T.deco) {
      const big = COVERS.includes(s.layout);
      deco = `<i class="hx-glow"></i>${big ? `<i class="hx-rays"></i>${RING}` : ''}<i class="hx-em">${Array.from({ length: big ? 14 : 6 }, (_, i) => `<b style="--i:${i}"></b>`).join('')}</i>`;
    }
    if (T.motif === 'army') deco += `${STAR}<i class="mo-wave"></i>`;
    if (Nen.has(T)) deco += `<img class="mo-bg" src="${Nen.url(T, Nen.kind(s))}" alt="">${T.motif === 'dang' && !COVERS.includes(s.layout) && s.layout !== 'quote' ? `<svg class="mo-co" viewBox="0 0 264 92" aria-hidden="true">${Nen.co(132, 4, 1)}</svg>` : ''}`;
    // Hình ảnh của slide: ảnh nền (bìa, chương, kết luận) hoặc ảnh bên phải (slide nội dung), có ghi nguồn ảnh
    const ref = this.imgRef(s, T), im = ref && Img.meta(this.nb() || { images: [] }, ref, T), pos = im ? (['bg', 'spot', 'band', 'map'].includes(ref.pos) ? ref.pos : 'right') : '', drawn = ref && ref.kind !== 'lib';
    if (pos === 'band') body = body.replace('<!--band-->', `<img src="${esc(im.url)}" alt="${esc(im.name || '')}">`);
    const pic = !im || pos === 'band' || pos === 'map' ? '' : pos === 'bg' ? `<img class="sl-img bg" src="${esc(im.url)}" alt="">${drawn ? '' : '<i class="sl-ov"></i>'}${im.credit ? `<p class="sl-cr">Ảnh: ${esc(im.credit)}</p>` : ''}`
      : pos === 'spot' ? `<img class="sl-img spot" src="${esc(im.url)}" alt="${esc(im.name || '')}">`
      : `<figure class="sl-img side${drawn ? ' drawn' : ''}${Img.FR[ref.frame] ? ' fr-' + ref.frame : ''}"><img src="${esc(im.url)}" alt="${esc(im.name || '')}">${im.credit ? `<figcaption>Ảnh: ${esc(im.credit)}</figcaption>` : ''}</figure>`;
    if (T.motif === 'gt') {
      // Khung giáo trình: viền vàng ở trang bìa, chấm mục lục và số trang ở trang nội dung
      const ph = this.phan(s);
      if (COVERS.includes(s.layout)) deco += `<i class="gt-frame"></i>${s.layout === 'section' && !im ? RING : ''}`;
      else deco += `${ph.all > 1 ? `<ol class="gt-nav" aria-label="Mục lục">${Array.from({ length: ph.all }, (_, i) => `<li${i + 1 === ph.cur ? ' class="on"' : ''}>${ROMAN(i)}</li>`).join('')}</ol>` : ''}${ph.at >= 0 ? `<i class="gt-ft"><b>${String(ph.at + 1).padStart(2, '0')}</b></i>` : ''}`;
    }
    return `<div class="slw"><div class="sl sl-${esc(s.layout)} th-${esc(T.base || themeKey)}${T.head ? ' hd' : ''}${T.deco ? ' deco' : ''}${T.motif ? ' mo-' + T.motif : ''}${s.fit ? ' fit' + s.fit : ''}${pos ? ' has-img img-' + pos : ''}${drawn && pos === 'bg' ? ' art-bg' : ''}" style="${st}">${pic}${deco}${body}</div></div>`;
  },
  chartHTML(ch, T) {
    if (!ch || !ch.values?.length) return '<div class="sl-chart">Chưa có dữ liệu biểu đồ</div>';
    const v = ch.values.map(Number), mx = Math.max(...v, 1);
    const fmt = n => n.toLocaleString('vi-VN');
    if (ch.type === 'pie') {
      const tot = v.reduce((a, b) => a + b, 0) || 1, cols = ['#' + T.a2, '#' + T.a1, '#' + T.muted, '#' + T.ink, '#9bbbd8', '#e08a8f'];
      let acc = 0;
      const stops = v.map((x, i) => { const a = acc; acc += x / tot * 360; return `${cols[i % 6]} ${a}deg ${acc}deg`; }).join(',');
      return `<div class="sl-chart sl-pie"><div class="pie" style="background:conic-gradient(${stops})"></div><ul>${ch.labels.map((l, i) => `<li><i style="background:${cols[i % 6]}"></i>${esc(l)} — ${Math.round(v[i] / tot * 100)}%</li>`).join('')}</ul><p>${esc(ch.title)}</p></div>`;
    }
    if (ch.type === 'line') {
      const n = v.length, pts = v.map((x, i) => `${n > 1 ? i / (n - 1) * 100 : 50},${100 - x / mx * 90}`).join(' ');
      return `<div class="sl-chart sl-line"><svg viewBox="-4 -6 108 112" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--a2)" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg><div class="lx">${ch.labels.map((l, i) => `<span>${esc(l)}<b>${fmt(v[i])}</b></span>`).join('')}</div><p>${esc(ch.title)}</p></div>`;
    }
    return `<div class="sl-chart sl-bars">${v.map((x, i) => `<div class="bar"><b>${fmt(x)}${ch.unit ? ' ' + esc(ch.unit) : ''}</b><i style="height:${Math.max(3, x / mx * 100)}%;background:${i === v.indexOf(mx) ? 'var(--a1)' : 'var(--a2)'}"></i><span>${esc(ch.labels[i])}</span></div>`).join('')}<p>${esc(ch.title)}</p></div>`;
  },

  /* ---------- Lịch sử hoàn tác ---------- */
  snap() { this.hist.push(JSON.stringify(this.deck())); if (this.hist.length > 60) this.hist.shift(); this.fut = []; },
  undo() { if (!this.hist.length) return; this.fut.push(JSON.stringify(this.deck())); this.nb().deck = JSON.parse(this.hist.pop()); this.afterChange(); },
  redo() { if (!this.fut.length) return; this.hist.push(JSON.stringify(this.deck())); this.nb().deck = JSON.parse(this.fut.pop()); this.afterChange(); },
  afterChange() { const d = this.deck(); if (d) this.cur = Math.min(this.cur, d.slides.length - 1); App.save(); this.draw(); App.renderStudio(); },

  /* ---------- Giao diện editor ---------- */
  /* Hình vẽ làm nền chỉ hợp với trang bìa; ở slide nội dung thì đặt thành cột bên phải */
  imgRef(s, T) {
    if (s.layout === 'map') return s.img?.kind === 'lib' ? { ...s.img, pos: 'map' } : null;
    // Giao diện Nghị quyết, Nhà nước: trang mở phần đặt hình trong dải màu; bìa đã có khung, hoa sen, trống đồng nên chỉ nhận ảnh của người dùng
    if (T && Nen.has(T) && s.img && COVERS.includes(s.layout)) return s.layout === 'section' ? { ...s.img, pos: 'band' } : s.img.kind === 'lib' ? s.img : null;
    return s.img && s.img.kind !== 'lib' && s.img.pos === 'bg' && !COVERS.includes(s.layout) ? { ...s.img, pos: 'right' } : s.img;
  },
  open(i = 0) { if (!this.deck()) return; this.cur = i; $('#deckview').hidden = false; document.body.classList.add('noscroll'); this.draw(); Sao.draw(); const nb = this.nb(), d = nb.deck; Img.load(nb).then(async () => { if (d.slides.some(s => !s.img)) { await Img.dress(nb, d); App.save(); } if (!$('#deckview').hidden) this.draw(); }); },
  close() { $('#deckview').hidden = true; document.body.classList.remove('noscroll'); App.renderStudio(); },
  draw() {
    const d = this.deck(); if (!d) return this.close();
    $('#dk-title').value = d.title;
    $('#dk-theme').innerHTML = Object.entries(THEMES).map(([k, t]) => `<option value="${k}" ${k === d.theme ? 'selected' : ''}>${t.name}</option>`).join('') + (d.custom ? `<option value="custom" ${d.theme === 'custom' ? 'selected' : ''}>Màu riêng của bài</option>` : '');
    $('#dk-thumbs').innerHTML = d.slides.map((s, i) => `<button class="thumb ${i === this.cur ? 'on' : ''}" data-i="${i}" draggable="true" aria-label="Slide ${i + 1}"><span>${i + 1}</span>${this.render(s, d.theme)}</button>`).join('');
    $('#dk-trans').innerHTML = Object.entries(TRANS).map(([k, v]) => `<option value="${k}" ${k === (d.transition || 'slide') ? 'selected' : ''}>Chuyển cảnh: ${v}</option>`).join('');
    const s = d.slides[this.cur], was = this.grab($('#dk-stage'), s);
    $('#dk-stage').innerHTML = this.render(s, d.theme);
    if (this.shown !== this.cur) { this.anim($('#dk-stage'), this.cur - (this.shown ?? this.cur - 1), was); this.shown = this.cur; }
    $('#dk-cites').innerHTML = (s.sources || []).length ? 'Nguồn: ' + s.sources.map(id => `<button class="cite" data-cite="${esc(id)}">${esc(id)}</button>`).join('') + ` <span class="muted">${esc(Cite.text(s.sources))}</span>` : '<span class="muted">Slide này chưa gắn nguồn</span>';
    $('#dk-speed').value = d.speed || 'normal';
    $('#dk-font').innerHTML = [['safe', 'Phông PPTX: an toàn (Office)'], ['design', 'Phông PPTX: như thiết kế']].map(([k, v]) => `<option value="${k}" ${k === (d.pptFonts || 'safe') ? 'selected' : ''}>${v}</option>`).join('');
    const flag = (d.checks || []).filter(c => c.slide === this.cur + 1);
    $('#dk-flags').innerHTML = flag.map(f => `<div class="flag ${f.ok ? 'ok' : ''}">${f.ok ? 'Khớp nguồn' : 'Cần xem lại'}: ${esc(f.note)}${f.ok ? '' : `<button type="button" class="link" data-sao="Sửa slide ${f.slide} cho khớp tài liệu: ${esc(f.note)}">Nhờ Sao sửa</button>`}</div>`).join('');
    $('#dk-count').textContent = `${this.cur + 1}/${d.slides.length}`;
    this.form(s); Sao.bar();
  },
  form(s) {
    const f = $('#dk-form');
    const ta = (k, label, val, rows = 4) => `<label>${label}<textarea data-k="${k}" rows="${rows}">${esc(val)}</textarea></label>`;
    const inp = (k, label, val) => `<label>${label}<input data-k="${k}" value="${esc(val)}"></label>`;
    let h = `<label>Bố cục<select data-k="layout">${Object.entries(LAYOUTS).map(([k, v]) => `<option value="${k}" ${k === s.layout ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` + inp('title', 'Tiêu đề', s.title);
    if (s.layout === 'intro') h += inp('kicker', 'Dòng dẫn nhỏ phía trên', s.kicker || '') + ta('keywords', 'Từ khoá hiện lần lượt (mỗi dòng một từ khoá)', (s.keywords || []).join('\n'), 4);
    if (['intro', 'title', 'closing', 'section'].includes(s.layout)) h += inp('subtitle', s.layout === 'intro' ? 'Câu khẩu hiệu bên dưới' : 'Phụ đề', s.subtitle || '');
    if (['bullets', 'chart', 'closing', 'title', 'parts'].includes(s.layout)) h += ta('bullets', s.layout === 'parts' ? 'Các mục (mỗi dòng một mục, tự đánh số)' : 'Các ý (mỗi dòng một ý)', (s.bullets || []).join('\n'));
    if (s.layout === 'parts') h += `<label>Kiểu số<select data-k="arabic"><option value="">La Mã: I, II, III</option><option value="1" ${s.arabic ? 'selected' : ''}>Ả Rập: 1, 2, 3</option></select></label>`;
    if (s.layout === 'point') h += inp('point', 'Luận điểm (khung bên trái, vd: Một là, …)', s.point || '') + inp('left.heading', 'Nhóm 1 – tiêu đề (vd: Cơ sở xuất phát)', s.left?.heading || '') + ta('left.bullets', 'Nhóm 1 – các ý', (s.left?.bullets || []).join('\n'), 3) + inp('right.heading', 'Nhóm 2 – tiêu đề (vd: Nội dung)', s.right?.heading || '') + ta('right.bullets', 'Nhóm 2 – các ý', (s.right?.bullets || []).join('\n'), 4);
    if (s.layout === 'qa') h += ta('quiz.q', 'Câu hỏi (vd: Đồng chí hãy cho biết …?)', s.quiz?.q || '', 2) + ta('quiz.a', 'Trả lời (lấy đúng tài liệu)', s.quiz?.a || '', 3);
    if (s.layout === 'two-col') h += inp('left.heading', 'Cột trái – tiêu đề', s.left?.heading || '') + ta('left.bullets', 'Cột trái – các ý', (s.left?.bullets || []).join('\n'), 3) + inp('right.heading', 'Cột phải – tiêu đề', s.right?.heading || '') + ta('right.bullets', 'Cột phải – các ý', (s.right?.bullets || []).join('\n'), 3);
    if (s.layout === 'stat') h += inp('stat.value', 'Con số', s.stat?.value || '') + inp('stat.from', 'Con số trước đó (tuỳ chọn, hiện thành “63 → 34”)', s.stat?.from || '') + inp('stat.label', 'Ý nghĩa', s.stat?.label || '') + inp('stat.context', 'Bối cảnh', s.stat?.context || '');
    if (s.layout === 'quote') h += ta('quote.text', 'Trích dẫn', s.quote?.text || '', 3) + inp('quote.by', 'Người nói', s.quote?.by || '');
    if (s.layout === 'cards') h += ta('cards', 'Các thẻ (mỗi dòng: tiêu đề | nội dung)', (s.cards || []).map(x => `${x.title} | ${x.text}`).join('\n'), 5);
    if (s.layout === 'map') h += ta('steps', 'Các điểm (mỗi dòng: tên | nội dung)', (s.steps || []).map(x => `${x.label} | ${x.text}`).join('\n'), 6) + `<p class="muted">Tải ảnh lên ở ô bên dưới, rồi bấm lên ảnh trong slide để đặt lần lượt từng điểm. Bản đồ Việt Nam phải có đủ quần đảo Hoàng Sa và quần đảo Trường Sa.</p>`;
    if (this.cur === 0 && ['intro', 'title'].includes(s.layout)) { const o = this.deck().opening; h += `<label>Mở đầu bài<select data-k="opening">${[['', 'Vào thẳng trang bìa'], ['sao', 'Ngôi sao vàng ghép từ mảnh'], ['cua', 'Cánh cửa mở ra (cuối bài khép lại)'], ['trong', 'Trống đồng xoay, nền tách đôi (cuối bài khép lại)']].map(([k, t]) => `<option value="${k}" ${(o === true ? 'sao' : o || '') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`; }
    if (['timeline', 'milestones', 'thap'].includes(s.layout)) h += ta('steps', 'Các mốc (mỗi dòng: mốc | nội dung)', (s.steps || []).map(x => `${x.label} | ${x.text}`).join('\n'), 5);
    if (s.layout === 'chart') h += `<label>Loại biểu đồ<select data-k="chart.type">${[['bar', 'Cột'], ['line', 'Đường'], ['pie', 'Tròn']].map(([k, v]) => `<option value="${k}" ${k === s.chart?.type ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` + inp('chart.title', 'Tên biểu đồ', s.chart?.title || '') + ta('chart.data', 'Dữ liệu (mỗi dòng: nhãn | số)', (s.chart?.labels || []).map((l, i) => `${l} | ${s.chart.values[i]}`).join('\n'), 4) + inp('chart.unit', 'Đơn vị', s.chart?.unit || '');
    if (!COVERS.includes(s.layout) && s.layout !== 'quote') h += inp('takeaway', 'Thông điệp chốt (dòng cuối slide)', s.takeaway || '');
    // Hình ảnh: biểu tượng vẽ sẵn hoặc ảnh trong kho của sổ tay
    const nbi = this.nb(), syms = Img.symbols(), ref = s.img ? s.img.kind + ':' + s.img.id : '', mi = s.img?.kind === 'lib' && (nbi.images || []).find(m => m.id === s.img.id);
    if (Zoom.can(s)) h += `<label class="ck"><input type="checkbox" data-k="zoom" ${s.zoom ? 'checked' : ''}> Thu phóng lần lượt từng ý khi trình chiếu</label>`;
    h += `<label>Chuyển cảnh riêng của slide này<select data-k="trans"><option value="">Theo cả bài</option>${Object.entries(TRANS).map(([k, v]) => `<option value="${k}" ${k === s.trans ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    h += `<label>Hình ảnh<select data-k="imgref"><option value="">Không dùng</option><optgroup label="Hình minh hoạ">${Object.entries(Art.SCENES).map(([k, v]) => `<option value="art:${k}" ${ref === 'art:' + k ? 'selected' : ''}>${v.name}</option>`).join('')}</optgroup><optgroup label="Biểu tượng vẽ sẵn">${Object.entries(syms).map(([k, v]) => `<option value="sym:${k}" ${ref === 'sym:' + k ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</optgroup>${(nbi.images || []).length ? `<optgroup label="Kho ảnh của sổ tay">${nbi.images.map(m => `<option value="lib:${m.id}" ${ref === 'lib:' + m.id ? 'selected' : ''}>${esc(m.name)} · ${esc(Img.TOPICS[m.topic]?.name || '')}</option>`).join('')}</optgroup>` : ''}</select></label>`;
    if (s.img && s.img.kind !== 'none' && s.layout !== 'map') h += `<label>Vị trí hình<select data-k="imgpos"><option value="right" ${s.img.pos === 'right' ? 'selected' : ''}>Bên phải slide</option><option value="spot" ${s.img.pos === 'spot' ? 'selected' : ''}>Hình nhỏ cạnh tiêu đề</option><option value="bg" ${s.img.pos === 'bg' ? 'selected' : ''}>Ảnh nền mờ</option></select></label>`;
    if (s.img && s.img.kind !== 'none' && s.layout !== 'map' && (s.img.pos || 'right') === 'right') h += `<label>Khung ảnh<select data-k="imgframe"><option value="">Theo giao diện</option>${Object.entries(Img.FRAMES).map(([k, v]) => `<option value="${k}" ${s.img.frame === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    h += `<label>Tả hình muốn AI vẽ<textarea id="dk-want" rows="3" placeholder="vd: ba chiếc thuyền gỗ buồm nâu trên sông lúc bình minh, núi xanh phía xa">${esc(mi?.want || '')}</textarea></label>${mi?.check ? `<p class="${mi.check.faults.length ? 'warn' : 'muted'}">Hình AI vẽ: ${esc(Img.verdict(mi.check))}.${mi.check.faults.length ? ' ' + esc(mi.check.faults.join('; ')) : ''}</p>` : ''}<label>Kiểu vẽ<select id="dk-kieu"><option value="">Tự chọn</option><option value="that">Tranh chân thực, như ảnh chụp (cần khoá ChatGPT)</option><option value="phang">Tranh phẳng</option></select></label><div class="row"><button type="button" class="btn sm" data-slidereal>Tìm ảnh thật</button><button type="button" class="btn sm" data-slideimg="draw">AI vẽ hình</button><label class="btn sm">Tải ảnh lên<input type="file" id="dk-upimg" accept="image/png,image/jpeg,image/webp" hidden></label></div>`;
    h += ta('notes', 'Ghi chú người nói', s.notes || '', 3) + inp('sources', 'Nguồn trích dẫn (vd: S1-2, S3-1)', (s.sources || []).join(', '));
    f.innerHTML = h;
  },
  setField(k, v) {
    const s = this.deck().slides[this.cur];
    const lines = x => x.split('\n').map(y => y.trim()).filter(Boolean);
    if (k === 'bullets') s.bullets = lines(v);
    else if (k === 'keywords') s.keywords = lines(v);
    else if (k === 'cards') s.cards = lines(v).map(l => { const [a, ...b] = l.split('|'); return { title: a.trim(), text: b.join('|').trim() }; });
    else if (k === 'steps') { const was = s.steps || []; s.steps = lines(v).map((l, i) => { const [a, ...b] = l.split('|'), label = a.trim(), o = was.find(x => x.label === label) || was[i]; return { label, text: b.join('|').trim(), ...(s.layout === 'map' && Diem.on(o) ? { x: o.x, y: o.y } : {}) }; }); }
    else if (k === 'opening') { if (v === 'cua' || v === 'trong') this.deck().opening = v; else if (v) this.deck().opening = true; else delete this.deck().opening; }
    else if (k === 'sources') s.sources = v.split(/[,;\s]+/).filter(Boolean);
    else if (k === 'arabic') s.arabic = !!v;
    else if (k === 'zoom') { if (v) s.zoom = true; else delete s.zoom; }
    else if (k === 'trans') { if (v) s.trans = v; else delete s.trans; }
    else if (k === 'imgref') { if (!v) s.img = { kind: 'none', manual: true }; else { const [kind, id] = v.split(':'); s.img = { kind, id, pos: s.img?.pos || (COVERS.includes(s.layout) ? 'bg' : 'right'), manual: true, ...(s.img?.frame ? { frame: s.img.frame } : {}) }; } }
    else if (k === 'imgpos') { if (s.img) { s.img.pos = v; s.img.manual = true; } }
    else if (k === 'imgframe') { if (s.img) { if (Img.FR[v]) s.img.frame = v; else delete s.img.frame; s.img.manual = true; } }
    else if (k === 'chart.data') { s.chart ||= { type: 'bar' }; const r = lines(v).map(l => l.split('|')); s.chart.labels = r.map(x => x[0].trim()); s.chart.values = r.map(x => parseFloat(String(x[1] || '0').replace(/\./g, '').replace(',', '.')) || 0); }
    else if (k.includes('.')) { const [a, b] = k.split('.'); s[a] ||= {}; s[a][b] = b === 'bullets' ? lines(v) : v; }
    else s[k] = v;
    if (k === 'layout') this.ensureLayout(s);
  },
  ensureLayout(s) {
    if (s.layout === 'two-col') { s.left ||= { heading: 'Ý chính', bullets: (s.bullets || []).slice(0, 3) }; s.right ||= { heading: 'Bổ sung', bullets: (s.bullets || []).slice(3) }; }
    if (s.layout === 'stat') s.stat ||= { value: '0', label: 'Ý nghĩa của con số', context: '' };
    if (s.layout === 'quote') s.quote ||= { text: (s.bullets || [])[0] || 'Trích dẫn', by: '' };
    if (s.layout === 'intro') { s.keywords ||= (s.bullets || []).slice(0, 5); s.kicker ||= ''; }
    if (s.layout === 'cards') s.cards ||= (s.bullets || ['Ý 1', 'Ý 2', 'Ý 3']).map(b => { const [a, ...r] = b.split(/[:–-]\s/); return { title: r.length ? a : b.split(' ').slice(0, 4).join(' '), text: r.length ? r.join(' ') : b }; });
    if (s.layout === 'thap') s.steps ||= (s.bullets || ['Cốt lõi', 'Nội dung', 'Biểu hiện']).slice(0, 5).map(b => ({ label: b, text: '' }));
    if (s.layout === 'milestones') s.steps ||= (s.bullets || ['Mốc 1', 'Mốc 2']).map((b, i) => ({ label: String(i + 1), text: b }));
    if (s.layout === 'timeline') s.steps ||= (s.bullets || ['Bước 1', 'Bước 2']).map((b, i) => ({ label: 'Mốc ' + (i + 1), text: b }));
    if (s.layout === 'map') s.steps ||= (s.bullets || []).map(b => { const [a, ...r] = b.split(/[:–-]\s/); return { label: r.length ? a : b.split(' ').slice(0, 4).join(' '), text: r.length ? r.join(' ') : b }; });
    if (s.layout === 'chart') s.chart ||= { type: 'bar', title: 'Biểu đồ', labels: ['A', 'B', 'C'], values: [3, 5, 2], unit: '' };
    if (s.layout === 'parts') s.bullets ||= [];
    if (s.layout === 'point') { s.point ||= ''; if (!s.left && !s.right) s.right = { heading: 'Nội dung', bullets: s.bullets || [] }; }
    if (s.layout === 'qa') s.quiz ||= { q: '', a: '' };
  },
  move(from, to) {
    const sl = this.deck().slides; if (to < 0 || to >= sl.length || from === to) return;
    this.snap(); const [x] = sl.splice(from, 1); sl.splice(to, 0, x); this.cur = to; this.afterChange();
  },
  addSlide() { this.snap(); this.deck().slides.splice(this.cur + 1, 0, { layout: 'bullets', title: 'Slide mới', bullets: ['Ý thứ nhất', 'Ý thứ hai'], notes: '', sources: [], img: { kind: 'art', id: 'idea', pos: 'right' } }); this.cur++; this.afterChange(); },
  dupSlide() { this.snap(); this.deck().slides.splice(this.cur + 1, 0, clone(this.deck().slides[this.cur])); this.cur++; this.afterChange(); },
  delSlide() { const sl = this.deck().slides; if (sl.length < 2) return toast('Deck cần ít nhất một slide.'); this.snap(); sl.splice(this.cur, 1); this.afterChange(); },

  /* ---------- AI tạo deck ---------- */
  schema: `{"title":"...","slides":[{"layout":"intro|title|section|parts|point|qa|bullets|cards|two-col|stat|quote|timeline|milestones|thap|chart|closing (thap: tháp bậc, steps 3-5 tầng từ cốt lõi ở đỉnh tới rộng nhất ở đáy, label 1-4 từ)","point":"(point) tên luận điểm, vd: Một là, …","quiz":{"q":"(qa) câu hỏi gợi mở, vd: Đồng chí hãy cho biết …?","a":"(qa) câu trả lời lấy nguyên văn tài liệu"},"arabic":"(parts) true nếu đánh số 1, 2, 3; mặc định La Mã","cards":[{"title":"(cards) 2-5 từ","text":"≤ 18 từ"}],"title":"tiêu đề ngắn, rõ ý","agenda":"true chỉ cho slide mục lục","kicker":"(intro) dòng dẫn nhỏ","keywords":["(intro) 3-5 từ khoá"],"subtitle":"(intro/title/section/closing)","bullets":["tối đa 4 ý, mỗi ý một mệnh đề cụ thể ≤ 16 từ"],"takeaway":"câu chốt 'vậy thì sao' ≤ 18 từ (slide nội dung)","left":{"heading":"(two-col: cột trái; point: nhóm 1, vd Cơ sở xuất phát)","bullets":[]},"right":{"heading":"(two-col: cột phải; point: nhóm 2, vd Nội dung)","bullets":[]},"stat":{"value":"con số","from":"con số trước đó, chỉ ghi khi tài liệu nêu cả hai số cùng loại để so sánh, không có thì bỏ","label":"ý nghĩa","context":"so sánh"},"quote":{"text":"","by":""},"steps":[{"label":"mốc (milestones: năm)","text":"việc/sự kiện"}],"chart":{"type":"bar|line|pie","title":"","labels":[],"values":[số],"unit":""},"notes":"lời người nói 2-4 câu","sources":["S1-2"]}]}`,
  rules: `Quy tắc: chỉ dùng thông tin có trong nguồn, KHÔNG bịa câu chữ, KHÔNG thêm số liệu, tên riêng, lời trích hay nhận định mà tài liệu không có; diễn đạt sát câu chữ tài liệu; lời trích ("quote") phải đúng nguyên văn; mỗi slide nội dung ghi "sources" là mã đoạn [Sx-y] thật sự chứa thông tin đó; viết tiếng Việt có dấu đầy đủ, chuẩn Unicode; biểu đồ chỉ dùng số liệu thật trong nguồn; xen kẽ bố cục, có ít nhất một slide "chart" hoặc "stat" nếu nguồn có số liệu; slide đầu là "title", slide cuối là "closing"; chỉ điền trường cần cho bố cục đó.`,
  async generate(opt) {
    const nb = this.nb();
    if (!nb.sources.some(s => s.on)) return toast('Hãy bật ít nhất một nguồn.', 'err');
    await App.needAI();
    App.busy(true, 'Đang dựng bài trình chiếu…');
    opt.genre ||= Style.detect(nb);
    const G = GENRES[opt.genre] || GENRES.business;
    opt.plan = MAU.pick(nb, opt); const P = MAU.PLANS[opt.plan];
    if (!opt.theme || opt.theme === 'auto') opt.theme = P?.theme || G.theme;
    const audit = [], log = (step, ok = true) => audit.push({ step, ok });
    try {
      let deck;
      try { deck = await this.craft(nb, opt, log); }
      catch (e) {
        if (e.message !== 'offline') toast(e.message + ' — dùng bộ dựng ngoại tuyến.', 'err');
        deck = this.offline(nb, opt); log('Dựng ngoại tuyến: câu chữ trích nguyên văn từ tài liệu');
      }
      deck = this.clean(deck, opt.theme); deck.genre = opt.genre; deck.plan = opt.plan;
      if (P) log(`Dạng bài: ${P.name}`);
      const fm = MAU.format(deck, true); if (fm.fixed) log(`Kiểm tra định dạng: sửa ${fm.fixed} chỗ về khoảng trắng, dấu câu, kiểu ngày`);
      if (deck.caps) log(`Chuẩn hoá viết hoa theo Nghị định 30/2020/NĐ-CP: ${deck.caps} chỗ`);
      if (opt.chinhluan) log('Áp văn phong chính luận (cách trình bày bài chính luận báo Đảng, báo Quân đội)');
      // Người thực hiện, đơn vị: do người dùng nhập ở hộp thoại, không lấy từ tài liệu, chỉ ghi lên slide bìa
      const cover = deck.slides[0];
      if (cover && (opt.unit || opt.presenter)) {
        if (cover.layout !== 'intro' && cover.layout !== 'title') { deck.slides.unshift({ layout: 'intro', title: deck.title, keywords: [], notes: '', sources: [] }); }
        const c0 = deck.slides[0];
        if (opt.unit) c0.kicker = [c0.kicker, opt.unit].filter(Boolean).join(' · ');
        if (opt.presenter) c0.subtitle = 'Người thực hiện: ' + opt.presenter;
        if (c0.layout === 'title' && opt.unit) c0.subtitle = [opt.unit, c0.subtitle].filter(Boolean).join(' · ');
        deck.meta = { unit: opt.unit || '', presenter: opt.presenter || '' };
      }
      App.busyMsg('Đang chọn hình cho từng slide…');
      // Thiết kế theo lời người dùng: màu, phông, nhịp, chuyển cảnh, thu phóng; hình họ tả thì vẽ riêng
      this.making = deck; let yd = null;
      if (opt.look?.trim()) { App.busyMsg('Đang phối màu, phông, chuyển cảnh theo ý bạn…'); try { yd = await YDo.apply(opt.look, deck); log(yd.did.length ? 'Thiết kế theo ý bạn: ' + yd.did.join(', ') : 'Chưa hiểu mong muốn thiết kế, dùng giao diện theo nội dung', !!yd.did.length); } catch (e) { log('Chưa áp được mong muốn thiết kế: ' + e.message, false); } }
      deck.genre = opt.genre; await Img.load(nb);
      for (const x of yd?.draw || []) try { const r = await Img.draw(nb, deck.slides[x.slide - 1], THEMES[deck.theme], { want: x.want, budget: 120000 }); log(`Vẽ hình slide ${x.slide}: ${Img.verdict(r)}`, !r.faults.length); } catch (e) { log(`Hình slide ${x.slide} chưa vẽ được: ${e.message}`, false); }
      await Img.dress(nb, deck);
      log(`Hình ảnh: ${deck.slides.filter(s => s.img && s.img.kind !== 'none').length}/${deck.slides.length} slide có hình (${deck.slides.filter(s => s.img?.kind === 'lib').length} ảnh từ tài liệu và kho của bạn)`);
      App.busyMsg('Agent kiểm định · đối chiếu từng slide với tài liệu, trích dẫn, phông chữ, chữ tràn…');
      await Verify.run(deck, nb, s => log('Kiểm định cuối · ' + s, !/lỗi cần/.test(s)), this.schema);
      deck.genre = opt.genre; deck.audit = audit; deck.pptFonts = 'safe';
      const phim = (THEMES[deck.theme] || {}).motif === 'lua'; deck.transition = yd?.transition || (phim ? 'lia' : (THEMES[deck.theme] || {}).motif === 'giay' ? 'phu' : P ? 'morph' : G.trans);
      if (yd?.opening === 'cua' || yd?.opening === 'trong') { deck.opening = yd.opening; log((yd.opening === 'cua' ? 'Cánh cửa mở ra đầu bài' : 'Trống đồng xoay, nền tách đôi đầu bài') + ', khép lại cuối bài (đổi được ở mục Sửa tay của slide 1)'); }
      else if (yd?.opening || phim) { deck.opening = true; log('Mở màn ngôi sao vàng trước trang bìa (tắt được ở mục Sửa tay của slide 1)'); }
      if (!yd?.zoom) { const z = Zoom.suggest(deck); if (z.length) log(`Thu phóng từng ý ở slide ${z.join(', ')} khi trình chiếu (tắt được ở mục Sửa tay)`); }
      const min = `${opt.req || ''} ${opt.focus || ''}`.match(/(\d{1,3})\s*phút/); if (min) deck.minutes = +min[1];
      const lg = Logic.check(deck, nb), lb = lg.filter(x => !x.ok); log(`Logic bài giảng: ${lg.length - lb.length}/${lg.length} mục đạt${lb.length ? ` (${lb.map(x => x.k.toLowerCase()).join(', ')} nên xem lại)` : ''}`, !lb.length);
      const fl = MAU.format(deck).notes; if (fl.length) log(`Định dạng: còn ${fl.length} chỗ nên xem (${fl.slice(0, 4).map(x => (x.slide ? `slide ${x.slide}: ` : '') + x.text).join('; ')})`);
      if (nb.deck) this.snap();
      Sao.reset(); nb.sao = [{ role: 'ai', text: `Tôi đã dựng xong **${deck.slides.length} slide**. Bạn xem qua rồi nói chỗ cần đổi, hoặc bấm thẳng vào chữ, hình trên slide.`, steps: [], next: ['Làm bài này sinh động hơn', 'Cho tôi 3 phương án cho slide bìa', 'Viết lời giảng cho mọi slide'] }];
      nb.deck = deck; App.save(); App.renderStudio(); this.open(0);
      const bad = deck.checks.filter(c => !c.ok).length;
      toast(bad ? `Đã tạo ${deck.slides.length} slide · còn ${bad} slide cần bạn xem lại (đánh dấu đỏ).` : `Đã tạo ${deck.slides.length} slide · mọi slide khớp tài liệu và có trích dẫn.`, bad ? 'err' : '');
    } finally { this.making = null; App.busy(false); }
  },
  /* Khảo sát tài liệu ngay trên máy: số trang, số chữ, các đề mục theo thứ tự xuất hiện */
  survey(nb) {
    const on = nb.sources.filter(s => s.on);
    const docs = on.map(s => {
      const t = s.text || '', words = (t.match(/\S+/g) || []).length;
      const marks = (t.match(/^\[(?:Trang|Slide) \d+\]/gm) || []).length;
      const heads = t.split('\n').map(l => l.trim()).filter(l => l.length > 3 && l.length < 90 && !/[.,;:]$/.test(l) &&
        (/^(chương|phần|bài|mục|chuyên đề|tiết|chapter|part|section)\b/i.test(l) || /^([IVXLC]+|\d+(\.\d+)*|[A-ZĐ])[.)]\s+\S/.test(l) || (l === l.toUpperCase() && /[A-ZÀ-Ỹ]{3}/.test(l))));
      return { tag: s.tag, name: s.name, words, pages: marks || Math.max(1, Math.round(words / 350)), heads: [...new Set(heads)].slice(0, 40) };
    });
    const words = docs.reduce((a, d) => a + d.words, 0), pages = docs.reduce((a, d) => a + d.pages, 0);
    return { docs, words, pages, auto: Math.min(20, Math.max(8, Math.round(7 + words / 1100))) };
  },
  /* Năm bước: khảo sát → đọc hết từng phần → nắm mục đích, dàn ý → viết → biên tập */
  async craft(nb, opt, log = () => {}) {
    if (AI.mode === 'offline') throw new Error('offline');
    const sv = this.survey(nb), count = opt.count || sv.auto, G = GENRES[opt.genre] || GENRES.business, P = MAU.PLANS[opt.plan];
    const goal = `Thể loại văn bản: ${G.name}; mục đích: ${opt.purpose || 'thuyết trình'}; khán giả: "${opt.audience}"; giọng: ${opt.tone}; ngôn ngữ: ${opt.lang}${opt.focus ? `; trọng tâm: "${opt.focus}"` : ''}${opt.req ? `; yêu cầu riêng: "${opt.req}"` : ''}.${opt.chinhluan ? '\n' + VANPHONG.rules : ''}${P ? `\nDẠNG BÀI: ${P.name}. Trình tự mẫu (bỏ mục tài liệu không có): ${P.outline}.\n${MAU.write}${opt.chinhluan ? '\n' + MAU.dang : ''}` : ''}`, struct = P?.struct || G.struct;
    App.busyMsg(`Bước 1/5 · Khảo sát tài liệu: ${sv.pages} trang, ${sv.words.toLocaleString('vi')} chữ, ${sv.docs.length} nguồn…`);
    log(`Bước 1 · Khảo sát: ${sv.pages} trang, ${sv.words} chữ, ${sv.docs.reduce((a, d) => a + d.heads.length, 0)} đề mục; thể loại ${G.name}; ${count} slide`);
    // Đọc toàn bộ tài liệu theo từng phần, không cắt bớt
    const all = nb.sources.filter(s => s.on).flatMap(s => s.chunks.map(c => ({ ...c, src: s.tag })));
    const total = all.reduce((a, c) => a + c.text.length, 0);
    const size = Math.max(14000, Math.ceil(total / 8)), parts = [];
    let cur = [], len = 0;
    for (const c of all) { if (len + c.text.length > size && cur.length) { parts.push(cur); cur = []; len = 0; } cur.push(c); len += c.text.length; }
    if (cur.length) parts.push(cur);
    // Có nhiều AI thì chia nhau đọc cùng lúc, ghép lại theo đúng thứ tự tài liệu
    const got = [], W = Math.min(parts.length, AI.team().length || 1); let at = 0;
    if (AI.team().length > 1) log(`Đội AI: ${AI.names()}. Chia nhau đọc, cùng lên dàn ý, trưởng nhóm viết, AI khác biên tập`);
    const read = async seat => { while (at < parts.length) {
      const i = at++, p = parts[i];
      App.busyMsg(`Bước 2/5 · ${W > 1 ? W + ' AI cùng đọc' : 'Soát xét'} toàn bộ tài liệu, phần ${i + 1}/${parts.length}…`);
      got[i] = await AI.json(`Bạn đang đọc PHẦN ${i + 1}/${parts.length} của tài liệu (đọc theo đúng thứ tự). ${goal}
Ghi chép đầy đủ, trung thành, theo đúng trình tự xuất hiện trong tài liệu: đề mục, khái niệm và định nghĩa, luận điểm, dẫn chứng, mốc thời gian, con số, câu trích nổi bật. Không bỏ sót ý chính, không thêm điều tài liệu không nói. Mỗi ý kèm mã đoạn [Sx-y].
Trả về JSON: {"sections":[{"heading":"đề mục (giữ nguyên cách đánh số của tài liệu nếu có)","points":[{"kind":"khái niệm|luận điểm|dẫn chứng|đặc điểm|ý nghĩa|nguyên nhân|kết quả|bài học","text":"≤ 30 từ","sources":["S1-2"]}],"dates":[{"when":"","what":"","source":""}],"numbers":[{"value":"","meaning":"","source":""}],"quotes":[{"text":"","by":"","source":""}]}]}

PHẦN ${i + 1}:
${p.map(c => `[${c.id}] ${c.text}`).join('\n\n')}`, { tier: 'default', seat });
    } };
    await Promise.all(Array.from({ length: W }, (_, w) => read(w)));
    const notes = got.flatMap(r => r.sections || []);
    const nf = Verify.notes(notes, nb);
    log(`Bước 2 · Đọc ${parts.length} phần · agent giữ ${nf.kept} ý có căn cứ, loại ${nf.dropped} ý không khớp đoạn nguồn`, true);
    App.busyMsg('Bước 3/5 · Phân tích chuyên sâu: luận điểm, căn cứ, quan hệ giữa các ý…');
    let pt = null;
    try { pt = await Logic.analyze(nb, goal, JSON.stringify(notes)); log(`Bước 3 · Phân tích sâu: ${pt.arguments.length} luận điểm có căn cứ${pt.dropped ? `, loại ${pt.dropped} luận điểm không khớp tài liệu` : ''}${pt.gaps.length ? `; tài liệu còn thiếu ${pt.gaps.length} điều` : ''}`); }
    catch (e) { if (e.message === 'offline') throw e; log('Bước 3 · Chưa phân tích sâu được: ' + e.message, false); }
    const PT = Logic.brief(pt);
    App.busyMsg('Bước 3/5 · Nắm mục đích, yêu cầu và dựng dàn ý theo trình tự…');
    const small = count <= 6 ? `\nBộ slide ngắn (${count} slide): bỏ slide mục lục và slide "section", mỗi slide gộp trọn một phần lớn, vẫn đủ mở đầu – nội dung – kết; mỗi slide phải đầy đặn, chỉn chu.` : '';
    let outline = await AI.json(`Bạn là giảng viên kiêm đạo diễn trình chiếu. ${goal}
Cách dựng cho thể loại ${G.name}: ${G.style}.${small}
Tài liệu: ${sv.pages} trang, ${sv.words} chữ. Đề mục gốc theo thứ tự: ${JSON.stringify(sv.docs.map(d => ({ nguon: d.tag, ten: d.name, de_muc: d.heads })))}
Dựa trên ghi chép ĐẦY ĐỦ của toàn bộ tài liệu, hãy:
1. Xác định mục đích, thông điệp xuyên suốt và những yêu cầu bài trình bày phải đáp ứng.
2. Lên dàn ý đúng ${count} slide, đi đúng trình tự logic của tài liệu (không đảo chương mục), từ khái quát đến cụ thể: khái niệm → nội dung/đặc điểm → dẫn chứng → ý nghĩa/bài học.
${struct ? `Cấu trúc bắt buộc cho dạng bài này: ${struct}. Không lặp một bố cục quá 2 lần liền.` : `Cấu trúc như bộ slide mẫu: slide 1 "intro" (mở đầu điện ảnh: kicker là bối cảnh ngắn, title là TÊN BÀI viết hoa ngắn gọn, subtitle là câu khẩu hiệu, keywords là 3-5 từ khoá cốt lõi hiện lần lượt); slide 2 "bullets" giới thiệu các phần sẽ trình bày (đặt "agenda": true, các ý là tên các phần theo đúng đề mục tài liệu); mỗi phần lớn mở bằng một slide "section"; nội dung có mốc thời gian → "milestones" (năm + sự kiện); so sánh → "two-col"; 3-6 ý song song (đặc điểm, giá trị, công trình) → "cards"; con số nổi bật → "stat"; dãy số → "chart"; lời trích tiêu biểu → "quote"; quy trình → "timeline"; slide cuối "closing" tổng kết và câu hỏi thảo luận. Không lặp một bố cục quá 2 lần liền.`}
3. Mỗi slide có "role" (đặt vấn đề, luận điểm, căn cứ, lý giải, liên hệ, chốt) và "link" là lý do slide sau nối tiếp slide này. Bỏ một slide đi mà mạch bài không đứt thì slide đó chưa đáng có. Kết luận không đưa điều mới.${PT}
Trả về JSON: {"title":"","purpose":"","message":"thông điệp xuyên suốt","requirements":[""],"slides":[{"layout":"","title":"","purpose":"slide này truyền đạt điều gì","role":"","link":"","from":["đề mục/ý trong ghi chép"]}]}

GHI CHÉP TOÀN BỘ TÀI LIỆU: ${JSON.stringify(notes)}`, { tier: 'deep', council: true, onStep: t => log('Dàn ý · ' + t) });
    let oc = Verify.outline(outline, notes);
    if (oc.missing.length || oc.disorder) {
      App.busyMsg('Agent kiểm định · dàn ý thiếu phần hoặc sai trình tự, đang sửa…');
      try {
        const fixed = await AI.json(`Dàn ý dưới đây chưa khớp tài liệu: ${oc.missing.length ? `thiếu các phần ${JSON.stringify(oc.missing)}` : ''}${oc.disorder ? `; ${oc.disorder} phần bị đảo thứ tự so với tài liệu` : ''}. Thứ tự đúng các phần của tài liệu: ${JSON.stringify(notes.map(n => n.heading))}.
Sửa lại để mọi phần đều có mặt (ghi vào "from" của slide tương ứng) và đúng thứ tự tài liệu, giữ đúng ${count} slide, cùng định dạng JSON.
DÀN Ý: ${JSON.stringify(outline)}`, { tier: 'deep' });
        if (fixed?.slides?.length) { outline = { ...outline, ...fixed }; oc = Verify.outline(outline, notes); }
      } catch (e) { if (e.message === 'offline') throw e; }
    }
    log(`Bước 3 · Dàn ý ${outline.slides?.length || 0} slide · phủ ${oc.heads - oc.missing.length}/${oc.heads} phần của tài liệu${oc.disorder ? `, ${oc.disorder} chỗ lệch thứ tự` : ', đúng trình tự'}`, !oc.missing.length && !oc.disorder);
    App.busyMsg('Bước 4/5 · Viết từng slide, sắp câu chữ khoa học…');
    // Đoạn gốc mà ghi chép đã dẫn, để viết đúng câu chữ tài liệu thay vì diễn giải tự do
    const used = new Set(notes.flatMap(n => [...(n.points || []).flatMap(p => p.sources || []), ...['dates', 'numbers', 'quotes'].flatMap(k => (n[k] || []).map(x => x.source))]));
    let orig = '';
    for (const c of all) if (used.has(c.id) && orig.length < 60000) orig += `\n[${c.id}] ${c.text}`;
    let deck = await AI.json(`Viết chi tiết bộ slide theo dàn ý. ${goal}
Mỗi ý trên slide phải lấy từ ĐOẠN NGUỒN GỐC bên dưới, diễn đạt sát nguyên văn (được rút gọn, không được thêm ý), ghi đúng mã đoạn vào "sources".
Giữ đúng thứ tự, số slide và bố cục của dàn ý.
Câu chữ khoa học: tiêu đề ngắn (≤ 10 từ), rõ ý, không chấm câu cuối; gạch đầu dòng cùng cấu trúc ngữ pháp, đi từ khái quát đến cụ thể, mỗi ý một mệnh đề trọn vẹn ≤ 16 từ; giữ đúng thuật ngữ, tên riêng, mốc thời gian và con số của tài liệu; đánh số nhất quán với đề mục gốc; "takeaway" là câu chốt ý nghĩa cho slide nội dung; "notes" là lời giảng 3-5 câu: nói vì sao, không đọc lại chữ trên slide, câu cuối dẫn sang slide sau theo "link" của dàn ý.${PT}
${this.rules.replace('slide đầu là "title"', 'slide đầu là "intro" hoặc "title"')}
Định dạng JSON: ${this.schema}

DÀN Ý: ${JSON.stringify(outline)}

GHI CHÉP TOÀN BỘ TÀI LIỆU: ${JSON.stringify(notes)}

ĐOẠN NGUỒN GỐC:${orig}`, { tier: 'deep' });
    let pre = [];
    let lo = [];
    try { const t = this.clean(clone(deck), opt.theme); t.plan = opt.plan; pre = Verify.local(t, nb).filter(x => Verify.blocking.includes(x.kind)); lo = Logic.bad(t, nb); } catch {}
    log(`Bước 4 · Viết ${(deck.slides || []).length} slide · agent phát hiện ${pre.length} chỗ chưa khớp tài liệu, chuyển sang biên tập`, !pre.length);
    App.busyMsg('Bước 5/5 · Soát lại toàn bộ với tài liệu gốc…');
    try {
      const rev = await AI.json(`Bạn là biên tập viên khó tính. Rà từng slide và trả về TOÀN BỘ bộ slide đã sửa, cùng định dạng. ${goal}
Kiểm tra: đủ các phần chính của tài liệu, đúng trình tự; mọi khẳng định, mốc thời gian, con số khớp ghi chép (sai thì sửa đúng nguyên văn hoặc xoá); không trùng ý giữa các slide; câu gọn, song song, không sáo rỗng; chính tả tiếng Việt; slide nội dung có "sources" và "takeaway"; chuyển ý giữa các slide liền mạch; đáp ứng đủ yêu cầu: ${JSON.stringify(outline.requirements || [])}. Giữ nguyên số slide và những gì đã tốt.
${this.rules.replace('slide đầu là "title"', 'slide đầu là "intro" hoặc "title"')}
Định dạng JSON: ${this.schema}

DECK: ${JSON.stringify(deck)}

LỖI AGENT KIỂM ĐỊNH ĐÃ PHÁT HIỆN (phải sửa hết): ${JSON.stringify(pre)}
LỖI LOGIC BÀI GIẢNG (sửa trong phạm vi tài liệu; tài liệu không có thì để nguyên, không bịa): ${JSON.stringify(lo)}

ĐOẠN NGUỒN GỐC:${orig}`, { tier: 'deep', seat: 1, onBy: p => log('Biên tập bởi ' + PROVIDERS[p].name) });
      if (rev?.slides?.length >= Math.max(3, (deck.slides || []).length - 1)) deck = rev;
      log('Bước 5 · Biên tập xong, chuyển agent kiểm định vòng cuối');
    } catch (e) { if (e.message === 'offline') throw e; log('Bước 5 · Biên tập lỗi: ' + e.message, false); }
    deck.purpose = outline.purpose; deck.message = outline.message; if (pt) deck.analysis = pt;
    return deck;
  },
  clean(d, theme) {
    const nfc = o => typeof o === 'string' ? fixText(o).trim() : Array.isArray(o) ? o.map(nfc) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, nfc(v)])) : o;
    // Chuẩn viết hoa theo Nghị định 30/2020/NĐ-CP (chỉ đổi chữ hoa/thường; lời trích nguyên văn giữ nguyên)
    let caps = 0;
    const slides = (d.slides || []).filter(s => s && s.title).map(nfc).map(s => { const [v, n] = VANPHONG.fixSlide(s); caps += n; return v; }).map(s => {
      s.layout = LAYOUTS[s.layout] ? s.layout : 'bullets';
      if (s.layout === 'cards' && !(s.cards || []).length) s.layout = 'bullets';
      if (s.layout === 'qa' && !(s.quiz?.q && s.quiz?.a)) s.layout = 'bullets';
      if (s.layout === 'parts' && !(s.bullets || []).length) s.layout = 'bullets';
      if (s.arabic !== undefined) s.arabic = s.arabic === true || s.arabic === 'true';
      if (s.agenda !== undefined) s.agenda = s.agenda === true || s.agenda === 'true';
      if (s.zoom === true || s.zoom === 'true') s.zoom = true; else delete s.zoom;
      if (!TRANS[s.trans]) delete s.trans; delete s.role; delete s.link;
      if (s.layout === 'chart' && (!s.chart || !Array.isArray(s.chart.values) || !s.chart.values.length)) s.layout = 'bullets';
      if (s.chart) { s.chart.values = (s.chart.values || []).map(Number); s.chart.labels = (s.chart.labels || []).map(String); s.chart.type ||= 'bar'; }
      s.sources = (s.sources || []).map(x => String(x).replace(/[\[\]]/g, ''));
      this.ensureLayout(s); return s;
    });
    if (!slides.length) throw new Error('AI không tạo được slide nào');
    return { title: VANPHONG.fix(d.title || slides[0].title)[0], theme: theme || d.theme || 'plate', transition: d.transition || 'slide', purpose: d.purpose || '', message: d.message || '', ...(d.analysis ? { analysis: d.analysis } : {}), slides, checks: [], caps };
  },
  offline(nb, opt) {
    const sentencesOf = window.sentences;
    const on = nb.sources.filter(s => s.on);
    const kw = [...new Set(on.flatMap(s => s.topics || []))].slice(0, 4);
    const cut = (x, n = 110) => { if (x.length <= n) return x; const w = x.slice(0, n - 2); return w.slice(0, w.lastIndexOf(' ')).replace(/[,;:(\s]+$/, '') + '…'; };
    const slides = [{ layout: 'intro', kicker: `${on.length} nguồn · dành cho ${opt.audience}`, title: nb.title, subtitle: cut(sentencesOf(on[0]?.summary || '')[0] || '', 90), keywords: kw, notes: 'Giới thiệu mục tiêu buổi trình bày.', sources: [] }];
    opt.count ||= this.survey(nb).auto;
    // Mã đoạn thật sự chứa câu đã trích (để trích dẫn đúng chỗ)
    const where = (s, t) => s.chunks.find(c => c.text.includes(t.replace(/…$/, '').slice(0, 40)))?.id;
    const ids = (s, arr) => [...new Set(arr.map(t => where(s, t)).filter(Boolean))];
    // Bỏ dòng đề mục dính đầu câu ("Tổng quan\nNăm 2025, …" → "Năm 2025, …")
    const body = x => x.split('\n').map(t => t.trim()).filter(Boolean).pop() || x;
    const sentences = t => sentencesOf(t).map(body).filter(x => x.length > 20);
    slides.push({ layout: 'bullets', agenda: true, title: 'Nội dung chính', bullets: on.map(s => s.name.replace(/\.[^.]+$/, '')).slice(0, 5), notes: '', sources: [] });
    for (const s of on) {
      const sen = sentences(s.text).slice(0, 12);
      const pick = sen.filter(x => /\d/.test(x)).slice(0, 4);
      const raw = pick.length >= 3 ? pick : sen.slice(0, 4);
      slides.push({ layout: 'bullets', title: (s.topics?.[0] || s.name.replace(/\.[^.]+$/, '')), bullets: raw.map(x => cut(x)), notes: s.summary || '', sources: ids(s, raw) });
      const num = s.text.match(/([\d.,]+\s?(?:%|tỷ|triệu|nghìn))/);
      if (num && slides.length < opt.count - 1) {
        const sent = sen.find(x => x.includes(num[1])) || '';
        slides.push({ layout: 'stat', title: 'Con số đáng chú ý', stat: { value: num[1], label: cut(sent, 120), context: s.name.replace(/\.[^.]+$/, '') }, notes: sent, sources: [s.chunks.find(c => c.text.includes(num[1]))?.id].filter(Boolean) });
      }
    }
    const nums = [];
    for (const s of on) for (const m of s.text.matchAll(/(Quý \d|Q\d|Tháng \d+|20\d\d)\s*[:：]\s*([\d.,]+)/g)) nums.push([m[1], parseFloat(m[2].replace(/\./g, '').replace(',', '.')), s.chunks.find(c => c.text.includes(m[0]))?.id]);
    if (nums.length >= 3) slides.splice(2, 0, { layout: 'chart', title: 'Số liệu theo thời gian', chart: { type: 'bar', title: 'Trích từ nguồn', labels: nums.slice(0, 6).map(x => x[0]), values: nums.slice(0, 6).map(x => x[1]), unit: '' }, bullets: [], notes: '', sources: [...new Set(nums.slice(0, 6).map(x => x[2]).filter(Boolean))] });
    const years = new Map();
    for (const s of on) for (const x of sentences(s.text)) { const y = x.match(/(?<![\d.,])(1[5-9]\d\d|20\d\d)(?!\d|[.,]\d)/); if (y && !years.has(y[1]) && x.length < 160) years.set(y[1], [x, where(s, x)]); }
    if (years.size >= 3) {
      const ms = [...years].sort((a, b) => a[0] - b[0]).slice(0, 6);
      slides.splice(2, 0, { layout: 'milestones', title: 'Các mốc thời gian', steps: ms.map(([y, [t]]) => ({ label: y, text: cut(t, 90) })), notes: '', sources: [...new Set(ms.map(([, [, id]]) => id).filter(Boolean))] });
    }
    const end = { layout: 'closing', title: 'Bước tiếp theo', subtitle: 'Thảo luận và quyết định', bullets: on.flatMap(s => s.topics || []).slice(0, 3), notes: '', sources: [] };
    return { title: nb.title, slides: [...slides.slice(0, Math.max(3, opt.count - 1)), end] };
  },
  /* Kiểm định nhanh trên máy (không gọi AI): cập nhật dấu đỏ/xanh sau mỗi lần sửa */
  async recheck() {
    const d = this.deck(), nb = this.nb(); if (!d) return [];
    const issues = [...Verify.local(d, nb), ...await Verify.fit(d)].filter(x => Verify.blocking.includes(x.kind));
    d.checks = d.slides.map((s, i) => { const m = issues.filter(x => x.slide === i + 1); return { slide: i + 1, ok: !m.length, note: m.length ? m.map(x => x.text).join(' · ') : 'Khớp tài liệu, đủ trích dẫn' }; });
    return issues;
  },
  /* Agent kiểm định: đối chiếu toàn bộ deck với tài liệu, tự sửa chỗ sai (khi có AI), rồi hiện báo cáo */
  async factCheck() {
    const d = this.deck(), nb = this.nb();
    App.busy(true, 'Agent kiểm định đang đối chiếu từng slide với tài liệu…');
    try {
      const log = [];
      this.snap();
      await Verify.run(d, nb, (t, ok) => log.push({ step: 'Kiểm định · ' + t, ok }), this.schema);
      d.audit = [...(d.audit || []).filter(a => !a.step.startsWith('Kiểm định ·')), ...log];
      App.save(); this.draw(); this.report();
    } catch (e) { toast(e.message, 'err'); }
    finally { App.busy(false); }
  },
  report() {
    const d = this.deck(); if (!d) return;
    const G = GENRES[d.genre];
    App.modal('Báo cáo agent kiểm định', `<div class="audit">
      ${G ? `<p class="muted">Thể loại: <b>${esc(G.name)}</b> · giao diện ${esc(THEMES[d.theme]?.name || '')}</p>` : ''}
      <h3>Các bước dựng</h3><ul>${(d.audit || []).map(a => `<li class="${a.ok ? 'ok' : 'bad'}">${esc(a.step)}</li>`).join('') || '<li>Chưa có nhật ký (deck tạo từ bản cũ).</li>'}</ul>
      <h3>Từng slide</h3><ul>${(d.checks || []).map(c => `<li class="${c.ok ? 'ok' : 'bad'}"><button class="linkbtn" data-goto="${c.slide - 1}">Slide ${c.slide}</button> · ${esc(c.note)}</li>`).join('')}</ul>
      <p class="muted">Agent kiểm tra: mã trích dẫn có thật, số liệu và mốc thời gian có trong đoạn được trích, lời trích đúng nguyên văn, câu chữ bám tài liệu, ký tự lỗi phông, chữ tràn khỏi slide. Khi có AI, chỗ sai được viết lại theo đúng câu chữ nguồn hoặc bị xoá.</p>
      <div class="row end"><button class="btn" data-close>Đóng</button></div></div>`);
    $$('[data-goto]').forEach(b => b.onclick = () => { App.closeModal(); this.cur = +b.dataset.goto; this.draw(); });
  },

  /* ---------- Trình chiếu ---------- */
  present() {
    const p = $('#presenter'); p.hidden = false;
    this.t0 = Date.now(); clearInterval(this.timer);
    this.timer = setInterval(() => { const s = Math.floor((Date.now() - this.t0) / 1000); $('#pr-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
    try { p.requestFullscreen?.().catch(() => {}); } catch {}
    // Nhạc Suno đã gắn: hiện nút bật/tắt, tự phát nếu người dùng chọn
    const nb = this.nb(), mb = $('#pr-music');
    mb.hidden = !nb.music; mb.textContent = 'Nhạc: tắt';
    if (nb.music?.play) Suno.play(nb).then(ok => { if (ok) mb.textContent = 'Nhạc: bật'; });
    this.drawPresenter();
    if (this.cur === 0 && Phim.ke(this.deck())) Phim.door($('#pr-stage'));
    else if (this.cur === 0 && this.deck().opening) Phim.open($('#pr-stage'), () => { $('#pr-stage').innerHTML = ''; this.drawPresenter(); });
  },
  anim(box, dir, was) {
    const t = this.how(this.deck()?.slides[this.cur]), w = box?.querySelector('.slw'), v = SPEED[this.deck()?.speed] || 1;
    if (!w || t === 'none') return;
    if (box.id === 'pr-stage') Phim.count(w, this.deck().slides[this.cur].stat?.from);
    if (['phu', 'cua', 'lat'].includes(t) && was && !Phim.still()) { Phim[t](w, was.w, dir); if (v !== 1) for (const a of w.getAnimations?.({ subtree: true }) || []) if (a.effect?.getTiming().iterations !== Infinity) a.playbackRate = 1 / v; return; }
    if (t === 'lia' && was && !Phim.still()) { Phim.lia(w, was.w, dir, this.cur); if (v !== 1) for (const a of w.getAnimations?.({ subtree: true }) || []) if (a.effect?.getTiming().iterations !== Infinity) a.playbackRate = 1 / v; return; }
    w.classList.add('tr', 'tr-' + t, dir < 0 ? 'back' : 'fwd');
    if (t === 'morph' && was && !matchMedia('(prefers-reduced-motion:reduce)').matches) this.morph(w, was);
    // Nhịp chậm hoặc nhanh cho mọi hiệu ứng, trừ hoạt cảnh nền lặp mãi
    if (v !== 1) for (const a of w.getAnimations?.({ subtree: true }) || []) if (a.effect?.getTiming().iterations !== Infinity) a.playbackRate = 1 / v;
  },
  /* Các phần tử đi cùng nhau giữa hai slide khi biến hình: tiêu đề, dải màu, cờ, sao, hình, câu chốt, từng ý theo thứ tự */
  parts(sl) {
    const m = new Map(), put = (k, e) => e && m.set(k, e);
    put('tieude', sl.querySelector('h2,h1')); for (const [k, q] of [['sao', '.mo-star'], ['co', '.mo-co'], ['hinh', '.sl-img.side,.sl-img.spot,.sl-band>img'], ['chot', '.sl-take'], ['khung', '.sl-po aside']]) put(k, sl.querySelector(q));
    sl.querySelectorAll('.sl-pa>li,.sl-cd>div,.sl-ms>li,.sl-cols>div').forEach((e, i) => put('y' + i, e)); return m;
  },
  how(s) { return s?.trans || this.deck()?.transition || 'slide'; },
  grab(box, s) {
    const w = box?.querySelector('.slw'), sl = w?.querySelector('.sl'); if (!sl || !['morph', 'lia', 'phu', 'cua', 'lat'].includes(this.how(s))) return null;
    const o = w.getBoundingClientRect(), r = new Map(); if (!o.width) return null;
    for (const [k, e] of this.parts(sl)) { const q = e.getBoundingClientRect(); r.set(k, [(q.left - o.left) / o.width, (q.top - o.top) / o.width, q.width / o.width, q.height / o.width]); }
    return { w, r };
  },
  morph(w, was) {
    const o = w.getBoundingClientRect(), now = this.parts(w.querySelector('.sl')), T = { duration: 850, easing: 'cubic-bezier(.45,.05,.2,1)' }; if (!o.width) return;
    const old = was.w; old.className = 'slw ghost'; old.style.transform = old.style.transition = ''; old.setAttribute('aria-hidden', 'true');
    for (const [k, e] of this.parts(old.querySelector('.sl'))) if (['tieude', 'co', 'sao'].includes(k) && now.has(k)) e.style.visibility = 'hidden';
    for (const [k, e] of now) {
      const a = was.r.get(k), q = e.getBoundingClientRect(); e.style.animation = 'none';
      if (!a || !q.width) { e.animate([{ opacity: 0, transform: 'translateY(1.2cqw)' }, { opacity: 1, transform: 'none' }], { ...T, delay: 180, fill: 'backwards' }); continue; }
      const same = k === 'co' || k === 'sao', z = k === 'tieude' ? a[3] * o.width / q.height : a[2] * o.width / q.width, zy = k === 'tieude' ? z : a[3] * o.width / q.height;
      e.animate([{ transformOrigin: '0 0', transform: `translate(${a[0] * o.width - (q.left - o.left)}px,${a[1] * o.width - (q.top - o.top)}px) scale(${Math.min(3, Math.max(.3, z))},${Math.min(3, Math.max(.3, zy))})`, opacity: same || k === 'tieude' ? 1 : .25 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }], T);
    }
    w.append(old); const end = () => old.remove(); old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease', fill: 'forwards' }).onfinish = end; setTimeout(end, 1600);
  },
  drawPresenter(dir = 1) {
    const d = this.deck(), s = d.slides[this.cur], was = this.grab($('#pr-stage'), s); this.shut = null;
    $('#pr-stage').innerHTML = this.render(s, d.theme); $('#pr-stage').classList.remove('zoomed'); Zoom.fresh();
    this.anim($('#pr-stage'), dir, was);
    $('#pr-notes').textContent = s.notes || '(Không có ghi chú)';
    $('#pr-upnext').innerHTML = d.slides[this.cur + 1] ? this.render(d.slides[this.cur + 1], d.theme) : '<p class="muted">Hết bài</p>';
    $('#pr-count').textContent = `${this.cur + 1}/${d.slides.length}`;
  },
  go(n) {
    if (Phim.live) return Phim.live.end();
    // Mở cửa đầu bài thì cuối bài khép cửa: phím Sau ở slide cuối khép lại, phím Trước mở ra
    if (!$('#presenter').hidden && Phim.ke(this.deck())) {
      if (this.shut) { if (n < 0) { this.shut.remove(); this.shut = null; } return; }
      if (n > 0 && this.cur === this.deck().slides.length - 1) { this.shut = Phim.door($('#pr-stage'), true); return; }
    }
    if (!$('#presenter').hidden && Zoom.take(n, this.deck().slides[this.cur])) return;
    const L = this.deck().slides.length, was = this.cur; this.cur = Math.max(0, Math.min(L - 1, this.cur + n));
    if (was === this.cur) return;
    if (!$('#presenter').hidden) this.drawPresenter(n); else this.draw();
  },
  endPresent() { Phim.live = null; this.shut = null; $('#presenter').hidden = true; clearInterval(this.timer); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} Audio2.stop(); Suno.stop(); this.draw(); },

  /* ---------- Xuất ---------- */
  outline() {
    const d = this.deck();
    return `# ${d.title}\n\n` + d.slides.map((s, i) => {
      const parts = [`## ${i + 1}. ${s.title}`];
      if (s.kicker) parts.push(`_${s.kicker}_`);
      if (s.subtitle) parts.push(s.subtitle);
      if ((s.keywords || []).length) parts.push('Từ khoá: ' + s.keywords.join(' · '));
      for (const c of s.cards || []) parts.push(`- **${c.title}**: ${c.text}`);
      if (s.layout === 'point' && s.point) parts.push(`**${s.point}**`);
      if (s.layout === 'qa') parts.push(`**Hỏi:** ${s.quiz?.q || ''}`, `**Trả lời:** ${s.quiz?.a || ''}`);
      for (const b of s.bullets || []) parts.push('- ' + b);
      for (const g of [s.left, s.right]) if (g) parts.push(...(g.heading ? [`**${g.heading}**`] : []), ...(g.bullets || []).map(b => '- ' + b));
      if (s.layout === 'stat') parts.push(`**${s.stat.value}** — ${s.stat.label}`);
      if (s.layout === 'quote') parts.push(`> ${s.quote.text} — ${s.quote.by}`);
      for (const x of s.steps || []) if (['timeline', 'milestones', 'thap'].includes(s.layout)) parts.push(`- ${x.label}: ${x.text}`);
      if (s.layout === 'chart') parts.push(`Biểu đồ: ${s.chart.title} — ` + s.chart.labels.map((l, j) => `${l} ${s.chart.values[j]}`).join(', '));
      if (s.takeaway) parts.push(`> ${s.takeaway}`);
      if ((s.sources || []).length) parts.push(`Nguồn: ${Cite.text(s.sources)}`);
      if (s.notes) parts.push(`_Ghi chú: ${s.notes}_`);
      return parts.join('\n');
    }).join('\n\n');
  },
  async exportPPTX(force = false) {
    if (!window.PptxGenJS) return toast('Thư viện PowerPoint chưa tải được, hãy tải lại trang.', 'err');
    const d = this.deck(), T = THEMES[d.theme] || THEMES.plate;
    App.busy(true, 'Agent kiểm định rà lần cuối trước khi xuất…');
    const issues = await this.recheck(); App.busy(false); this.draw();
    if (issues.length && !force) {
      const n = new Set(issues.map(x => x.slide)).size;
      return App.confirm(`Còn ${n} slide chưa khớp tài liệu hoặc bị tràn chữ (đánh dấu đỏ). Nên bấm “Kiểm định với tài liệu” để sửa trước. Vẫn xuất file?`, () => this.exportPPTX(true));
    }
    App.busy(true, 'Đang đóng gói file PowerPoint…');
    try {
      const p = new PptxGenJS(); p.layout = 'LAYOUT_WIDE'; p.title = d.title;
      const W = 13.333, FF = FONTS[T.font] || FONTS.Arial, F = FF.ppt, X = 0.7; let CW = W - 1.4;
      const FH = d.pptFonts === 'design' ? FF.pptHead : (SAFE_HEAD[T.font] || 'Arial');
      const bl = (arr, o = {}) => (arr || []).map(t => ({ text: t, options: { bullet: { indent: 18 }, paraSpaceAfter: 8, ...o } }));
      // Nhạc Suno đã gắn vào sổ tay: nhúng vào slide 1, đặt ngoài khung hình để không che nội dung, rồi cho tự phát xuyên suốt bài
      const nbm = this.nb(), music = nbm.music?.ppt ? await Suno.dataUrl(nbm).catch(() => null) : null;
      // Hình của từng slide, đọc sẵn thành base64 (biểu tượng SVG được vẽ ra PNG)
      const pics = new Map();
      for (const s of d.slides) if (s.img) { const r = await Img.pptData(nbm, this.imgRef(s, T), T).catch(() => null); if (r) pics.set(s, r); }
      const nen = {}, NB = Nen.has(T), dang = T.motif === 'dang'; if (NB) { for (const k of new Set(d.slides.map(s => Nen.kind(s)))) nen[k] = await Nen.png(T, k); if (dang) nen.co = await Nen.flags(); }
      const ring = (sl, cx, cy, r) => [[r, T.a2, 1], [r * 0.92, T.a1, 2.5], [r * 0.82, T.a2, 0.75]].forEach(([rr, col, wd]) =>
        sl.addShape(p.ShapeType.ellipse, { x: cx - rr, y: cy - rr, w: rr * 2, h: rr * 2, fill: { type: 'none' }, line: { color: col, width: wd, transparency: 45 } }));
      // Mỗi slide là một trang; mở màn và ảnh nhiều điểm thì thêm các trang trạng thái
      const lua = T.motif === 'lua', PL = lua ? 'snip2DiagRect' : p.ShapeType.roundRect, PR = lua ? 'snip2DiagRect' : p.ShapeType.rect;
      const cua = Phim.ke(d), door = cua ? await Phim.doorPng(T, d.opening) : null, gt = T.motif === 'gt';
      const pages = [...(cua ? [{ s: d.slides[0], door: true }] : d.opening ? [{ s: d.slides[0], open: true }] : []), ...d.slides.flatMap(s => s.layout === 'map' && pics.get(s) && Diem.list(s).length ? [-1, ...Diem.list(s), -1].map((at, i) => ({ s, at, next: i > 0 })) : [{ s, at: -1 }]), ...(cua ? [{ s: d.slides.at(-1), door: true, end: true }] : [])];
      for (const pg of pages) {
        const s = pg.s, sl = p.addSlide();
        if (music && pg === pages[0]) sl.addMedia({ type: 'audio', data: music, extn: nbm.music.ext === 'm4a' ? 'm4a' : nbm.music.ext === 'wav' ? 'wav' : 'mp3', x: W + 0.3, y: 0.3, w: 0.6, h: 0.6, objectName: 'Nhạc Suno' });
        if (pg.open) { Phim.pptOpen(p, sl); continue; }
        if (pg.door) { sl.background = { data: door }; sl.addNotes(pg.end ? 'Khép cửa, kết thúc buổi trình bày.' : 'Bấm để mở cửa vào bài.'); continue; }
        if (s.layout === 'map') { sl.background = NB ? { data: nen.body } : { color: T.bg }; const c = (s.sources || []).length ? 'Nguồn: ' + Cite.text(s.sources) : pics.get(s)?.credit ? 'Ảnh: ' + pics.get(s).credit : ''; Diem.ppt(p, sl, s, pg.at, pics.get(s), T, F, FH, c); if (s.notes) sl.addNotes(s.notes); continue; }
        // Slide đã được agent thu nhỏ chữ để không tràn: áp cùng tỉ lệ cho chữ nội dung trong PowerPoint
        if (s.fit) { const at = sl.addText.bind(sl), k = [1, 0.88, 0.76][s.fit]; sl.addText = (t, o = {}) => at(t, { ...o, fontSize: o.fontSize && o.fontSize <= 34 ? Math.max(11, Math.round(o.fontSize * k)) : o.fontSize }); }
        const cover = COVERS.includes(s.layout);
        sl.background = NB ? { data: nen[Nen.kind(s)] } : { color: cover ? T.titleBg : T.bg };
        const ref = this.imgRef(s, T), band = ref?.pos === 'band', pic = pics.get(s), spot = pic && ref.pos === 'spot', side = pic && !spot && !band && ref.pos !== 'bg', drawn = ref && ref.kind !== 'lib';
        CW = side ? W * 0.64 - 1.1 : W - 1.4;
        if (side && pic.framed) {
          // Khung lục giác, bo góc (giữa cột phải) hoặc ảnh tách nền mờ dần (sát mép phải), đã vẽ sẵn thành PNG
          const mo = pic.framed === 'mo', fw = mo ? 7.5 * pic.w / pic.h : W * (pic.framed === 'luc' ? 0.30 : 0.31), fh = mo ? 7.5 : fw * pic.h / pic.w, fx = mo ? W - fw : W * 0.96 - fw, fy = mo ? 0 : (7.5 - fh) / 2 + 0.25;
          sl.addImage({ data: pic.data, x: fx, y: fy, w: fw, h: fh, altText: pic.name || 'Ảnh minh hoạ', objectName: '!!hinh' });
          if (pic.credit) sl.addText('Ảnh: ' + pic.credit, { x: mo ? fx + 0.3 : fx, y: mo ? 7.08 : Math.min(7.08, fy + fh + 0.08), w: mo ? fw - 0.45 : fw, h: 0.28, fontFace: F, fontSize: 9, color: cover ? T.titleInk : T.muted, align: mo ? 'right' : 'center', margin: 0, fit: 'shrink' });
        } else if (side && NB) {
          // Ảnh đặt trong khung, chừa lề, viền vàng
          sl.addImage({ data: pic.data, x: W * 0.64, y: 1.6, w: 5.1 * pic.w / pic.h, h: 5.1, sizing: { type: 'cover', w: W * 0.32, h: 5.1 }, altText: pic.name || 'Ảnh minh hoạ', objectName: '!!hinh' });
          sl.addShape(p.ShapeType.rect, { x: W * 0.64, y: 1.6, w: W * 0.32, h: 5.1, fill: { type: 'none' }, line: { color: T.a2, width: 2 }, objectName: '!!khunghinh' });
          if (pic.credit) sl.addText('Ảnh: ' + pic.credit, { x: W * 0.64, y: 6.72, w: W * 0.32, h: 0.28, fontFace: F, fontSize: 9, color: T.muted, margin: 0, fit: 'shrink' });
        } else if (band) {
        } else if (pic && !side && !spot) {
          sl.addImage({ data: pic.data, x: 0, y: 0, w: W, h: W * pic.h / pic.w, sizing: { type: 'cover', w: W, h: 7.5 }, altText: 'Ảnh nền' });
          if (!drawn) sl.addShape(p.ShapeType.rect, { x: 0, y: 0, w: W, h: 7.5, fill: { color: cover ? '000000' : T.bg, transparency: cover ? 42 : 15 }, line: { type: 'none' } });
          if (pic.credit) sl.addText('Ảnh: ' + pic.credit, { x: W - 5.6, y: 7.14, w: 5.3, h: 0.26, fontFace: F, fontSize: 8, color: cover ? 'FFFFFF' : T.muted, align: 'right', margin: 0, fit: 'shrink' });
        } else if (side) {
          sl.addImage({ data: pic.data, x: W * 0.64, y: 0, w: 7.5 * pic.w / pic.h, h: 7.5, sizing: { type: 'cover', w: W * 0.36, h: 7.5 }, altText: 'Ảnh minh hoạ', objectName: '!!hinh' });
          if (pic.credit) sl.addText('Ảnh: ' + pic.credit, { x: W * 0.64 + 0.15, y: 7.05, w: W * 0.36 - 0.3, h: 0.32, fontFace: F, fontSize: 9, color: 'FFFFFF', fill: { color: '000000', transparency: 45 }, margin: 4, fit: 'shrink' });
        }
        const ink = cover ? T.titleInk : T.ink, army0 = T.motif === 'army';
        const take = s.takeaway && !cover && s.layout !== 'quote', bot = take ? 6.2 : 6.9;
        if (spot) sl.addImage({ data: pic.data, x: W - 1.75, y: army0 ? 0.2 : 0.3, w: 1.25, h: 1.25, rounding: true, altText: pic.name || 'Hình minh hoạ' });
        const TW = spot ? CW - 1.4 : CW;
        if (T.deco && cover && !(drawn && pic)) s.layout === 'intro' ? ring(sl, W / 2, 3.75, 3.0) : ring(sl, W - 0.6, 3.75, 3.2);
        const army = T.motif === 'army', star = (x, y, w) => sl.addShape('star5', { x, y, w, h: w, fill: { color: 'FFD21F' }, line: { color: 'C8141E', width: 1.5 }, objectName: '!!sao' });
        if (army && cover) {
          if (!(drawn && pic)) star(-0.35, 5.15, 2.7);
          sl.addShape(p.ShapeType.rect, { x: 0, y: 7.28, w: W, h: 0.06, fill: { color: 'F5C542' }, line: { color: 'F5C542' } });
        }
        if (army && !cover && s.layout !== 'quote') {
          // Dải tiêu đề + ngôi sao, như phần đầu slide nội dung trong bộ mẫu
          sl.addShape(p.ShapeType.rect, { x: 0, y: 0.38, w: W * 0.78, h: 0.9, fill: { color: T.titleBg }, line: { color: T.titleBg }, objectName: '!!dai' });
          sl.addShape(p.ShapeType.rect, { x: 0, y: 1.28, w: W * 0.78, h: 0.05, fill: { color: 'F5C542' }, line: { color: 'F5C542' }, objectName: '!!vach' });
          star(0.25, 0.4, 0.86);
          sl.addText((s.title || '').toUpperCase(), { x: 1.25, y: 0.38, w: W * 0.78 - 1.45, h: 0.9, fontFace: FH, fontSize: 28, bold: true, color: T.titleInk, valign: 'middle', fit: 'shrink', margin: 0, ...(T.head ? { color: T.head } : {}), objectName: '!!tieude' });
        } else if (dang && !cover && s.layout !== 'quote') {
          const rw = Math.min(spot ? 11.2 : 12.6, Math.max(5, 2.3 + (s.title || '').length * 0.185));
          sl.addShape(p.ShapeType.round1Rect, { x: 0, y: 0.24, w: rw, h: 0.82, flipV: true, fill: { color: T.titleBg }, line: { color: T.titleBg }, objectName: '!!dai' });
          sl.addImage({ data: nen.co, x: 0.15, y: 0.1, w: 1.72, h: 0.6, altText: 'Cờ Đảng và Quốc kỳ', objectName: '!!co' });
          sl.addText((s.title || '').toUpperCase(), { x: 2.0, y: 0.24, w: rw - 2.2, h: 0.82, fontFace: FH, fontSize: 24, bold: true, color: T.head || 'FFE08A', valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
        } else if (gt && !cover && s.layout !== 'quote') {
          // Thẻ tiêu đề ở góc trái, vạch mảnh chạy sang phải, chấm mục lục các phần, số trang ở chân
          const ph = this.phan(s), nw = ph.all > 1 ? ph.all * 0.38 + 0.3 : 0, rw = Math.min((side ? W * 0.64 : W - (spot ? 1.9 : 0.7)) - nw - 0.4, Math.max(3.6, 1.2 + (s.title || '').length * 0.16));
          sl.addShape(p.ShapeType.rect, { x: 0, y: 0.32, w: rw, h: 0.74, fill: { color: T.titleBg }, line: { color: T.titleBg }, objectName: '!!dai' });
          sl.addText((s.title || '').toUpperCase(), { x: 0.7, y: 0.32, w: rw - 0.9, h: 0.74, fontFace: FH, fontSize: 20, bold: true, color: T.titleInk, valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
          const nx = (side ? W * 0.64 - 0.3 : spot ? W - 1.95 : W - 0.6) - nw;
          if (nx - rw > 0.5) sl.addShape(p.ShapeType.line, { x: rw, y: 0.69, w: nx - rw - 0.2, h: 0, line: { color: T.a2, width: 1 } });
          for (let k = 0; k < (ph.all > 1 ? ph.all : 0); k++) { const on = k + 1 === ph.cur; sl.addText(ROMAN(k), { shape: p.ShapeType.ellipse, x: nx + 0.3 + k * 0.38, y: 0.53, w: 0.32, h: 0.32, fill: on ? { color: T.a2 } : { type: 'none' }, line: { color: on ? T.a2 : T.muted, width: 0.75 }, fontFace: FH, fontSize: 8, bold: true, color: on ? T.titleBg : T.muted, align: 'center', valign: 'middle', margin: 0 }); }
          sl.addShape(p.ShapeType.line, { x: X, y: 7.22, w: (side ? W * 0.64 - 0.3 : W - 0.7) - X, h: 0, line: { color: T.a2, width: 0.75 } });
          if (ph.at >= 0) sl.addText(String(ph.at + 1).padStart(2, '0'), { x: (side ? W * 0.64 - 0.3 : W - 0.7) - 0.8, y: 6.9, w: 0.8, h: 0.3, fontFace: FH, fontSize: 11, bold: true, color: T.a1, align: 'right', margin: 0 });
        } else if (T.motif === 'giay' && !cover && s.layout !== 'quote') {
          sl.addText((s.title || '').toUpperCase(), { x: X, y: 0.42, w: side ? W - 1.4 : TW, h: 0.86, fontFace: FH, fontSize: 28, bold: true, color: T.a1, align: spot ? 'left' : 'center', valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
        } else if (lua && !cover && s.layout !== 'quote') {
          const rw = Math.min(TW, Math.max(4.2, 0.9 + (s.title || '').length * 0.235));
          sl.addShape(PL, { x: X, y: 0.4, w: rw, h: 0.82, fill: { color: T.panel }, line: { color: T.a2, width: 1.5 }, objectName: '!!dai' });
          sl.addText((s.title || '').toUpperCase(), { x: X + 0.35, y: 0.4, w: rw - 0.6, h: 0.82, fontFace: FH, fontSize: 24, bold: true, color: T.head || T.a1, valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
        } else if (NB && !cover && s.layout !== 'quote') {
          sl.addText(s.title, { x: X, y: 0.38, w: side ? W - 1.4 : TW, h: 0.82, fontFace: FH, fontSize: 28, bold: true, color: T.head || T.a2, valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
          sl.addShape(p.ShapeType.rect, { x: X, y: 1.24, w: side ? W - 1.4 : TW, h: 0.06, fill: { color: T.a1 }, line: { color: T.a1 }, objectName: '!!vach' });
        } else if (!cover && s.layout !== 'quote') {
          if (!T.deco) sl.addShape(p.ShapeType.rect, { x: X, y: 0.55, w: 0.08, h: 0.62, fill: { color: T.a1 }, line: { color: T.a1 }, objectName: '!!vach' });
          sl.addText(s.title, { x: X + (T.deco ? 0 : 0.25), y: 0.4, w: TW - 0.25, h: 0.95, fontFace: FH, fontSize: 30, bold: true, color: T.head || (T.deco ? T.a1 : T.ink), valign: 'middle', fit: 'shrink', objectName: '!!tieude' });
        }
        if (gt && cover) {
          sl.addShape(p.ShapeType.rect, { x: 0.32, y: 0.32, w: W - 0.64, h: 6.86, fill: { type: 'none' }, line: { color: T.a2, width: 1.5 } });
          sl.addShape(p.ShapeType.rect, { x: 0.44, y: 0.44, w: W - 0.88, h: 6.62, fill: { type: 'none' }, line: { color: T.a2, width: 0.5, transparency: 40 } });
          if (s.layout === 'section') {
            if (!pic) ring(sl, W - 3.5, 3.75, 2.6);
            sl.addText(ROMAN(this.phan(s).no - 1), { x: 0.9, y: 0.75, w: 6, h: 2.5, fontFace: 'Cambria', fontSize: 150, bold: true, color: T.a2, valign: 'bottom', margin: 0, objectName: '!!so' });
            sl.addText('PHẦN', { x: 0.95, y: 3.35, w: 4, h: 0.4, fontFace: F, fontSize: 14, bold: true, charSpacing: 6, color: T.titleInk, margin: 0 });
            sl.addText((s.title || '').toUpperCase(), { shape: p.ShapeType.roundRect, rectRadius: 0.08, x: 0.9, y: 3.85, w: 6.8, h: 1.7, fill: { color: T.bg }, line: { color: T.bg }, fontFace: FH, fontSize: 28, bold: true, color: T.ink, valign: 'middle', margin: 12, fit: 'shrink', objectName: '!!tieude' });
            if (s.subtitle) sl.addText(s.subtitle, { x: 0.9, y: 5.75, w: 6.8, h: 0.7, fontFace: F, fontSize: 16, color: T.titleInk, valign: 'top', margin: 0, fit: 'shrink' });
          } else {
            // Có tranh vẽ ở bên phải thì chữ dồn sang trái, không thì căn giữa trong khung
            const kw = s.layout === 'intro' ? s.keywords || [] : s.bullets || [], big = (s.title || '').length, lf = drawn && pic, tx = lf ? 1.0 : 1.4, tw = lf ? 7.0 : W - 2.8, al = lf ? 'left' : 'center';
            if (s.kicker) sl.addText(s.kicker.toUpperCase(), { x: tx, y: 1.7, w: tw, h: 0.45, fontFace: F, fontSize: 15, bold: true, charSpacing: 4, color: T.a2, align: al, margin: 0, fit: 'shrink' });
            sl.addText((s.title || '').toUpperCase(), { x: tx, y: 2.25, w: tw, h: 1.9, fontFace: FH, fontSize: big > 60 || lf ? 34 : 44, bold: true, color: T.titleInk, align: al, valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude' });
            sl.addShape(p.ShapeType.line, { x: lf ? tx : W / 2 - 1.2, y: 4.3, w: 2.4, h: 0, line: { color: T.a2, width: 1.5 } });
            if (s.subtitle) sl.addText(s.subtitle, { x: lf ? tx : 1.7, y: 4.5, w: lf ? tw : W - 3.4, h: 0.7, fontFace: F, fontSize: 20, color: 'FFFFFF', align: al, valign: 'top', fit: 'shrink', margin: 0 });
            if (kw.length) sl.addText(kw.join('   •   '), { x: lf ? tx : 1.7, y: 5.3, w: lf ? tw : W - 3.4, h: 0.8, fontFace: F, fontSize: 15, color: T.titleInk, align: al, valign: 'top', fit: 'shrink', margin: 0 });
          }
        } else if (NB && cover) {
          if (s.layout === 'section') {
            sl.addText((s.title || '').toUpperCase(), { x: 0.9, y: 1.5, w: 11.2, h: 1.7, fontFace: FH, fontSize: 36, bold: true, color: dang ? T.a1 : T.titleInk, valign: 'bottom', fit: 'shrink', margin: 0, objectName: '!!tieude' });
            const gy = T.motif === 'giay'; sl.addShape(gy ? p.ShapeType.roundRect : p.ShapeType.rect, { x: 0.9, y: 3.6, w: 11.2, h: 2.3, rectRadius: 0.15, fill: { color: lua ? T.panel : gy ? T.bg : T.a1 }, line: { color: lua ? T.a2 : 'F3C13A', width: 1.5 }, objectName: '!!dai' });
            if (pic) sl.addImage({ data: pic.data, x: 0.9, y: 3.6, w: 2.3 * pic.w / pic.h, h: 2.3, sizing: { type: 'cover', w: 3.45, h: 2.3 }, altText: pic.name || 'Hình minh hoạ', objectName: '!!hinh' });
            sl.addText(s.subtitle || d.title, { x: pic ? 4.7 : 1.3, y: 3.75, w: pic ? 7.1 : 10.4, h: 2.0, fontFace: F, fontSize: 22, bold: true, color: gy ? T.ink : 'FFF1CC', valign: 'middle', fit: 'shrink', margin: 0 });
          } else if (lua) {
            const kw = (s.layout === 'intro' ? s.keywords : s.bullets) || [], w = 7.1, big = (s.title || '').length;
            if (s.kicker) { const kl = Math.min(w, 0.7 + s.kicker.length * 0.135); sl.addText(s.kicker.toUpperCase(), { shape: PL, x: X, y: 1.25, w: kl, h: 0.48, fontFace: F, fontSize: 13, bold: true, color: T.ink, fill: { color: T.panel }, line: { color: T.a2, width: 1 }, align: 'center', valign: 'middle', fit: 'shrink', margin: 0 }); }
            sl.addText((s.title || '').toUpperCase(), { x: X, y: 1.95, w, h: 2.1, fontFace: FH, fontSize: big > 60 ? 30 : big > 34 ? 36 : 44, bold: true, color: T.head || T.a1, valign: 'middle', fit: 'shrink', margin: 0, shadow: { type: 'outer', blur: 4, offset: 2, angle: 90, color: '000000', opacity: 0.55 }, objectName: '!!tieude' });
            if (s.subtitle) sl.addText(s.subtitle, { x: X, y: 4.2, w, h: 0.75, fontFace: F, fontSize: 19, color: T.ink, valign: 'top', fit: 'shrink', margin: 0 });
            const n = Math.min(3, kw.length), kw3 = kw.slice(0, 3), bw = (w - 0.2 * (n - 1)) / Math.max(1, n); kw3.forEach((t, i) => sl.addText(t, { shape: PL, x: X + i * (bw + 0.2), y: 5.05, w: bw, h: 0.62, fontFace: F, fontSize: 13, color: T.ink, fill: { color: T.panel }, line: { color: T.a2, width: 1 }, align: 'center', valign: 'middle', fit: 'shrink', margin: 4 }));
          } else {
            const photo = !!pic, y0 = s.kicker || s.layout !== 'intro' ? 2.1 : 1.9, kw = s.layout === 'intro' ? s.keywords || [] : s.bullets || [];
            if (s.kicker) sl.addText(s.kicker.toUpperCase(), { x: 1.4, y: 1.95, w: W - 2.8, h: 0.45, fontFace: F, fontSize: 16, bold: true, charSpacing: 3, color: 'FFE08A', align: 'center', fit: 'shrink', margin: 0 });
            sl.addText((s.title || '').toUpperCase(), { x: 1.4, y: y0 + 0.35, w: W - 2.8, h: 1.75, fontFace: FH, fontSize: s.title.length > 60 ? 32 : 42, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fit: 'shrink', margin: 0, objectName: '!!tieude', ...(photo ? { shadow: { type: 'outer', blur: 4, offset: 1, angle: 90, color: '000000', opacity: 0.5 } } : {}) });
            if (s.subtitle) sl.addText(s.subtitle, { x: 1.7, y: y0 + 2.2, w: W - 3.4, h: 0.75, fontFace: F, fontSize: 22, bold: true, color: 'FFE08A', align: 'center', valign: 'top', fit: 'shrink', margin: 0 });
            if (kw.length) sl.addText(s.layout === 'intro' ? kw.join('   •   ') : kw.map((t, i) => ({ text: t, options: { breakLine: i < kw.length - 1 } })), { x: 2.9, y: y0 + 3.0, w: W - 5.8, h: s.layout === 'intro' ? 0.7 : 1.3, fontFace: F, fontSize: 16, color: 'FFF1CC', align: 'center', valign: 'top', fit: 'shrink', margin: 0 });
          }
        } else switch (s.layout) {
          case 'intro': {
            const y = 1.7, left = drawn && pic, al = left ? 'left' : 'center'; if (left) CW = 7.4;
            if (s.kicker) sl.addText(s.kicker.toUpperCase(), { x: X, y, w: CW, h: 0.5, fontFace: F, fontSize: 14, charSpacing: left ? 4 : 8, color: T.titleInk, align: al, fit: 'shrink' });
            sl.addText((s.title || '').toUpperCase(), { x: X, y: y + 0.55, w: CW, h: 2.1, objectName: '!!tieude', fontFace: FH, fontSize: left ? (s.title.length > 34 ? 32 : 42) : 60, bold: true, color: T.deco ? T.a1 : T.titleInk, align: al, valign: 'middle', fit: 'shrink',
              glow: T.deco ? { size: 12, opacity: 0.35, color: T.a1 } : undefined });
            if (s.subtitle) sl.addText(s.subtitle, { x: X, y: y + 2.75, w: CW, h: 0.7, fontFace: F, fontSize: left ? 18 : 22, italic: true, color: T.titleInk, align: al, valign: 'top', fit: 'shrink' });
            if ((s.keywords || []).length) sl.addText(s.keywords.map(k => k.toUpperCase()).join('   ◆   '), { x: X, y: y + 3.6, w: CW, h: 0.8, fontFace: F, fontSize: left ? 13 : 15, charSpacing: left ? 2 : 4, color: T.titleInk, align: al, fit: 'shrink' });
            break;
          }
          case 'thap': {
            // Tháp bậc: tầng trên hẹp là cốt lõi, tầng dưới rộng dần; lời giải thích nằm ngang hàng bên phải
            const st = (s.steps || []).slice(0, 5), n = Math.max(1, st.length), pw = CW * 0.4, top = 1.75, gap = 0.14, rh = (bot - top - gap * (n - 1)) / n;
            st.forEach((x, i) => {
              const w = pw * (0.32 + 0.68 * (n === 1 ? 1 : i / (n - 1))), y = top + i * (rh + gap), f = Deck.tang(T, i);
              sl.addText(String(i + 1).padStart(2, '0'), { shape: PL, rectRadius: 0.08, x: X + (pw - w) / 2, y, w, h: rh, fill: { color: f[0] }, line: { color: f[0] }, fontFace: FH, fontSize: 20, bold: true, color: f[1], align: 'center', valign: 'middle', margin: 0, objectName: 'zt' + i });
              sl.addText([{ text: x.label || '', options: { bold: true, color: T.a1, fontSize: 19, breakLine: !!x.text } }, ...(x.text ? [{ text: x.text, options: { color: T.ink, fontSize: 15 } }] : [])], { x: X + pw + 0.45, y, w: CW - pw - 0.45, h: rh, fontFace: F, valign: 'middle', fit: 'shrink', margin: 0 });
            });
            break;
          }
          case 'milestones': {
            const st = (s.steps || []).slice(0, 6), n = Math.max(1, st.length), gap = 0.25, cw = (CW - gap * (n - 1)) / n;
            sl.addShape(p.ShapeType.line, { x: X, y: 2.05, w: CW, h: 0, line: { color: T.a2, width: 2 } });
            st.forEach((x, i) => {
              const cx = X + i * (cw + gap);
              sl.addShape(p.ShapeType.ellipse, { x: cx + cw / 2 - 0.12, y: 1.93, w: 0.24, h: 0.24, fill: { color: T.a1 }, line: { color: T.bg, width: 2 } });
              sl.addShape(PL, { x: cx, y: 2.4, w: cw, h: Math.min(3.2, bot - 2.6), rectRadius: 0.12, fill: { color: T.panel }, line: { color: T.a2, width: 0.75 }, objectName: 'zt' + i });
              sl.addText(x.label, { x: cx + 0.15, y: 2.55, w: cw - 0.3, h: 0.9, fontFace: FH, fontSize: n > 4 ? 28 : 34, bold: true, color: T.a1 });
              sl.addText(x.text, { x: cx + 0.15, y: 3.5, w: cw - 0.3, h: Math.min(3.2, bot - 2.6) - 1.25, fontFace: F, fontSize: n > 4 ? 15 : 17, color: T.ink, valign: 'top' });
            });
            break;
          }
          case 'cards': {
            const cs = (s.cards || []).slice(0, 6), n = cs.length || 1, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols);
            const gap = 0.3, cw = (CW - gap * (cols - 1)) / cols, top = 1.7, ch = (bot - top - 0.15 - gap * (rows - 1)) / rows;
            cs.forEach((x, i) => {
              const cx = X + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * (ch + gap);
              const dk = gt && i % 2 === 1; // thẻ xen kẽ sáng tối như mẫu giáo trình
              sl.addShape(PL, { x: cx, y: cy, w: cw, h: ch, rectRadius: 0.12, fill: { color: dk ? T.titleBg : T.panel }, line: { color: gt ? T.a2 : NB ? (dang ? T.a1 : T.a2) : T.deco ? T.a2 : T.panel, width: NB || gt ? 1.25 : 0.75 }, objectName: 'zt' + i });
              if (gt) sl.addText(String(i + 1).padStart(2, '0'), { shape: p.ShapeType.ellipse, x: cx + 0.25, y: cy + 0.16, w: 0.5, h: 0.5, fill: { color: T.a2 }, line: { color: T.a2 }, fontFace: FH, fontSize: 13, bold: true, color: T.titleBg, align: 'center', valign: 'middle', margin: 0 });
              else sl.addText(String(i + 1).padStart(2, '0'), { x: cx + 0.25, y: cy + 0.18, w: 1, h: 0.45, fontFace: FH, fontSize: 16, bold: true, color: T.a1, margin: 0 });
              sl.addText(x.title, { x: cx + 0.25, y: cy + 0.75, w: cw - 0.5, h: 0.55, fontFace: FH, fontSize: 19, bold: true, color: gt ? (dk ? T.titleInk : T.a1) : T.deco || dang || lua || T.motif === 'giay' ? T.a1 : NB ? T.a2 : T.ink, margin: 0, valign: 'top', fit: 'shrink' });
              sl.addText(x.text, { x: cx + 0.25, y: cy + 1.35, w: cw - 0.5, h: Math.max(0.5, ch - 1.5), fit: 'shrink', fontFace: F, fontSize: NB ? (n > 4 ? 16 : 19) : n > 4 ? 15 : 18, color: dk ? T.bg : T.ink, margin: 0, valign: 'top' });
            });
            break;
          }
          case 'parts': {
            const it = (s.bullets || []).slice(0, 8), n = it.length || 1, cols = n > 5 ? 2 : 1, rows = Math.ceil(n / cols);
            const gap = 0.22, top = 1.75, bw = (CW - 0.4 * (cols - 1)) / cols, bh = Math.min(0.95, (bot - top - gap * (rows - 1)) / rows);
            it.forEach((t, i) => {
              const bx = X + Math.floor(i / rows) * (bw + 0.4), by = top + (i % rows) * (bh + gap);
              sl.addShape(PR, { x: bx, y: by, w: bw, h: bh, fill: { color: dang ? T.titleBg : T.panel }, line: { color: dang ? 'F3C13A' : NB ? T.a2 : T.panel, width: NB ? 1 : 0.75 }, shadow: { type: 'outer', blur: 3, offset: 2, angle: 90, color: '000000', opacity: 0.25 }, objectName: 'zt' + i });
              sl.addText(SO(t, i, s.arabic), { x: bx, y: by, w: 1.0, h: bh, fontFace: FH, fontSize: 24, bold: true, color: dang ? 'FFD95A' : T.a1, align: 'center', valign: 'middle', margin: 0 });
              sl.addShape(p.ShapeType.line, { x: bx + 1.0, y: by + bh * 0.22, w: 0, h: bh * 0.56, line: { color: dang ? 'FFD95A' : T.a1, width: 1 } });
              sl.addText(t, { x: bx + 1.2, y: by, w: bw - 1.35, h: bh, fontFace: F, fontSize: cols > 1 ? 17 : 19, bold: true, color: dang ? 'FFF6DD' : T.ink, valign: 'middle', fit: 'shrink', margin: 0 });
            });
            break;
          }
          case 'point': {
            const aw = 3.3, grp = ['left', 'right'].map(k => s[k]).filter(g => g && ((g.bullets || []).length || g.heading));
            sl.addShape(PL, { x: X, y: 1.75, w: aw, h: bot - 1.95, rectRadius: 0.15, fill: { color: army ? (T.bg === 'FFF8E7' ? '8E1B1B' : 'A3161F') : dang ? T.titleBg : lua ? T.panel : T.a2 }, line: { color: lua ? T.a2 : 'F5C542', width: 2 }, objectName: 'zt0' });
            sl.addText(s.point || '', { x: X + 0.2, y: 1.95, w: aw - 0.4, h: bot - 2.35, fontFace: FH, fontSize: 24, bold: true, color: 'FFF8E6', align: 'center', valign: 'middle', fit: 'shrink' });
            const runs = grp.length ? grp.flatMap(g => [
              ...(g.heading ? [{ text: '* ' + g.heading, options: { bold: true, italic: true, color: army || dang ? T.a1 : T.a2, fontSize: 20, breakLine: true, paraSpaceBefore: 6 } }] : []),
              ...(g.bullets || []).map(b => ({ text: b, options: { bullet: { indent: 16 }, paraSpaceAfter: 6, breakLine: true } }))
            ]) : bl(s.bullets);
            if (runs.length) delete runs[runs.length - 1].options.breakLine;
            sl.addText(runs, { x: X + aw + 0.35, y: 1.75, w: CW - aw - 0.35, h: bot - 1.95, fontFace: F, fontSize: 18, color: T.ink, valign: 'top', fit: 'shrink', objectName: 'zt1' });
            break;
          }
          case 'qa':
            sl.addShape(PL, { x: X, y: 1.8, w: CW, h: 1.75, rectRadius: 0.15, fill: { color: T.panel }, line: { color: T.a1, width: 1.25 }, objectName: 'zt0' });
            sl.addShape(p.ShapeType.ellipse, { x: X + 0.3, y: 2.22, w: 0.9, h: 0.9, fill: { color: army || lua ? 'D7262E' : NB ? T.a1 : T.a2 }, line: { color: 'F5C542', width: 1.5 } });
            sl.addText('?', { x: X + 0.3, y: 2.22, w: 0.9, h: 0.9, fontFace: FH, fontSize: 32, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
            sl.addText(s.quiz?.q || '', { x: X + 1.45, y: 1.85, w: CW - 1.7, h: 1.65, fontFace: F, fontSize: 24, bold: true, color: T.ink, valign: 'middle', fit: 'shrink' });
            sl.addText([{ text: 'Trả lời: ', options: { bold: true, color: T.a1 } }, { text: s.quiz?.a || '', options: { color: T.ink } }], { x: X, y: 3.85, w: CW, h: bot - 4.0, fontFace: F, fontSize: 22, valign: 'top', fit: 'shrink', objectName: 'zt1' });
            break;
          case 'title': case 'closing': case 'section':
            sl.addShape(p.ShapeType.rect, { x: X, y: 2.1, w: 1.2, h: 0.09, fill: { color: T.deco ? T.a2 : T.a1 }, line: { color: T.deco ? T.a2 : T.a1 } });
            if (drawn && pic) CW = 7.3;
            sl.addText(s.title, { x: X, y: 2.35, w: CW, h: 1.6, objectName: '!!tieude', fontFace: FH, fontSize: s.layout === 'section' || CW < 8 ? 36 : 44, bold: true, color: T.deco ? T.a1 : ink, valign: 'top', fit: 'shrink' });
            // Tiêu đề một dòng thì kéo phần dưới lên cho liền khối
            const up = (s.title || '').length * (CW < 8 ? 36 : 44) * 0.56 < CW * 72 ? 0.65 : 0;
            if (s.subtitle) sl.addText(s.subtitle, { x: X, y: 4.0 - up, w: CW, h: 0.8, fontFace: F, fontSize: 20, color: ink, valign: 'top', fit: 'shrink' });
            if ((s.bullets || []).length) sl.addText(bl(s.bullets), { x: X, y: (s.subtitle ? 4.9 : 4.1) - up, w: CW, h: 1.8, fontFace: F, fontSize: 16, color: ink, valign: 'top' });
            break;
          case 'two-col':
            for (const [k, x] of [['left', X], ['right', X + CW / 2 + 0.2]]) {
              const dk = gt && k === 'left'; // cột trái nền tối như mẫu giáo trình
              sl.addShape(PR, { x, y: 1.7, w: CW / 2 - 0.2, h: bot - 1.9, fill: { color: dk ? T.titleBg : T.panel }, line: { color: NB || gt ? T.a2 : T.panel, width: 1 }, objectName: k === 'left' ? 'zt0' : 'zt1' });
              sl.addText(s[k]?.heading || '', { x: x + 0.3, y: 1.9, w: CW / 2 - 0.8, h: 0.6, fontFace: F, fontSize: 20, bold: true, color: dk ? T.titleInk : gt ? T.a1 : k === 'left' && !army && !dang && !lua && T.motif !== 'giay' ? T.a2 : T.a1 });
              sl.addText(bl(s[k]?.bullets), { x: x + 0.3, y: 2.6, w: CW / 2 - 0.8, h: bot - 3.0, fontFace: F, fontSize: NB ? 20 : 18, color: dk ? T.bg : T.ink, valign: 'top', fit: 'shrink' });
            }
            break;
          case 'stat': {
            const fr = s.stat?.from, val = String(s.stat?.value || ''), fz = Math.min(110, Math.floor(CW * 72 / Math.max(1, (val + (fr ? fr + '—→' : '')).length * 0.78)));
            sl.addText([...(fr ? [{ text: String(fr), options: { color: T.muted } }, { text: ' → ', options: { color: T.ink, fontSize: Math.round(fz * 0.6) } }] : []), { text: val, options: { color: T.a1 } }], { x: X, y: 2.0, w: CW, h: 2.2, fontFace: F, fontSize: fz, bold: true, valign: 'middle' });
            sl.addText(s.stat?.label || '', { x: X, y: 4.2, w: CW, h: 1.25, fontFace: F, fontSize: side ? 20 : 26, color: T.ink, valign: 'top', fit: 'shrink' });
            sl.addText(s.stat?.context || '', { x: X, y: 5.5, w: CW, h: 0.6, fontFace: F, fontSize: side ? 15 : 18, color: T.muted, valign: 'top', fit: 'shrink' });
            break;
          }
          case 'quote':
            if (NB) {
              sl.addShape(PL, { x: X, y: 1.5, w: CW - (side ? 0.2 : 0), h: 4.8, rectRadius: 0.12, fill: { color: T.panel }, line: { color: 'F3C13A', width: 2 } });
              sl.addText('“' + (s.quote?.text || '') + '”', { x: X + 0.45, y: 1.75, w: CW - 1.1, h: 3.5, fontFace: F, fontSize: side ? 26 : 30, italic: true, bold: true, color: T.ink, valign: 'middle', fit: 'shrink', margin: 0 });
              if (s.quote?.by) sl.addText(s.quote.by, { x: X + 0.45, y: 5.4, w: CW - 1.1, h: 0.6, fontFace: F, fontSize: 18, bold: true, color: T.a1, margin: 0, fit: 'shrink' });
              break;
            }
            sl.addText('“', { x: X, y: 0.6, w: 1.5, h: 1.6, fontFace: 'Cambria', fontSize: 120, color: T.a1 });
            sl.addText(s.quote?.text || '', { x: X + 0.4, y: 1.9, w: CW - 0.8, h: 3.4, fontFace: F, fontSize: 34, italic: true, color: T.ink, valign: 'middle', fit: 'shrink' });
            sl.addText('— ' + (s.quote?.by || ''), { x: X + 0.4, y: 5.5, w: CW - 0.8, h: 0.6, fontFace: F, fontSize: 18, color: T.muted });
            break;
          case 'timeline': {
            const st = s.steps || [], n = Math.max(1, st.length), gw = CW / n;
            sl.addShape(p.ShapeType.line, { x: X, y: 3.4, w: CW, h: 0, line: { color: T.a2, width: 3 } });
            st.forEach((x, i) => {
              const cx = X + gw * i + gw / 2;
              sl.addShape(p.ShapeType.ellipse, { x: cx - 0.17, y: 3.23, w: 0.34, h: 0.34, fill: { color: i === n - 1 ? T.a1 : T.a2 }, line: { color: T.bg, width: 2 } });
              sl.addText(x.label, { x: cx - gw / 2 + 0.05, y: 2.4, w: gw - 0.1, h: 0.6, fontFace: F, fontSize: 18, bold: true, color: T.ink, align: 'center', objectName: 'zt' + i });
              sl.addText(x.text, { x: cx - gw / 2 + 0.05, y: 3.85, w: gw - 0.1, h: 1.6, fontFace: F, fontSize: 15, color: T.muted, align: 'center', valign: 'top', objectName: `zt${i}b` });
            });
            break;
          }
          case 'chart': {
            const ch = s.chart, side = (s.bullets || []).length, cw = side ? CW * 0.64 : CW;
            const type = ch.type === 'pie' ? p.ChartType.pie : ch.type === 'line' ? p.ChartType.line : p.ChartType.bar;
            const mx = Math.max(...ch.values);
            const opts = { x: X, y: 1.6, w: cw, h: bot - 1.6, showTitle: !!ch.title, title: ch.title, titleFontFace: F, titleFontSize: 14, titleColor: T.muted,
              catAxisLabelColor: T.ink, valAxisLabelColor: T.muted, catAxisLabelFontFace: F, valAxisLabelFontFace: F, valGridLine: { color: T.panel, size: 1 },
              showValue: ch.type !== 'line', dataLabelColor: T.ink, dataLabelFontSize: 12, legendFontFace: F };
            if (ch.type === 'pie') Object.assign(opts, { chartColors: [T.a2, T.a1, T.muted, T.ink, '9BBBD8', 'E08A8F'], showLegend: true, legendPos: 'r', showPercent: true, showValue: false, legendColor: T.ink });
            else if (ch.type === 'line') Object.assign(opts, { chartColors: [T.a2], lineSize: 3, lineDataSymbolSize: 9 });
            else Object.assign(opts, { barDir: 'col', barGapWidthPct: 60, chartColors: ch.values.map(v => v === mx ? T.a1 : T.a2) });
            sl.addChart(type, [{ name: ch.title || 'Dữ liệu', labels: ch.labels, values: ch.values }], opts);
            if (side) sl.addText(bl(s.bullets), { x: X + cw + 0.3, y: 2.0, w: CW - cw - 0.3, h: 4.5, fontFace: F, fontSize: 18, color: T.ink, valign: 'top' });
            break;
          }
          default:
            sl.addText(bl(s.bullets), { x: X + 0.25, y: 1.7, w: CW - 0.25, h: bot - 1.7, fontFace: F, fontSize: 22, color: T.ink, valign: 'top', fit: 'shrink' });
        }
        if (take) sl.addText(s.takeaway, { x: X, y: bot + 0.1, w: CW, h: 0.55, fontFace: F, fontSize: 15, bold: true, color: T.ink, fill: { color: dang ? 'F8CF5B' : T.panel }, margin: 8, valign: 'middle', fit: 'shrink' });
        const cite = !['intro', 'title', 'section'].includes(s.layout) && (s.sources || []).length ? Cite.text(s.sources) : '';
        if (cite) sl.addText('Nguồn: ' + cite, { x: X, y: 6.98, w: CW, h: 0.38, fontFace: F, fontSize: 10, color: cover || (NB && s.layout === 'quote') ? T.titleInk : T.muted, fit: 'shrink', ...(NB && cover ? { align: 'center' } : {}) });
        if (s.notes) sl.addNotes(s.notes);
      }
      const blob = await this.animatePPTX(await p.write({ outputType: 'arraybuffer' }), d.transition || 'fade', music ? { vol: nbm.music.vol ?? 0.6, dur: nbm.music.dur || 0 } : null, { speed: SPEED[d.speed] || 1, lua: lua && T, slides: pages.map(({ s, open, next, door, end }, i) => open ? { open: true, trans: 'none' } : door ? { still: true, trans: end ? 'khep' : 'none' } : ({ trans: next ? 'morph' : pages[i - 1]?.door ? (d.opening === 'trong' ? 'split' : 'cua') : pages[i - 1]?.open ? 'fade' : s.trans || '', still: s.layout === 'map', way: Phim.way(d.slides.indexOf(s)), zoom: !!s.zoom && Zoom.PP.includes(s.layout) })) });
      await saveFile((d.title || 'bai-trinh-chieu').replace(/[\\/:*?"<>|]/g, '').slice(0, 80) + '.pptx', blob);
    } catch (e) { toast('Xuất PPTX lỗi: ' + e.message, 'err'); }
    finally { App.busy(false); }
  },
  /* Gắn chuyển cảnh và hiệu ứng xuất hiện lần lượt (Fade, tự chạy) vào từng slide của file PowerPoint */
  async animatePPTX(buf, all, audio = null, plan = {}) {
    const type = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    if (!window.JSZip) return new Blob([buf], { type });
    const zip = await JSZip.loadAsync(buf);
    const v = plan.speed || 1, KIND = { fade: ['<p:fade/>', 700], wipe: ['<p:wipe dir="l"/>', 900], slide: ['<p:push dir="l"/>', 800], cover: ['<p:cover dir="l"/>', 900], split: ['<p:split orient="vert" dir="out"/>', 1100], cua: ['<p14:doors dir="vert"/>', 1600], khep: ['<p:split orient="vert" dir="in"/>', 1500], phu: ['<p15:prstTrans prst="curtains"/>', 2200, 1], lat: ['<p15:prstTrans prst="peelOff"/>', 1500, 1], zoom: ['<p:zoom/>', 800] };
    // Rèm, bóc trang (PowerPoint 2013 trở lên) và cánh cửa (2010 trở lên): bản cũ hơn tự thay bằng hiệu ứng gần giống
    const tx = k => { const [x, ms, p15] = KIND[k] || []; if (!x) return ''; const fb = p15 ? '<p:fade/>' : x.startsWith('<p14') ? '<p:split orient="vert" dir="out"/>' : x; return `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"${p15 ? ' xmlns:p15="http://schemas.microsoft.com/office/powerpoint/2012/main" Requires="p15"' : ' Requires="p14"'}><p:transition spd="slow" p14:dur="${Math.round(ms * v)}">${x}</p:transition></mc:Choice><mc:Fallback><p:transition spd="slow">${fb}</p:transition></mc:Fallback></mc:AlternateContent>`; };
    // Biến hình: PowerPoint ghép các hình trùng tên bắt đầu bằng "!!" giữa hai slide; bản cũ không có Morph thì dùng Mờ dần
    const mo = ms => '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159"><p:transition spd="slow" p14:dur="' + Math.round(ms * v) + '" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"><p159:morph option="byObject"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>';
    // Máy quay lia: hiệu ứng Pan của PowerPoint, nền đứng yên còn nội dung trượt
    const pan = dir => `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" Requires="p14"><p:transition spd="slow" p14:dur="${Math.round(1100 * v)}"><p14:pan dir="${dir}"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="slow"><p:push dir="${dir}"/></p:transition></mc:Fallback></mc:AlternateContent>`;
    const names = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
    const more = [];
    for (const n of names) {
      let x = await zip.file(n).async('string');
      if (/<p:timing|<p:transition/.test(x)) continue;
      if (plan.lua) x = Phim.metal(x, plan.lua);
      const me = plan.slides?.[names.indexOf(n)] || {}, trans = me.trans || all, wipe = trans === 'wipe';
      // Hiệu ứng Pan tự ghép các hình trùng tên "!!" rồi biến hình chồng lên nhau; bỏ dấu để cả khung trượt liền một khối
      if (trans === 'lia' && !me.still) x = x.replace(/ name="!!(?=(tieude|dai|hinh|vach)")/g, ' name="');
      // Lia máy và ảnh nhiều điểm: nội dung đi cùng khung hình nên không cho hiện lẻ từng phần
      const ids = me.still || me.open || (trans === 'lia' && n !== names[0]) ? [] : [...x.matchAll(/<p:sp>[\s\S]*?<\/p:sp>/g)].map(m => m[0])
        .filter(sp => !/<a:t>Nguồn:/.test(sp) && !(trans === 'morph' && /<p:cNvPr [^>]*name="!!/.test(sp))).map(sp => (sp.match(/<p:cNvPr id="(\d+)"/) || [])[1]).filter(Boolean);
      // Nhạc Suno nằm trên slide 1: tự phát khi mở bài, lặp lại, chạy xuyên suốt mọi slide.
      // pptxgenjs ghi nhầm âm thanh thành videoFile và trùng id với hình khác: sửa lại thành audioFile với id riêng.
      let aud = null;
      if (audio && n === names[0]) {
        const pic = [...x.matchAll(/<p:pic>[\s\S]*?<\/p:pic>/g)].map(m => m[0]).find(pc => /ppaction:\/\/media/.test(pc));
        if (pic) {
          aud = '900';
          x = x.replace(pic, pic.replace(/<p:cNvPr id="\d+"/, `<p:cNvPr id="${aud}"`).replace('<a:videoFile ', '<a:audioFile '));
          const rn = n.replace('slides/', 'slides/_rels/') + '.rels', rf = zip.file(rn);
          if (rf) zip.file(rn, (await rf.async('string')).replace(/(<Relationship[^>]*?)relationships\/video("[^>]*?Target="[^"]*\.(?:mp3|m4a|wav)")/g, '$1relationships/audio$2')
            .replace(/(<Relationship[^>]*?Target="[^"]*\.(?:mp3|m4a|wav)"[^>]*?)relationships\/video"/g, '$1relationships/audio"'));
        }
      }
      let id = 4, step = 0;
      const gap = Math.round(Math.min(260, 3200 / Math.max(1, ids.length)) * v);
      const mo0 = me.open ? Phim.pptTiming(x, () => ++id, v) : null;
      const eff = mo0 ? mo0.eff : ids.map(sp => {
        const delay = step; step += gap;
        return `<p:par><p:cTn id="${++id}" presetID="${wipe ? 22 : 10}" presetClass="entr" presetSubtype="${wipe ? 8 : 0}" fill="hold" grpId="0" nodeType="withEffect"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>` +
          `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>` +
          `<p:animEffect transition="in" filter="${wipe ? 'wipe(left)' : 'fade'}"><p:cBhvr><p:cTn id="${++id}" dur="${Math.round(700 * v)}"/><p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>`;
      }).join('');
      const play = aud ? `<p:par><p:cTn id="${++id}" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="withEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="${++id}" dur="${audio.dur || 180000}" fill="hold"/><p:tgtEl><p:spTgt spid="${aud}"/></p:tgtEl></p:cBhvr></p:cmd></p:childTnLst></p:cTn></p:par>` : '';
      const media = aud ? `<p:audio><p:cMediaNode vol="${Math.round((audio.vol ?? 0.6) * 100000)}" numSld="999" showWhenStopped="0"><p:cTn id="${++id}" repeatCount="indefinite" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:endCondLst><p:cond evt="onStopAudio" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn><p:tgtEl><p:spTgt spid="${aud}"/></p:tgtEl></p:cMediaNode></p:audio>` : '';
      const timing = ids.length || aud || mo0 ? `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>` +
        `<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${play}${eff}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>` +
        `</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>${media}</p:childTnLst></p:cTn></p:par></p:tnLst>` +
        (mo0 ? `<p:bldLst>${mo0.bld}</p:bldLst>` : ids.length ? `<p:bldLst>${ids.map(sp => `<p:bldP spid="${sp}" grpId="0" animBg="1"/>`).join('')}</p:bldLst>` : '') + '</p:timing>' : '';
      const put = (doc, add) => doc.includes('</p:clrMapOvr>') ? doc.replace('</p:clrMapOvr>', () => '</p:clrMapOvr>' + add) : doc.replace(/<p:extLst>|<\/p:sld>/, m => add + m);
      // Slide có thu phóng: toàn cảnh → từng ý → toàn cảnh, nối bằng Morph
      const z = me.zoom ? Zoom.states(x, n.match(/\d+/)[0]) : null; if (z) { x = z.base; more.push([n, [...z.list, z.base].map(y => put(y, mo(1100)))]); }
      zip.file(n, put(x, (mo0 ? `<p:transition spd="slow" advTm="${mo0.adv}"/>` : trans === 'morph' ? mo(me.still ? 1500 : 1200) : trans === 'lia' ? pan(me.way || 'l') : tx(trans)) + timing));
    }
    for (const [n, pages] of more) await Zoom.insert(zip, n, pages);
    return zip.generateAsync({ type: 'blob', mimeType: type });
  }
};

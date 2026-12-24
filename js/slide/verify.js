/* Phong cách theo loại văn bản, trích dẫn có trang, và agent kiểm định đối chiếu slide với tài liệu gốc. */

/* Mỗi loại văn bản có cách dựng riêng: giao diện, trình tự nội dung, bố cục nên dùng, từ khoá tìm cảm hứng thiết kế */
const GENRES = {
  /* Rút ra từ 14 bộ bài giảng chính trị / báo cáo viên mẫu của người dùng: cấu trúc giáo án quân đội,
     đánh số La Mã cho phần, "Một là, Hai là…" cho luận điểm, "* Cơ sở xuất phát / * Nội dung",
     slide hỏi – đáp để tương tác, phần "Trách nhiệm" đánh số, kết luận; nền xanh quân đội, đỏ, vàng kim. */
  military: { name: 'Giáo dục chính trị – quân đội', theme: 'army', trans: 'morph',
    words: 'quân_đội chiến_sĩ bộ_đội quốc_phòng đơn_vị quân_nhân sĩ_quan chỉ_huy chính_trị_viên báo_cáo_viên giáo_dục_chính_trị bài_giảng huấn_luyện trung_đoàn sư_đoàn tiểu_đoàn đại_đội bảo_vệ_tổ_quốc nghị_quyết cán_bộ đảng_viên tổ_chức_đảng chiến_đấu',
    style: 'theo cấu trúc bài giảng chính trị quân đội: phần lớn đánh số La Mã (I, II, III), mục con 1., 2.; các luận điểm song song "Một là…, Hai là…" mỗi luận điểm một slide "point" (nhóm "Cơ sở xuất phát" và "Nội dung" nếu tài liệu có); xen slide "qa" hỏi – đáp để tương tác (câu hỏi gợi mở, câu trả lời lấy nguyên văn tài liệu); phần trách nhiệm, nhiệm vụ, giải pháp dùng "parts" đánh số 1, 2, 3; kết luận khái quát',
    struct: 'slide 1 "intro": kicker là loại bài ("BÀI GIẢNG CHÍNH TRỊ" hoặc "CHUYÊN ĐỀ"), title là TÊN BÀI viết hoa, keywords là tên các phần lớn; nếu tài liệu có mục đích, yêu cầu / đối tượng / phương pháp / thời gian / tài liệu thì slide 2 "parts" tiêu đề "Ý ĐỊNH BÀI GIẢNG" liệt kê đúng các mục có trong tài liệu (không thêm mục tài liệu không có), đặt "agenda": true; tiếp theo slide "parts" tiêu đề "NỘI DUNG BÀI GIẢNG" (hoặc "NỘI DUNG BÁO CÁO") liệt kê các phần I, II, III theo đúng đề mục, "agenda": true; mỗi phần lớn mở bằng "section" có tiền tố số La Mã (vd "I. TRUYỀN THỐNG…"); trong phần: luận điểm "Một là…" → "point", nội dung trình bày → "bullets" hoặc "cards", mốc lịch sử → "milestones", câu nói của lãnh tụ, văn kiện → "quote" nguyên văn, mỗi phần nên có một slide "qa"; phần trách nhiệm/nhiệm vụ → "parts" với "arabic": true; slide cuối "closing" tiêu đề "KẾT LUẬN"',
    inspire: 'vietnam army political lecture green red gold presentation' },
  history: { name: 'Lịch sử', theme: 'heritage', trans: 'fade',
    words: 'năm thế kỷ cách mạng kháng chiến triều đại đại hội chiến thắng khởi nghĩa thực dân thời kỳ giai đoạn sự kiện lịch sử',
    style: 'đi theo trình tự thời gian; mỗi giai đoạn: bối cảnh → diễn biến → kết quả → ý nghĩa; dùng "milestones" cho chuỗi mốc năm, "quote" cho văn kiện tiêu biểu, "two-col" cho nguyên nhân/kết quả',
    inspire: 'vintage black gold history presentation design' },
  ideology: { name: 'Chính trị – tư tưởng', theme: 'nghiquyet', trans: 'morph',
    words: 'tư tưởng chủ nghĩa đảng nhân dân độc lập dân tộc cách mạng hồ chí minh xã hội chủ nghĩa đạo đức đoàn kết quan điểm',
    style: 'cơ sở hình thành → nội dung cốt lõi (mỗi luận điểm một slide) → giá trị → vận dụng hiện nay; trích nguyên văn câu nói tiêu biểu bằng "quote"; tránh suy diễn ngoài văn bản',
    inspire: 'red gold elegant presentation slide design' },
  philosophy: { name: 'Triết học – lý luận', theme: 'parchment', trans: 'fade',
    words: 'triết học vật chất ý thức biện chứng phạm trù quy luật phương pháp luận nhận thức thế giới quan duy vật duy tâm khái niệm',
    style: 'định nghĩa → nội dung, tính chất → mối quan hệ → ý nghĩa phương pháp luận; dùng "two-col" để đối chiếu cặp phạm trù, "quote" cho định nghĩa kinh điển, giữ nguyên thuật ngữ',
    inspire: 'philosophy academic minimal parchment slide design' },
  culture: { name: 'Văn hoá – di sản – du lịch', theme: 'heritage', trans: 'fade',
    words: 'di sản kiến trúc lăng cung điện du lịch văn hoá lễ hội unesco cố đô danh thắng ẩm thực truyền thống',
    style: 'giới thiệu → lịch sử hình thành → các công trình/giá trị tiêu biểu (dùng "cards") → bảo tồn, phát huy; nhiều mốc dùng "milestones"',
    inspire: 'heritage culture travel luxury presentation design' },
  business: { name: 'Kinh doanh – báo cáo', theme: 'swiss', trans: 'slide',
    words: 'doanh thu lợi nhuận khách hàng thị trường chiến lược chi phí kpi tăng trưởng dự án ngân sách cửa hàng',
    style: 'kết luận trước (kim tự tháp): thông điệp chính → bằng chứng số liệu ("stat", "chart") → phương án → rủi ro → việc cần làm',
    inspire: 'swiss minimal business pitch deck design' },
  science: { name: 'Khoa học – kỹ thuật', theme: 'night', trans: 'slide',
    words: 'thuật toán dữ liệu hệ thống mô hình thí nghiệm công nghệ phương pháp kết quả nghiên cứu phân tích kỹ thuật',
    style: 'vấn đề → mục tiêu → phương pháp (dùng "timeline" cho quy trình) → kết quả ("chart", "stat") → thảo luận → kết luận',
    inspire: 'tech science dark presentation slide design' }
};

const Style = {
  detect(nb) {
    const text = ' ' + fold(nb.sources.filter(s => s.on).map(s => s.text).join(' ').slice(0, 200000)) + ' ';
    let best = 'business', top = 0;
    for (const [k, g] of Object.entries(GENRES)) {
      // Từ ghép viết nối bằng "_" (vd quân_đội) được đếm như cụm từ và nặng gấp 3 vì đặc trưng hơn từ đơn
      const score = fold(g.words).split(' ').reduce((a, w) => a + (text.split(' ' + w.replace(/_/g, ' ')).length - 1) * (w.includes('_') ? 3 : 1), 0);
      if (score > top) { top = score; best = k; }
    }
    return best;
  }
};

/* ---------- Trích dẫn: mã đoạn → tên tài liệu và số trang ---------- */
const Cite = {
  index(nb) {
    const m = new Map();
    for (const s of nb.sources) {
      let pos = 0;
      for (const c of s.chunks) {
        const at = s.text.indexOf(c.text.slice(0, 40), pos); if (at >= 0) pos = at;
        const before = s.text.slice(0, Math.max(0, at) + c.text.length);
        const marks = [...before.matchAll(/\[(Trang|Slide) (\d+)\]/g)];
        const mk = marks[marks.length - 1];
        m.set(c.id, { s, c, unit: mk ? (mk[1] === 'Trang' ? 'tr.' : 'slide') : '', page: mk ? +mk[2] : 0 });
      }
    }
    return m;
  },
  text(ids, nb = App.nb()) {
    if (!ids?.length || !nb) return '';
    const idx = this.cache?.nb === nb && this.cache.n === nb.sources.length ? this.cache.m : (this.cache = { nb, n: nb.sources.length, m: this.index(nb) }).m;
    const groups = new Map();
    for (const id of ids) {
      const r = idx.get(id); if (!r) continue;
      const name = r.s.name.replace(/\.[^.]+$/, '').slice(0, 48);
      if (!groups.has(name)) groups.set(name, { unit: r.unit, pages: new Set() });
      if (r.page) groups.get(name).pages.add(r.page);
    }
    return [...groups].map(([n, g]) => g.pages.size ? `${n} (${g.unit} ${[...g.pages].sort((a, b) => a - b).join(', ')})` : n).join('; ');
  }
};

/* ---------- Agent kiểm định ---------- */
const Verify = {
  words(t) { return fold(String(t || '')).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)); },
  nums(t) { return (fold(String(t || '')).replace(/(\d)[.,](?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)?/g) || []).filter(n => n.replace(/\D/g, '').length > 1); },
  /* Tỉ lệ từ của câu có trong đoạn nguồn: thấp nghĩa là câu chữ không dựa trên tài liệu */
  /* Tiếng Việt: từng âm tiết (sao, năm, công…) gặp ở đâu cũng có, nên chấm cả cặp âm tiết liền nhau */
  pairs(t) { const w = fold(String(t || '')).split(/[^a-z0-9]+/).filter(Boolean); return w.slice(1).map((x, i) => w[i] + '_' + x); },
  support(text, ctx) {
    const w = this.words(text); if (!w.length) return 1;
    const uni = w.filter(x => ctx.set.has(x)).length / w.length;
    const p = this.pairs(text); if (p.length < 2) return uni;
    ctx.pairs ||= new Set(this.pairs(ctx.raw));
    return (uni + p.filter(x => ctx.pairs.has(x)).length / p.length) / 2;
  },
  ctx(ids, nb, idx) {
    const parts = (ids || []).map(id => idx.get(id)?.c.text).filter(Boolean);
    const raw = parts.length ? parts.join('\n') : nb.sources.filter(s => s.on).map(s => s.text).join('\n');
    const f = fold(raw);
    return { raw, flat: ' ' + f.replace(/(\d)[.,](?=\d{3}\b)/g, '$1').replace(/[^a-z0-9.,]+/g, ' ') + ' ', set: new Set(this.words(raw)), cited: parts.length > 0 };
  },
  units(s) {
    const u = [];
    for (const b of s.bullets || []) u.push(['Ý', b, 0.5]);
    for (const k of ['left', 'right']) for (const b of s[k]?.bullets || []) u.push(['Ý', b, 0.5]);
    for (const x of s.steps || []) u.push(['Mốc', `${x.label} ${x.text}`, 0.5]);
    for (const x of s.cards || []) u.push(['Thẻ', `${x.title} ${x.text}`, 0.5]);
    if (s.layout === 'qa' && s.quiz?.a) u.push(['Trả lời', s.quiz.a, 0.5]);
    if (s.layout === 'point' && s.point) u.push(['Luận điểm', s.point.replace(/^(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s+là,?\s*/i, ''), 0.34]);
    if (s.stat?.value) u.push(['Số liệu', `${s.stat.from ? s.stat.from + ' ' : ''}${s.stat.value} ${s.stat.label || ''}`, 0.5]);
    if (s.takeaway) u.push(['Câu chốt', s.takeaway, 0.34]);
    return u;
  },
  strings(s) {
    const out = [];
    const walk = o => { if (o == null) return; if (typeof o === 'string') out.push(o); else if (typeof o === 'object') Object.values(o).forEach(walk); };
    walk({ ...s, sources: null, fit: null, img: null }); return out;
  },
  /* Kiểm tra trên máy, không cần AI: trích dẫn, số liệu, trích nguyên văn, mức bám tài liệu, lỗi phông, độ dài */
  local(deck, nb) {
    const idx = Cite.index(nb), issues = [];
    deck.slides.forEach((s, i) => {
      const n = i + 1, add = (kind, text) => issues.push({ slide: n, kind, text });
      for (const t of this.strings(s)) if (BADCH.test(t)) { add('font', `Ký tự lỗi phông trong “${t.slice(0, 40)}”`); break; }
      if (legacyVN(this.strings(s).join(' '))) add('font', 'Chữ gõ bằng bảng mã cũ, sẽ hiện sai dấu');
      if (['intro', 'title', 'section'].includes(s.layout) || s.agenda) return;
      const bad = (s.sources || []).filter(id => !idx.has(id));
      if (bad.length) add('cite', `Mã nguồn không tồn tại: ${bad.join(', ')}`);
      s.sources = (s.sources || []).filter(id => idx.has(id));
      if (s.layout === 'closing') return;
      if (!s.sources.length) {
        const txt = this.units(s).map(u => u[1]).join(' ') + ' ' + (s.quote?.text || '') + ' ' + s.title;
        const hits = search(nb, txt, 3).map(r => r.c.id);
        if (hits.length && this.support(txt, this.ctx(hits, nb, idx)) >= 0.6) s.sources = hits.slice(0, 2);
        else add('cite', 'Slide nội dung chưa có trích dẫn nguồn');
      }
      const ctx = this.ctx(s.sources, nb, idx);
      const allNums = [...this.units(s).map(u => u[1]), s.title, ...(s.chart?.values || []).map(String)].flatMap(t => this.nums(t));
      const miss = [...new Set(allNums)].filter(x => !ctx.flat.includes(' ' + x + ' ') && !ctx.flat.includes(' ' + x + '.') && !ctx.flat.includes(' ' + x + ','));
      if (miss.length) add('num', `Số/mốc không có trong đoạn được trích: ${miss.slice(0, 5).join(', ')}`);
      if (s.quote?.text) {
        const q = fold(s.quote.text).replace(/[^a-z0-9]+/g, ' ').trim();
        if (q && !fold(ctx.raw).replace(/[^a-z0-9]+/g, ' ').includes(q)) add('quote', 'Lời trích không đúng nguyên văn tài liệu');
      }
      for (const [k, t, min] of this.units(s)) {
        const sup = this.support(t, ctx);
        if (sup < min) add('fact', `${k} ít căn cứ trong tài liệu (${Math.round(sup * 100)}% từ khớp): “${t.slice(0, 70)}”`);
        if (t.split(/\s+/).length > 26) add('style', `${k} quá dài: “${t.slice(0, 50)}…”`);
      }
      if ((s.bullets || []).length > 5) add('style', 'Quá 5 ý trên một slide');
      // Văn phong chính luận: khẩu ngữ, cảm thán, ngôi "tôi", viết hoa sai (nhắc, không chặn xuất file)
      if (typeof VANPHONG !== 'undefined') { const v = VANPHONG.lint(this.strings({ ...s, quote: null }).join(' \n ')); if (v.length) add('style', 'Văn phong: ' + v.join('; ')); }
    });
    return issues;
  },
  /* Kiểm tra câu trả lời của AI: mã trích dẫn có thật, con số có trong đoạn được dẫn, câu chữ có căn cứ */
  answer(text, nb) {
    const idx = Cite.index(nb), bad = []; let cites = 0;
    for (const line of String(text).split(/\n+|(?<=\])\s+(?=[A-ZÀ-Ỹ])/u)) {
      const ids = [...new Set([...line.matchAll(/S\d+-\d+/g)].map(m => m[0]))]; if (!ids.length) continue;
      cites += ids.length;
      const miss = ids.filter(i => !idx.has(i)); if (miss.length) { bad.push(`Mã ${miss.join(', ')} không có trong tài liệu`); continue; }
      const plain = line.replace(/\[[^\]]*S\d+-\d+[^\]]*\]/g, ' ').replace(/[*_#|>`]/g, ' '), c = this.ctx(ids, nb, idx);
      const n = [...new Set(this.nums(plain))].filter(x => !c.flat.includes(' ' + x)); if (n.length) bad.push(`Con số ${n.join(', ')} không thấy trong đoạn ${ids.join(', ')}`);
      else if (this.words(plain).length > 5 && this.support(plain, c) < .22) bad.push(`Câu “${plain.trim().slice(0, 80)}…” chưa khớp đoạn ${ids.join(', ')}`);
    }
    if (!cites && text.length > 260 && !/không (có|tìm thấy|đề cập|nêu)/i.test(text)) bad.push('Câu trả lời chưa dẫn đoạn nào trong tài liệu');
    return { cites, bad };
  },
  /* Sửa câu trả lời theo lỗi đã phát hiện; chỉ nhận bản sửa khi ít lỗi hơn bản cũ */
  // Người soát là AI khác với người viết (ghế 1)
  async revise(text, task, ctx, nb, signal) {
    const a = this.answer(text, nb); if (!a.bad.length || AI.mode === 'offline') return { text, ...a, fixed: 0 };
    const out = await AI.ask(`Bản nháp dưới đây có chỗ chưa khớp tài liệu. Viết lại bản hoàn chỉnh, chỉ dùng thông tin trong TÀI LIỆU; con số, tên riêng, mốc thời gian đúng nguyên văn; mỗi khẳng định kèm mã đoạn [Sx-y] chứa đúng thông tin đó; phép tính tự suy ra thì nói rõ là tính từ số nào; ý không có căn cứ thì bỏ. Giữ giọng văn và cấu trúc, không nhắc tới việc sửa.
YÊU CẦU GỐC: ${task}
LỖI CẦN SỬA: ${a.bad.join(' | ')}
BẢN NHÁP:
${text}

TÀI LIỆU:
${ctx}`, { tier: 'deep', signal, seat: 1 });
    const b = this.answer(out, nb);
    return out.trim() && b.bad.length < a.bad.length ? { text: out, ...b, fixed: a.bad.length - b.bad.length } : { text, ...a, fixed: 0 };
  },
  blocking: ['cite', 'num', 'quote', 'fact', 'font', 'fit'],
  /* Đo chữ tràn bằng cách vẽ thật từng slide; tự thu nhỏ chữ 2 nấc trước khi báo lỗi */
  async fit(deck) {
    await loadFonts(deck.theme);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;visibility:hidden;pointer-events:none';
    document.body.append(box);
    const over = s => {
      box.innerHTML = Deck.render(s, deck.theme);
      const sl = box.querySelector('.sl'), r = sl.getBoundingClientRect();
      return [...sl.querySelectorAll('h1,h2,h3,li,p,q,b,span:not(.ch):not(.w)')].some(e => {
        if (e.closest('.hx-em,.hx-rays,.hx-glow')) return false;
        const q = e.getBoundingClientRect(); return q.height && (q.bottom > r.bottom - 2 || q.right > r.right + 1);
      });
    };
    const issues = [];
    try {
      deck.slides.forEach((s, i) => {
        s.fit = 0;
        while (over(s) && s.fit < 2) s.fit++;
        if (over(s)) issues.push({ slide: i + 1, kind: 'fit', text: 'Chữ tràn khỏi slide, cần rút gọn' });
        if (!s.fit) delete s.fit;
      });
    } finally { box.remove(); }
    return issues;
  },
  /* Lọc ghi chép bước 2: bỏ ý không có căn cứ trong đoạn được trích */
  notes(sections, nb) {
    const idx = Cite.index(nb); let kept = 0, dropped = 0;
    for (const sec of sections) {
      sec.points = (sec.points || []).filter(p => {
        const ids = (p.sources || []).map(x => String(x).replace(/[\[\]]/g, '')).filter(id => idx.has(id));
        const c = ids.length && this.ctx(ids, nb, idx);
        const ok = ids.length && this.support(p.text, c) >= 0.45 && this.nums(p.text).every(n => c.flat.includes(' ' + n));
        ok ? kept++ : dropped++; p.sources = ids; return ok;
      });
      for (const k of ['dates', 'numbers', 'quotes']) sec[k] = (sec[k] || []).filter(x => {
        const ids = [String(x.source || '').replace(/[\[\]]/g, '')].filter(id => idx.has(id)); if (!ids.length) return false;
        const c = this.ctx(ids, nb, idx);
        if (k === 'quotes') return fold(c.raw).replace(/[^a-z0-9]+/g, ' ').includes(fold(x.text || '').replace(/[^a-z0-9]+/g, ' ').trim());
        return this.nums(x.when || x.value || '').every(n => c.flat.includes(n));
      });
    }
    return { kept, dropped };
  },
  /* Dàn ý có phủ đủ và đúng thứ tự các phần của tài liệu không */
  outline(outline, sections) {
    const heads = []; const seen = new Set();
    for (const s of sections) { const k = fold(s.heading || '').trim(); if (k && !seen.has(k)) { seen.add(k); heads.push(s.heading); } }
    const slides = (outline.slides || []).map(s => new Set(this.words(`${s.title} ${s.purpose || ''} ${(s.from || []).join(' ')}`)));
    const pos = heads.map(h => { const w = this.words(h); return w.length ? slides.findIndex(set => w.filter(x => set.has(x)).length / w.length >= 0.5) : 0; });
    const missing = heads.filter((h, i) => pos[i] < 0);
    let disorder = 0, last = -1;
    for (const p of pos) if (p >= 0) { if (p < last) disorder++; last = Math.max(last, p); }
    return { heads: heads.length, missing, disorder };
  },
  /* Agent sửa: chỉ dùng câu chữ của đoạn nguồn, không có căn cứ thì xoá */
  async repair(deck, nb, issues, schema) {
    const idx = Cite.index(nb), by = new Map();
    for (const x of issues) { if (!by.has(x.slide)) by.set(x.slide, []); by.get(x.slide).push(x.text); }
    const items = [...by].map(([n, list]) => {
      const s = deck.slides[n - 1];
      const ids = [...new Set([...(s.sources || []), ...search(nb, this.units(s).map(u => u[1]).join(' ') + ' ' + s.title, 3).map(r => r.c.id)])].slice(0, 5);
      return { n, slide: s, issues: list, passages: ids.map(id => `[${id}] ${idx.get(id)?.c.text || ''}`) };
    });
    const out = await AI.json(`Bạn là AGENT KIỂM ĐỊNH của bộ slide. Sửa từng slide dưới đây cho hết các lỗi được nêu.
Nguyên tắc bắt buộc: chỉ dùng thông tin trong "passages"; diễn đạt sát câu chữ của tài liệu; số liệu, mốc thời gian, tên riêng, thuật ngữ và lời trích phải đúng nguyên văn; ý nào không tìm thấy căn cứ thì XOÁ, không được bịa hay suy diễn; "sources" ghi đúng mã đoạn đã dùng; lỗi "Chữ tràn" thì rút gọn câu, bớt ý; giữ nguyên bố cục và vị trí slide.
Trả về JSON: {"slides":[{"n":số thứ tự, ...toàn bộ trường của slide theo định dạng ${schema}}]}

CÁC SLIDE CẦN SỬA: ${JSON.stringify(items)}`, { tier: 'deep' });
    let fixed = 0;
    for (const s of out.slides || []) {
      const n = +s.n; if (!(n >= 1 && n <= deck.slides.length) || !s.title) continue;
      delete s.n; const pic = deck.slides[n - 1].img; deck.slides[n - 1] = Deck.clean({ slides: [s] }, deck.theme).slides[0]; if (pic) deck.slides[n - 1].img = pic; fixed++;
    }
    return fixed;
  },
  /* Vòng kiểm định cuối: kiểm tra → sửa → kiểm tra lại (tối đa 2 vòng) */
  async run(deck, nb, log, schema) {
    let issues = [];
    for (let round = 1; round <= 3; round++) {
      issues = [...this.local(deck, nb), ...await this.fit(deck)];
      const block = issues.filter(x => this.blocking.includes(x.kind));
      log(`Vòng ${round}: ${block.length ? block.length + ' lỗi cần sửa ở ' + new Set(block.map(x => x.slide)).size + ' slide' : 'không còn lỗi'}`, !block.length);
      if (!block.length || round === 3 || AI.mode === 'offline') break;
      App.busyMsg(`Agent kiểm định · vòng ${round}: sửa ${new Set(block.map(x => x.slide)).size} slide chưa khớp tài liệu…`);
      try { await this.repair(deck, nb, block, schema); } catch (e) { log('Không sửa tự động được: ' + e.message, false); break; }
    }
    deck.checks = deck.slides.map((s, i) => {
      const mine = issues.filter(x => x.slide === i + 1 && this.blocking.includes(x.kind));
      return { slide: i + 1, ok: !mine.length, note: mine.length ? mine.map(x => x.text).join(' · ') : 'Khớp tài liệu, đủ trích dẫn' };
    });
    return issues;
  }
};

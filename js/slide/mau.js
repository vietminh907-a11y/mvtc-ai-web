/* MVTC AI – Dạng bài, cách lập dàn ý, phối màu và kiểm tra định dạng.
   Rút ra từ các bộ slide mẫu của người dùng (quán triệt nghị quyết, bài giảng chính trị, tuyên truyền pháp luật, chương trình hành động)
   và cách đặt đề mục, dẫn dắt trên báo Quân đội nhân dân. Chỉ học cấu trúc, không giữ tên người, đơn vị hay câu chữ của mẫu. */
const MAU = {
  PLANS: {
    nghiquyet: { name: 'Quán triệt nghị quyết, chỉ thị', theme: 'nghiquyet', min: 7,
      words: 'nghi_quyet quan_triet chi_thi ket_luan_so ban_chap_hanh_trung_uong bo_chinh_tri nq_tw dai_hoi_dang nhung_van_de_moi cot_loi muc_tieu quan_diem_chi_dao nhiem_ky',
      outline: 'Bìa (QUÁN TRIỆT… + tên nghị quyết + cơ quan ban hành) → Kết cấu chuyên đề (các PHẦN I, II, III…) → một câu trích tiêu biểu của văn kiện → PHẦN I: vị trí, vai trò, sự cần thiết ban hành → PHẦN II: quan điểm và những vấn đề mới, cốt lõi → PHẦN III: mục tiêu, chỉ tiêu, nhiệm vụ, giải pháp → PHẦN IV: tổ chức thực hiện, liên hệ trách nhiệm (cấp ủy, chỉ huy; đội ngũ cán bộ; chiến sĩ) → Kết luận → Trân trọng cảm ơn',
      struct: 'slide 1 "intro": kicker "QUÁN TRIỆT" hoặc "CHUYÊN ĐỀ", title là tên nghị quyết viết gọn, subtitle là phần "về…"; slide 2 "parts" tiêu đề "KẾT CẤU CHUYÊN ĐỀ", "agenda": true, liệt kê các phần; mỗi phần mở bằng "section" có title "PHẦN I: …" và subtitle là một câu khái quát lấy từ tài liệu; trong phần dùng "cards" (2-4 vấn đề, mỗi thẻ một ý đậm và một câu giải thích), "two-col" để so nội dung cũ và điểm mới, "stat" cho chỉ tiêu, "quote" cho nguyên văn nghị quyết; phần tổ chức thực hiện tách theo đối tượng bằng "cards" hoặc "parts"; slide cuối "closing"' },
    baigiang: { name: 'Bài giảng chính trị', theme: 'army', min: 7,
      words: 'bai_giang giao_duc_chinh_tri ha_si_quan binh_si chien_si_moi y_dinh_bai_giang muc_dich_yeu_cau doi_tuong len_lop phuong_phap thoi_gian dia_diem huong_dan_thao_luan bo_doi quan_nhan dieu_lenh tac_phong',
      outline: 'Bìa (BÀI GIẢNG CHÍNH TRỊ + tên bài) → Ý ĐỊNH BÀI GIẢNG (I. Mục đích, yêu cầu; II. Nội dung, trọng tâm; III. Đối tượng; IV. Phương pháp; V. Thời gian; VI. Địa điểm; VII. Tài liệu; chỉ nêu mục có trong tài liệu) → Mở đầu: đặt vấn đề → các phần I, II, III; mỗi mục mở bằng câu hỏi gợi mở rồi trả lời "Một là… Hai là…" → Liên hệ, trách nhiệm của quân nhân → Kết luận → Hướng dẫn thảo luận, ôn tập', struct: '' },
    tuyentruyen: { name: 'Tuyên truyền pháp luật, bầu cử', theme: 'hoinghi', min: 7,
      words: 'bo_luat luat_so theo_luat bau_cu cu_tri hien_phap phap_luat dieu_khoan nghi_dinh quoc_hoi hoi_dong_nhan_dan dai_bieu quy_dinh nghia_vu quyen tuyen_truyen',
      outline: 'Bìa → Vì sao cần biết (ý nghĩa) → Những quy định chính (mỗi slide một câu hỏi người nghe hay thắc mắc, ghi rõ Điều, Luật) → Mốc thời gian, con số cần nhớ → Việc được làm và không được làm → Trách nhiệm của mỗi người → Kết luận',
      struct: 'slide 1 "intro"; slide 2 "parts" tiêu đề "NỘI DUNG", "agenda": true; mỗi phần lớn mở bằng "section"; quy định dùng "cards" (3-4 thẻ, tiêu đề thẻ 2-5 từ) hoặc "qa"; con số, tỉ lệ dùng "stat" hoặc "chart"; mốc thời hạn dùng "milestones" hoặc "timeline"; được làm và không được làm dùng "two-col"; mỗi quy định ghi đúng Điều, Luật như tài liệu; slide cuối "closing"' },
    kehoach: { name: 'Chương trình hành động, kế hoạch', theme: 'hoinghi', min: 8,
      words: 'chuong_trinh_hanh_dong ke_hoach chi_tieu nhiem_vu_trong_tam to_chuc_thuc_hien phan_cong tien_do lo_trinh co_quan_chu_tri phoi_hop nhom_nhiem_vu giai_phap_dot_pha hoan_thanh_truoc',
      outline: 'Bìa → Căn cứ, bối cảnh → Quan điểm, mục tiêu (con số lớn) → Các nhóm nhiệm vụ (ghi số lượng trong ngoặc, ví dụ "(18 nhiệm vụ)") → Khâu đột phá → Lộ trình → Tổ chức thực hiện: cơ quan chủ trì, phối hợp, thời hạn → Kết luận',
      struct: 'slide 1 "intro"; slide 2 "parts" "agenda": true; mục tiêu dùng "stat" hoặc "cards"; nhóm nhiệm vụ dùng "parts" hoặc "cards", số lượng ghi trong ngoặc nếu tài liệu có; lộ trình dùng "timeline"; phân công dùng "two-col" hoặc "cards" (cơ quan chủ trì | việc, thời hạn); slide cuối "closing"' },
    tongket: { name: 'Báo cáo sơ kết, tổng kết', theme: 'armylight', min: 8,
      words: 'so_ket tong_ket ket_qua_dat_duoc uu_diem han_che khuyet_diem nguyen_nhan bai_hoc_kinh_nghiem phuong_huong thi_dua khen_thuong sau_thang nam_qua danh_gia_chung',
      outline: 'Bìa → Đặc điểm tình hình → Kết quả đạt được (số liệu trước, nhận định sau) → Hạn chế, nguyên nhân → Bài học kinh nghiệm → Phương hướng, nhiệm vụ: "Một là… Hai là…" → Kiến nghị, đề xuất → Kết luận',
      struct: 'slide 1 "intro"; slide 2 "parts" "agenda": true; kết quả dùng "stat", "chart", "cards"; hạn chế và nguyên nhân dùng "two-col"; bài học và phương hướng dùng "parts" hoặc "point" đánh số "Một là", "Hai là"; slide cuối "closing"' }
  },
  CIVIC: ['military', 'ideology', 'history'],
  civic(nb, d) { return this.CIVIC.includes(d?.genre) || !!d?.plan || this.CIVIC.includes(Style.detect(nb)); },
  /* Nhận dạng dạng bài theo cụm từ trong tài liệu và yêu cầu; không đủ rõ thì để theo thể loại */
  pick(nb, opt = {}) {
    if (opt.plan && opt.plan !== 'auto') return this.PLANS[opt.plan] ? opt.plan : '';
    const civic = this.CIVIC.includes(opt.genre), f = t => ' ' + fold(String(t || '')).replace(/[^a-z0-9]+/g, ' ') + ' ';
    const body = f(nb.sources.filter(s => s.on).map(s => s.text).join(' ').slice(0, 120000)), head = f([opt.req, opt.purpose, opt.focus, ...nb.sources.filter(s => s.on).map(s => s.name + ' ' + s.text.slice(0, 400))].join(' '));
    const cnt = (t, w) => t.split(' ' + w.replace(/_/g, ' ') + ' ').length - 1;
    const r = Object.entries(this.PLANS).map(([k, p]) => [k, p.words.split(' ').reduce((a, w) => a + Math.min(6, cnt(body, w)) + cnt(head, w) * 4, 0)]).sort((a, b) => b[1] - a[1])[0];
    return r[1] >= this.PLANS[r[0]].min * (civic ? 1 : 3) ? r[0] : '';
  },

  /* ---------- Quy tắc đưa cho AI ---------- */
  write: `CÁCH VIẾT SLIDE (rút từ bộ mẫu):
- Một slide một luận điểm. Tiêu đề là khẳng định hoặc tên mục, tối đa 12 từ, không chấm cuối. Thứ bậc đề mục thống nhất: PHẦN I → 1. → a).
- Mỗi khối: một dòng đậm nêu ý, một câu ngắn giải thích. 3-4 khối là vừa, thân slide dưới 75 từ; phần diễn giải đưa vào "notes".
- Các ý song song mở đầu cùng kiểu từ (cùng là động từ: "Quán triệt…", "Nâng cao…", "Đẩy mạnh…") và cùng kiểu dấu cuối.
- Luận điểm đánh số bằng chữ thì liền mạch: Một là, Hai là, Ba là. Nhiều nhiệm vụ thì ghi số lượng trong ngoặc nếu tài liệu có.
- Mở phần bằng "section"; hết phần có câu chuyển ý trong "notes".`,
  dang: `NỘI DUNG VỀ ĐẢNG, NHÀ NƯỚC, QUÂN ĐỘI:
- Văn phong như báo Quân đội nhân dân: tiêu đề nêu trọn ý, có thể theo mẫu "Đơn vị: việc làm" ("…: Đổi mới tư duy, nâng cao chất lượng…"); câu đầu trả lời ai, việc gì, khi nào; nêu chủ trương trước, dẫn chứng sau; động từ chắc, cụ thể: quán triệt, phát huy, củng cố, tăng cường, gắn kết chặt chẽ, chủ động. Không dùng lời quảng cáo, câu cảm thán, từ lóng, so sánh phóng đại.
- Ghi đủ và đúng chức vụ trước họ tên, thêm "đồng chí" khi gọi; chức vụ, họ tên chỉ lấy từ tài liệu, không tự nhớ. Chủ tịch Hồ Chí Minh lần sau gọi là "Người" hoặc "Bác".
- Văn kiện ghi loại, số, ngày, cơ quan ban hành: "Nghị quyết số 44-NQ/TW, ngày 24-11-2023 của Ban Chấp hành Trung ương Đảng khóa XIII". Ngày viết dd-mm-yyyy, tháng viết "tháng 4-2025". Chỉ ghi số hiệu có trong tài liệu.
- Tên cơ quan, tổ chức viết đủ ở lần đầu; trên slide không viết QĐNDVN, ĐCSVN, CNXH, BCHTW.
- Cờ Đảng đặt bên trái, Quốc kỳ bên phải theo hướng người xem. Không để chữ hay hình đè lên cờ, Quốc huy, ảnh Bác. Không bóp méo, đổi màu cờ.
- Không vẽ bản đồ Việt Nam bằng AI; nếu dùng ảnh bản đồ thì phải đủ quần đảo Hoàng Sa, Trường Sa.
- Không đưa lên slide thông tin về quân số, phiên hiệu, vị trí đóng quân, vũ khí nếu tài liệu ghi mức mật; gặp chữ "Mật", "Lưu hành nội bộ" thì nhắc người dùng.`,
  mau: `PHỐI MÀU: một màu chủ đạo (khoảng 60-70%), một màu phụ, một màu nhấn; không quá 3 màu ngoài đen, trắng. Cùng loại thông tin thì cùng màu ở mọi slide. Không chữ vàng trên nền sáng, không chữ đỏ trên nền xanh hay ngược lại, không cầu vồng, tím neon, hiệu ứng phát sáng, bóng đổ dày, clip-art, GIF.
- Nghị quyết, đại hội, học tập Bác: nghiquyet (kem, đỏ sẫm, vàng). Pháp luật, bầu cử, hành chính, kế hoạch: hoinghi (kem, xanh than, đỏ). Bài giảng, huấn luyện, truyền thống đơn vị: army hoặc armylight. Lịch sử: heritage, lacquer. Kinh doanh, kỹ thuật: swiss, plate, night. Bài giảng lý luận, triết học, giáo trình nhiều phần cần mạch rõ: oliu (ô liu, vàng) hoặc dodo (đỏ đô, kem): thẻ tiêu đề, chấm mục lục, chương có số La Mã lớn. Khái niệm có tầng bậc (cốt lõi tới biểu hiện) dùng bố cục "thap". Bài chính luận, phân tích đường lối, phương hướng cần trang trọng mà dễ đọc: giaydo (giấy kem trên nền đỏ, hoa sen) đi với chuyển cảnh phu. Khai mạc, đại hội, lễ kỷ niệm, thi báo cáo viên cần ấn tượng: luado (lụa đỏ, chữ ánh kim) đi với chuyển cảnh lia.
- Người dùng nêu màu thì theo, nhưng giữ chữ đọc rõ; màu họ xin bị lòe loẹt thì giảm độ chói và nói một câu vì sao.
CHUYỂN CẢNH: cả bài một kiểu, "morph" (biến hình) hoặc "fade"; "wipe" khi nội dung đi theo từng bước. Không mỗi slide một kiểu.`,
  linh: `VẼ QUÂN NHÂN VIỆT NAM phải đúng, trang nghiêm: người thẳng, mắt nhìn thẳng, quần áo cài đủ cúc, mũ ngay ngắn, không râu, không tóc dài, không cười cợt, không tạo dáng. Mũ có quân hiệu tròn viền vàng, nền đỏ, sao vàng năm cánh, hai bông lúa vàng. Chiến sĩ: mũ cứng xanh ô liu có vành tròn, áo dài tay xanh ô liu hai túi ngực, cấp hiệu nền be viền đỏ, dây lưng nâu khoá vàng có sao. Sĩ quan Lục quân: mũ kê-pi đỉnh ô liu sẫm, thành đỏ, lưỡi trai đen, dây vàng; áo khoác ô liu sẫm ve chữ V, bốn túi, sơ mi trắng, cà vạt cùng màu áo, ve áo đỏ, cấp hiệu nền vàng viền đỏ. Chào: tay phải, năm ngón khép thẳng, đầu ngón giữa chạm vành mũ bên phải, cánh tay trên ngang vai. Không vẽ quân phục, mũ, huy hiệu nước khác; không chĩa súng vào người xem. Không vẽ Quốc huy, bản đồ, chân dung lãnh đạo.`,
  dan: `LẬP DÀN BÀI VÀ TRIỂN KHAI Ý:
- Được hỏi ý định, dàn bài, bố cục: trả lời bằng dàn ý đánh số I → 1. → a), mỗi mục một dòng kèm số slide và bố cục định dùng, nêu thông điệp chính và trọng tâm; hỏi một câu "dựng theo dàn này không?" rồi dừng, chưa sửa slide. (Riêng câu trả lời này được dài hơn 3 câu.)
- Được bảo triển khai, mở rộng một ý: tra tài liệu trước, rồi làm theo thứ tự luận điểm → căn cứ (văn kiện, số liệu, sự kiện) → phân tích → liên hệ đơn vị, trách nhiệm cá nhân. Ý dài thì tách thành 2-3 slide liền nhau bằng add_slide, không nhồi vào một slide; phần giảng giải để ở "notes".
- Thiếu căn cứ trong tài liệu thì nói rõ đang thiếu gì và đề nghị người dùng thêm, không tự nghĩ ra.`,
  rules(nb, d) {
    const p = this.PLANS[d?.plan], c = this.civic(nb, d);
    return [this.write, this.dan, this.mau, ...(c ? [this.dang, VANPHONG.rules] : []), `DÀN Ý MẪU${p ? ` cho bài này (${p.name}): ${p.outline}` : ': ' + Object.values(this.PLANS).map(x => `${x.name}: ${x.outline}`).join('\n')}`].join('\n\n');
  },

  /* ---------- Kiểm tra định dạng (chạy trên máy, không cần AI) ---------- */
  ABBR: { 'QĐNDVN': 'Quân đội nhân dân Việt Nam', 'QĐND': 'Quân đội nhân dân', 'ĐCSVN': 'Đảng Cộng sản Việt Nam', 'CNXH': 'chủ nghĩa xã hội', 'XHCN': 'xã hội chủ nghĩa', 'BCHTW': 'Ban Chấp hành Trung ương', 'BCT': 'Bộ Chính trị', 'QUTW': 'Quân ủy Trung ương', 'BQP': 'Bộ Quốc phòng', 'TCCT': 'Tổng cục Chính trị', 'HSQ-BS': 'hạ sĩ quan - binh sĩ', 'HSQ': 'hạ sĩ quan', 'TTHCM': 'tư tưởng Hồ Chí Minh', 'ĐVTN': 'đoàn viên, thanh niên', 'CB,CS': 'cán bộ, chiến sĩ' },
  ORD: ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'],
  tidy(t) {
    return t.replace(/[ \t]{2,}/g, ' ').replace(/ +([,.;:!?…%)\]”])/g, (m, c, i, s) => c === '%' ? m : c).replace(/([(\[“]) +/g, '$1')
      .replace(/([,;])(?=\p{L})/gu, '$1 ').replace(/([:!?])(?=\p{Lu})/gu, '$1 ').replace(/(\p{Ll}{2})\.(?=\p{Lu}\p{Ll})/gu, '$1. ').replace(/([!?])\1+/g, '$1').replace(/\.{3,}/g, '…').replace(/(?<=\p{L}) -(?=\p{L})|(?<=\p{L})- (?=\p{L})/gu, ' - ').trim();
  },
  /* Duyệt mọi chữ hiện trên slide, trừ lời trích nguyên văn, mã nguồn và hình */
  each(s, fn) {
    const go = (o, path) => { for (const k of Object.keys(o)) { if (['sources', 'layout', 'img', 'fit', 'chart', 'agenda', 'arabic', 'quote'].includes(k)) continue; const v = o[k]; if (typeof v === 'string') o[k] = fn(v, path + k); else if (v && typeof v === 'object') go(v, path + (Array.isArray(o) ? '' : k + '.')); } };
    go(s, '');
  },
  /* fix = true: sửa luôn các lỗi trình bày không đụng tới câu chữ. Trả về { fixed, notes } */
  format(d, fix = false) {
    const notes = [], add = (slide, text) => notes.push({ slide, text }); let fixed = 0;
    const all = JSON.stringify(d.slides), slash = (all.match(/\b\d{1,2}\/\d{1,2}\/(?:19|20)\d\d\b/g) || []).length, dash = (all.match(/\b\d{1,2}-\d{1,2}-(?:19|20)\d\d\b/g) || []).length;
    const mix = slash && dash, civic = !!d.plan || this.CIVIC.includes(d.genre), seenAb = new Set(), titles = new Map(); let runL = '', run = 0;
    d.slides.forEach((s, i) => {
      const n = i + 1, o = fix ? s : clone(s), cover = COVERS.includes(s.layout); let c = 0;
      this.each(o, (t, k) => {
        let v = this.tidy(t); if (/^title$/.test(k)) v = v.replace(/(?<!\.)\.$/, '');
        if (mix && k !== 'notes') v = v.replace(/\b(\d{1,2})\/(\d{1,2})\/((?:19|20)\d\d)\b/g, '$1-$2-$3');
        if (v !== t) c++; return v;
      });
      for (const g of [o, o.left, o.right]) if ((g?.bullets || []).length > 1) {
        // Các ý trên cùng một slide kết thúc giống nhau
        const e = g.bullets.map(b => /(?<!\.)[.;]$/.test(b)); if (e.some(Boolean) && e.some(x => !x)) { g.bullets = g.bullets.map(b => b.replace(/(?<!\.)[.;]$/, '')); c++; }
      }
      if (c) { fixed += c; if (!fix) add(n, `${c} chỗ khoảng trắng, dấu câu hoặc kiểu ngày chưa thống nhất`); }
      const vis = Verify.strings({ ...o, notes: null }), txt = vis.join(' '), w = (txt.match(/\S+/g) || []).length, tw = (o.title || '').split(/\s+/).length;
      if (tw > 14) add(n, `Tiêu đề ${tw} từ, nên dưới 12`);
      if (!cover && w > 95) add(n, `${w} từ trên slide, nên dưới 75; chuyển phần diễn giải sang ghi chú`);
      if ((o.bullets || []).length > 5 && o.layout !== 'parts') add(n, `${o.bullets.length} ý trên một slide, nên tách làm hai`);
      if (/\p{Lu}{2,}(?:\s+\p{Lu}{2,}){11,}/u.test([...(o.bullets || []), ...(o.cards || []).map(x => x.text)].join(' · '))) add(n, 'Thân slide viết hoa cả câu dài, khó đọc');
      for (const ab of Object.keys(this.ABBR)) if (civic && !seenAb.has(ab) && new RegExp(`(^|[^\\p{L}\\d/-])${ab}(?![\\p{L}\\d/-])`, 'u').test(txt)) { seenAb.add(ab); add(n, `Viết tắt “${ab}”, nên ghi đủ “${this.ABBR[ab]}”`); }
      const key = fold(o.title || ''); if (!cover && key && titles.has(key)) add(n, `Trùng tiêu đề với slide ${titles.get(key)}`); else titles.set(key, n);
      if (o.layout === runL) run++; else { runL = o.layout; run = 1; } if (run === 4 && !['milestones'].includes(o.layout)) add(n, `Bốn slide liền cùng bố cục “${LAYOUTS[o.layout]}”, nên đổi một slide`);
    });
    // "Một là, Hai là…" phải liền mạch trong mỗi phần
    let want = 0, part = -1, pn = 0; const R = { I: 1, V: 5, X: 10 }, roman = t => [...t].reduce((a, c, i) => a + (R[c] < (R[t[i + 1]] || 0) ? -R[c] : R[c]), 0);
    d.slides.forEach((s, i) => {
      if (s.layout === 'section') { want = 0; const m = (s.title || '').match(/^(?:PHẦN\s+)?([IVX]+)\s*[.:]/i); if (m) { const v = roman(m[1].toUpperCase()); if (pn && v !== pn + 1) add(i + 1, `Số phần nhảy từ ${pn} sang ${v}`); pn = v; } }
      for (const t of [s.point, s.title, ...(s.bullets || []), ...(s.cards || []).flatMap(x => [x.title, x.text]), ...['left', 'right'].flatMap(k => s[k]?.bullets || [])]) {
        const m = String(t || '').match(/^(\p{L}+) là[,:\s]/u), k = m ? this.ORD.indexOf(m[1].toLowerCase()) : -1; if (k < 0) continue;
        if (k === 0 || k === want - 1) want = k + 1; else { if (k !== want) add(i + 1, want ? `“${m[1]} là” không nối tiếp “${this.ORD[want - 1][0].toUpperCase() + this.ORD[want - 1].slice(1)} là”` : `“${m[1]} là” nhưng chưa có “Một là”`); want = k + 1; }
      }
    });
    if (d.slides.length >= 8) { if (!d.slides.some(s => s.agenda)) add(0, 'Chưa có slide nêu nội dung chính ở đầu bài'); if (d.slides[d.slides.length - 1].layout !== 'closing') add(0, 'Chưa có slide kết luận'); }
    return { fixed, notes };
  }
};

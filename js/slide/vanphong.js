/* MVTC AI – Văn phong chính luận và chuẩn viết hoa.
   Quy tắc văn phong được rút ra từ cách trình bày các bài chính luận trên báo Quân đội nhân dân
   (chỉ học cấu trúc và cách lập luận, không sao chép câu chữ của bài báo).
   Quy tắc viết hoa theo Phụ lục II, Nghị định 30/2020/NĐ-CP về công tác văn thư. */
const VANPHONG = {
  name: 'Văn phong chính luận (báo Đảng, báo Quân đội)',
  genres: ['military', 'ideology', 'history', 'philosophy'],
  rules: `VĂN PHONG BẮT BUỘC: chính luận cách mạng, khoa học, cụ thể, chặt chẽ, thuyết phục, như bài chính luận trên báo Đảng, báo Quân đội:
- Tiêu đề nêu thẳng luận đề; câu mở đầu nêu vấn đề, ý nghĩa và yêu cầu đặt ra.
- Trình tự lập luận: nhận diện, thực trạng → nguyên nhân → tác hại hoặc ý nghĩa → giải pháp, nhiệm vụ, trách nhiệm.
- Mỗi ý: câu luận điểm đứng trước, dẫn chứng cụ thể đứng sau (số liệu, sự kiện, văn kiện); văn kiện ghi đủ loại, số hiệu, ngày ban hành, cơ quan ban hành như trong tài liệu (vd: Nghị quyết số …-NQ/TW ngày … của Bộ Chính trị); không có trong tài liệu thì không ghi.
- Lời Chủ tịch Hồ Chí Minh, văn kiện của Đảng, văn bản của Nhà nước: trích nguyên văn trong ngoặc kép, đúng như tài liệu.
- Từ ngữ chuẩn mực, khách quan, chính xác về chính trị; không khẩu ngữ, tiếng lóng, từ cảm thán, chữ viết tắt tuỳ tiện, biểu tượng cảm xúc; không dùng ngôi "tôi"; dùng "chúng ta", "Đảng ta", "cán bộ, chiến sĩ", "cơ quan, đơn vị".
- Liệt kê song song, ngăn cách bằng dấu chấm phẩy; dùng các cặp liên kết lập luận: "vừa… vừa…", "đi đôi với", "kết hợp chặt chẽ giữa… với…", "trong đó… là…", "đồng thời".
- Đánh số theo thứ bậc: I, II, III → 1, 2, 3 → a, b, c; các luận điểm song song mở đầu "Một là, …", "Hai là, …".
- Kết luận khẳng định lại luận đề và gắn với nhiệm vụ, trách nhiệm cụ thể của cơ quan, đơn vị, cán bộ, chiến sĩ.
- Viết hoa theo Nghị định 30/2020/NĐ-CP: Đảng Cộng sản Việt Nam, Ban Chấp hành Trung ương, Bộ Chính trị, Ban Bí thư, Quốc hội, Chính phủ, Bộ Quốc phòng, Tổng cục Chính trị, Quân đội nhân dân Việt Nam, Đoàn Thanh niên Cộng sản Hồ Chí Minh, Chủ tịch Hồ Chí Minh, tư tưởng Hồ Chí Minh, chủ nghĩa Mác - Lênin, Tổ quốc, Nhân dân (khi chỉ Nhân dân Việt Nam), Cách mạng tháng Tám, Đại hội XIV của Đảng.`,
  /* Cụm từ cần viết hoa đúng (chỉ sửa chữ hoa/thường, không đổi chữ: lời trích và đối chiếu tài liệu không bị ảnh hưởng) */
  TERMS: [
    'Đảng Cộng sản Việt Nam', 'Đảng Lao động Việt Nam', 'Ban Chấp hành Trung ương', 'Bộ Chính trị', 'Ban Bí thư', 'Ủy ban Kiểm tra Trung ương',
    'Quân ủy Trung ương', 'Đảng ủy Quân sự Trung ương', 'Quốc hội', 'Chính phủ', 'Thủ tướng Chính phủ', 'Bộ Quốc phòng', 'Bộ Công an', 'Bộ Tổng Tham mưu', 'Tổng cục Chính trị',
    'Quân đội nhân dân Việt Nam', 'Công an nhân dân Việt Nam', 'Bộ đội Cụ Hồ', 'Bộ đội Biên phòng', 'Tổ quốc',
    'Đoàn Thanh niên Cộng sản Hồ Chí Minh', 'Đội Thiếu niên Tiền phong Hồ Chí Minh', 'Mặt trận Tổ quốc Việt Nam', 'Hội Liên hiệp Phụ nữ Việt Nam', 'Hội Cựu chiến binh Việt Nam', 'Tổng Liên đoàn Lao động Việt Nam',
    'Chủ tịch Hồ Chí Minh', 'Chủ tịch nước', 'Tổng Bí thư', 'tư tưởng Hồ Chí Minh', 'Bác Hồ', 'chủ nghĩa Mác - Lênin',
    'Cách mạng tháng Tám', 'Tổng tiến công và nổi dậy Xuân Mậu Thân 1968', 'Chiến dịch Điện Biên Phủ', 'Chiến dịch Hồ Chí Minh', 'Tuyên ngôn độc lập',
    'Việt Nam Tuyên truyền Giải phóng quân', 'Việt Nam Dân chủ Cộng hòa', 'Cộng hòa xã hội chủ nghĩa Việt Nam',
    'Đại hội đại biểu toàn quốc', 'Đại hội XII', 'Đại hội XIII', 'Đại hội XIV', 'Đại hội XV', 'Ngày Quốc khánh', 'Ngày thành lập Quân đội nhân dân Việt Nam'
  ],
  _re: null,
  re() {
    if (this._re) return this._re;
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ - /g, '\\s*[-–—]\\s*').replace(/ /g, '\\s+');
    const list = [...this.TERMS].sort((a, b) => b.length - a.length);
    this._re = list.map(t => [new RegExp(`(^|[^\\p{L}])(${esc(t)})(?![\\p{L}])`, 'giu'), t]);
    return this._re;
  },
  /* Sửa viết hoa và dấu gạch nối trong "Mác - Lênin"; trả về [văn bản mới, số chỗ đã sửa] */
  fix(t) {
    if (!t || typeof t !== 'string') return [t, 0];
    let n = 0;
    for (const [re, good] of this.re()) t = t.replace(re, (m, pre, hit) => { if (hit === good) return m; n++; return pre + good; });
    return [t, n];
  },
  /* Áp cho toàn bộ chữ của một slide, trừ lời trích nguyên văn (giữ đúng như tài liệu) */
  fixSlide(s) {
    let n = 0;
    const walk = (o, k) => {
      if (typeof o === 'string') { if (k === 'quote_text') return o; const [v, c] = this.fix(o); n += c; return v; }
      if (Array.isArray(o)) return o.map(x => walk(x));
      if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([kk, v]) => [kk, ['sources', 'layout', 'fit', 'img'].includes(kk) ? v : walk(v, k === 'quote' && kk === 'text' ? 'quote_text' : kk)]));
      return o;
    };
    const r = walk(s); return [r, n];
  },
  /* Từ ngữ không hợp văn phong chính luận: agent kiểm định nhắc (không chặn xuất file) */
  SLANG: ['cực kỳ', 'cực kì', 'siêu', 'khủng', 'đỉnh cao của đỉnh cao', 'xịn', 'chất lừ', 'quá trời', 'vãi', 'ok', 'oke', 'hot', 'trend', 'bá đạo', 'ảo diệu'],
  lint(text) {
    const out = [], f = ' ' + fold(text) + ' ';
    for (const w of this.SLANG) if (f.includes(' ' + fold(w) + ' ')) out.push(`khẩu ngữ “${w}”`);
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text)) out.push('biểu tượng cảm xúc');
    if (/!{2,}|\?{2,}/.test(text)) out.push('dấu cảm thán lặp');
    if (/(^|[\s,.;:])tôi\s/i.test(text)) out.push('ngôi “tôi”');
    const [, n] = this.fix(text); if (n) out.push(`${n} chỗ viết hoa chưa đúng Nghị định 30/2020/NĐ-CP`);
    return out;
  }
};

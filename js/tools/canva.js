/* MVTC AI – Kết nối Canva ngay trong app.
   Khi app mở trong Claude (claude.ai hoặc ứng dụng Claude), trang gọi kết nối Canva của chính người xem
   qua window.claude.use("mcp"): dùng tài khoản Canva của họ, app không bao giờ thấy mật khẩu hay mã truy cập.
   Bộ slide đã qua agent kiểm định được gửi sang Canva dưới dạng dàn ý (giữ nguyên câu chữ và dòng nguồn),
   Canva dựng thành bài thuyết trình chỉnh sửa được. Ngoài Claude (vd. GitHub Pages) thì dùng cách xuất .pptx. */

const Canva = {
  SERVER: 'Canva',
  _ns: null,
  /** Trả về namespace mcp, hoặc null khi trang không chạy trong Claude / không được cấp quyền. */
  ns() {
    if (!this._ns) this._ns = (window.claude && typeof window.claude.use === 'function')
      ? window.claude.use('mcp').catch(() => null) : Promise.resolve(null);
    return this._ns;
  },
  async available() { return !!(await this.ns()); },

  async call(tool, input) {
    const m = await this.ns();
    if (!m) throw { code: 'not_granted', message: '' };
    const r = await m.callTool(this.SERVER, tool, { ...input, user_intent: input.user_intent || 'Tạo bài thuyết trình Canva từ slide MVTC AI' });
    return r.payload;
  },

  /** Câu báo lỗi theo từng mã lỗi; với lệnh tạo, lỗi mơ hồ có thể vẫn đã tạo trên Canva. */
  explain(e, write) {
    const c = e?.code;
    if (c === 'not_granted' || c === 'capability_disabled' || c === 'capability_removed') return 'Kết nối Canva chỉ chạy khi mở MVTC AI trong Claude. Hãy dùng “Tải .pptx” rồi nhập vào Canva.';
    if (c === 'held_export') return e.message || 'Kết nối Canva không dùng được cho bản app này. Hãy dùng “Tải .pptx”.';
    if (c === 'server_not_connected') return 'Canva chưa được kết nối. Vào claude.ai → Cài đặt → Kết nối (Connectors) để thêm Canva, rồi thử lại.';
    if (c === 'needs_reauth') return 'Kết nối Canva đã hết hạn. Kết nối lại Canva trong claude.ai → Cài đặt → Kết nối.';
    if (c === 'selection_required') return 'Bạn có nhiều kết nối Canva. Hãy chọn một kết nối khi Claude hỏi, rồi thử lại.';
    if (c === 'approval_required' || c === 'consent_required') return 'Cần bạn cho phép app dùng Canva. Bấm lại nút và chọn Cho phép khi Claude hỏi.';
    if (c === 'not_in_manifest' || c === 'blocked_by_policy') return 'Canva không được phép dùng trong app này với tài khoản hiện tại.';
    if (c === 'tool_error') return 'Canva báo lỗi: ' + String(e.message || '').slice(0, 200);
    if (write) return 'Không nhận được trả lời từ Canva. Thiết kế có thể đã được tạo: hãy kiểm tra mục Thiết kế gần đây trong Canva trước khi bấm lại.';
    return 'Canva tạm thời không trả lời. Thử lại sau ít phút.';
  },

  async brandKits() {
    try { const p = await this.call('list-brand-kits', { limit: 20, user_intent: 'Chọn bộ nhận diện thương hiệu khi gửi slide MVTC AI sang Canva' }); return p?.items || []; }
    catch { return []; }
  },

  /** Dàn ý gửi Canva: nguyên văn từ deck đã kiểm định, mỗi slide kèm dòng nguồn. */
  outline(d, nb) {
    return d.slides.map(s => {
      const desc = [];
      if (s.kicker) desc.push(s.kicker);
      if (s.subtitle) desc.push(s.subtitle);
      if (s.layout === 'stat' && s.stat?.value) desc.push(`Con số chính: ${s.stat.value}${s.stat.label ? ' – ' + s.stat.label : ''}`);
      if (s.layout === 'quote' && s.quote?.text) desc.push(`Trích dẫn nguyên văn: “${s.quote.text}”${s.quote.by ? ' – ' + s.quote.by : ''}`);
      if (s.layout === 'chart' && s.chart?.labels?.length) desc.push(`Biểu đồ ${s.chart.title || ''}: ` + s.chart.labels.map((l, i) => `${l}: ${s.chart.values[i]}${s.chart.unit ? (/^[%°]/.test(s.chart.unit) ? '' : ' ') + s.chart.unit : ''}`).join('; '));
      if (s.layout === 'point' && s.point) desc.push('Luận điểm (khung đỏ bên trái): ' + s.point);
      if (s.layout === 'qa' && s.quiz?.q) desc.push(`Slide hỏi – đáp. Câu hỏi: ${s.quiz.q} | Trả lời (hiện sau): ${s.quiz.a || ''}`);
      if (s.layout === 'parts') desc.push(`Danh mục đánh số ${s.arabic ? '1, 2, 3' : 'La Mã I, II, III'}, mỗi mục một thanh ngang`);
      if (s.takeaway) desc.push('Ý chốt: ' + s.takeaway);
      if ((s.sources || []).length) desc.push('Nguồn: ' + Cite.text(s.sources, nb));
      const pts = [
        ...(s.bullets || []).map((b, i) => s.layout === 'parts' ? `${s.arabic ? i + 1 : ROMAN(i)}. ${b}` : b),
        ...[s.left, s.right].filter(Boolean).flatMap(c => (c.bullets || []).map(b => (c.heading ? c.heading + ' – ' : '') + b)),
        ...(s.steps || []).map(x => (x.label ? x.label + ': ' : '') + x.text),
        ...(s.cards || []).map(x => x.title + ': ' + x.text),
        ...(s.layout === 'intro' ? s.keywords || [] : [])
      ].filter(Boolean).map(x => String(x).slice(0, 300));
      return { title: (s.title || '').slice(0, 150), description: desc.join(' | ').slice(0, 1200), ...(pts.length ? { points: pts.slice(0, 8) } : {}) };
    });
  },

  brief(d) {
    const T = THEMES[d.theme] || THEMES.swiss, G = GENRES[d.genre] || GENRES.business;
    return `Bài thuyết trình tiếng Việt 16:9 "${d.title}", ${d.slides.length} slide, thể loại ${G.name}${d.purpose ? ', mục đích: ' + d.purpose : ''}. ` +
      `Dùng đúng dàn ý kèm theo, đúng thứ tự và số slide. Giữ NGUYÊN VĂN mọi tiêu đề, câu chữ, con số, mốc năm, lời trích và dòng "Nguồn: …" ở chân mỗi slide; ` +
      `không thêm ý, không viết lại câu, không thêm số liệu hay trích dẫn nào khác. Phông có dấu tiếng Việt chuẩn. ` +
      `Phong cách: ${G.inspire}; màu nền #${T.bg}, màu nhấn #${T.a1} và #${T.a2}.`;
  },

  /** Gửi deck sang Canva, chờ Canva dựng xong theo nhịp Canva yêu cầu. onStatus nhận câu trạng thái. */
  async send(d, nb, { kit = '', onStatus = () => {} } = {}) {
    onStatus('Đang gửi dàn ý đã kiểm định sang Canva…');
    const input = { brief: this.brief(d), format: 'Presentation (16:9)', outline: { sections: this.outline(d, nb) }, user_intent: 'Tạo bài thuyết trình Canva từ bộ slide MVTC AI đã kiểm định nguồn' };
    if (kit) input.brand_kit_id = kit;
    let job = await this.call('create-design', input);
    const id = job?.job_id;
    if (!id) throw { code: 'tool_error', message: 'Canva không trả về mã công việc.' };
    const until = Date.now() + 6 * 60 * 1000;
    while (job?.status !== 'completed') {
      if (job?.status === 'failed' || job?.error) throw { code: 'tool_error', message: job?.error?.message || 'Canva không dựng được bài.' };
      if (Date.now() > until) throw { code: 'timeout', message: '' };
      const wait = Math.min(30, Math.max(2, +job?.polling_policy?.wait_seconds || 5));
      onStatus('Canva đang dựng bài thuyết trình… (thường mất 1–3 phút)');
      await new Promise(r => setTimeout(r, wait * 1000));
      try {
        job = await this.call('get-create-design-async-job', { job_id: id, continuation_token: job.continuation_token, user_intent: 'Kiểm tra bài thuyết trình Canva đã dựng xong chưa' });
      } catch (e) { if (!e?.retryable) throw e; }
    }
    const ds = job.design || {};
    const url = [ds.edit_url, ds.url].find(u => typeof u === 'string' && u.startsWith('https://'));
    return { id: ds.id || '', url: url || '', at: Date.now() };
  }
};

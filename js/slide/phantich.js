/* MVTC AI – Phân tích chuyên sâu và logic bài giảng.
   Logic.analyze: AI dựng sơ đồ lập luận của tài liệu trước khi lên dàn ý (luận điểm → căn cứ → lý giải → ý nghĩa), app loại luận điểm không có căn cứ.
   Logic.check:   chạy trên máy, không cần AI: bố cục, dẫn chứng, trình tự, chuyển ý, liên hệ, kết luận, trùng ý, thời gian nói.
   YDo:           đọc ý muốn thiết kế của người dùng (màu, không khí, phông, nhịp chuyển cảnh) và áp vào bài, giữ chữ đọc rõ. */
const Logic = {
  RATE: 150, // tiếng mỗi phút khi giảng, để ước lượng thời gian
  LINK: /tiếp theo|sau đây|chuyển sang|phần (tiếp|sau|tới|hai|ba|bốn|[ivx]+\b|\d)|slide (sau|tiếp)|từ đó|vì vậy|do đó|bởi vậy|trên cơ sở|không chỉ|bên cạnh|cùng với|để (hiểu|làm rõ|thấy|trả lời)|vậy|xuất phát từ|như vậy|câu hỏi (đặt ra|tiếp)|đi vào|bước sang/i,
  body(s) { return !COVERS.includes(s.layout) && !s.agenda; },
  like(a, b) { const x = new Set(Verify.words(a)), y = new Set(Verify.words(b)); if (!x.size || !y.size) return 0; const n = [...x].filter(w => y.has(w)).length; return n / Math.min(x.size, y.size); },
  name: t => String(t || '').replace(/^(phần|chương|mục)\s+[ivx\d]+\s*[.:–-]?\s*|^([ivx]+|\d+)\s*[.)]\s*/i, ''),
  minutes(d) {
    const per = d.slides.map(s => { const w = (s.notes || '').match(/\S+/g)?.length || 0; return w ? Math.max(.25, w / this.RATE) : COVERS.includes(s.layout) || s.agenda ? .3 : .8; });
    return { per, total: per.reduce((a, b) => a + b, 0) };
  },
  /* Trả về các mục kiểm tra { k: tên mục, ok, text, slides } */
  check(d, nb) {
    const S = d.slides, out = [], put = (k, ok, text, slides = []) => out.push({ k, ok, text, slides });
    const body = S.map((s, i) => [s, i + 1]).filter(([s]) => this.body(s)), secs = S.map((s, i) => [s, i + 1]).filter(([s]) => s.layout === 'section');
    const ag = S.find(s => s.agenda), long = S.length >= 8;
    // 1. Mở đầu và mục lục
    if (!COVERS.includes(S[0].layout)) put('Mở đầu', false, 'Bài chưa có trang bìa', [1]);
    else if (long && !ag) put('Mở đầu', false, 'Chưa có slide nêu các phần sẽ trình bày');
    else put('Mở đầu', true, ag ? 'Có trang bìa và slide nêu kết cấu bài' : 'Có trang bìa');
    // 2. Mục lục và các phần khớp nhau, cùng thứ tự
    if (ag && secs.length > 1) {
      const list = (ag.bullets || []).map(this.name), pos = secs.map(([s]) => { const r = list.map((b, j) => [this.like(this.name(s.title) + ' ' + (s.subtitle || ''), b), j]).sort((a, b) => b[0] - a[0])[0]; return r && r[0] >= .5 ? r[1] : -1; });
      const lost = secs.filter((x, j) => pos[j] < 0), bad = pos.filter(p => p >= 0).some((p, j, a) => j && p < a[j - 1]);
      if (lost.length) put('Kết cấu', false, `Phần ${lost.map(([s]) => `“${s.title}”`).join(', ')} không có trong slide kết cấu`, lost.map(x => x[1]));
      else if (bad) put('Kết cấu', false, 'Thứ tự các phần khác với slide kết cấu', secs.map(x => x[1]));
      else put('Kết cấu', true, `${secs.length} phần đúng như slide kết cấu đã nêu`);
    }
    // 3. Từng phần có nội dung, cân đối, có dẫn chứng
    if (secs.length) {
      const part = secs.map(([s, n], j) => ({ s, n, in: body.filter(([, m]) => m > n && m < (secs[j + 1]?.[1] || S.length + 1)) }));
      const empty = part.filter(p => !p.in.length), big = part.length > 2 && body.length >= 8 && part.find(p => p.in.length > body.length * .6);
      if (empty.length) put('Các phần', false, `Phần ${empty.map(p => `“${p.s.title}”`).join(', ')} chưa có slide nội dung`, empty.map(p => p.n));
      else if (big) put('Các phần', false, `Phần “${big.s.title}” chiếm ${big.in.length}/${body.length} slide, các phần khác quá mỏng`, [big.n]);
      else put('Các phần', true, 'Các phần đều có nội dung, dung lượng cân đối');
      const proof = s => ['chart', 'stat', 'quote', 'milestones'].includes(s.layout) || /\d{2,}|điều \d|“[^”]{12,}”/i.test(Verify.strings({ ...s, notes: '' }).join(' '));
      const dry = part.filter(p => p.in.length && !p.in.some(([s]) => proof(s)));
      put('Dẫn chứng', !dry.length, dry.length ? `Phần ${dry.map(p => `“${p.s.title}”`).join(', ')} mới nêu nhận định, chưa có số liệu, sự kiện hoặc lời trích` : 'Phần nào cũng có số liệu, sự kiện hoặc lời trích', dry.map(p => p.n));
    }
    const bare = body.filter(([s]) => !(s.sources || []).length);
    put('Căn cứ', !bare.length, bare.length ? `${bare.length} slide nội dung chưa dẫn về đoạn nào trong tài liệu` : 'Slide nội dung nào cũng dẫn về tài liệu', bare.map(x => x[1]));
    // 4. Trình tự theo tài liệu (so trong từng tài liệu)
    const at = new Map(); nb.sources.forEach(s => s.chunks.forEach((c, i) => at.set(c.id, [s.tag, s.chunks.length > 1 ? i / (s.chunks.length - 1) : 0]))); const top = {}, back = [];
    for (const [s, n] of body) { if (['stat', 'quote', 'chart'].includes(s.layout)) continue; const p = at.get((s.sources || [])[0]); if (!p) continue; if (p[1] < (top[p[0]] ?? 0) - .25) back.push(n); else top[p[0]] = Math.max(top[p[0]] ?? 0, p[1]); }
    put('Trình tự', !back.length, back.length ? 'Nội dung quay lại đoạn đã qua của tài liệu, nên xem có đảo ý không' : 'Đi đúng trình tự của tài liệu', back);
    // 5. Lời giảng và chuyển ý
    const mute = body.filter(([s]) => (s.notes || '').trim().length < 40), jump = secs.slice(1).map(([, n]) => n - 1).filter(n => S[n - 1] && this.body(S[n - 1]) && !this.LINK.test((S[n - 1].notes || '').split(/(?<=[.!?…])\s+/).slice(-2).join(' ') + ' ' + (S[n].notes || '')));
    put('Lời giảng', !mute.length, mute.length ? `${mute.length} slide nội dung chưa có lời giảng` : 'Slide nội dung nào cũng có lời giảng', mute.map(x => x[1]));
    if (secs.length > 1) put('Chuyển ý', !jump.length, jump.length ? 'Hết phần nhưng chưa có câu dẫn sang phần sau' : 'Các phần nối với nhau bằng câu dẫn', jump);
    // 6. Liên hệ thực tiễn: bắt buộc với bài giảng chính trị, quán triệt nghị quyết
    if (['nghiquyet', 'baigiang'].includes(d.plan)) {
      const RE = /liên hệ|trách nhiệm|vận dụng|tổ chức thực hiện|bản thân/i, has = S.slice(Math.floor(S.length * .4)).some(s => RE.test(Verify.strings(s).join(' '))), src = nb.sources.some(s => s.on && RE.test(s.text));
      put('Liên hệ', has, has ? 'Có phần liên hệ, trách nhiệm' : src ? 'Thiếu phần liên hệ, trách nhiệm dù tài liệu có nói tới' : 'Thiếu phần liên hệ, trách nhiệm; tài liệu cũng chưa có, bạn cần bổ sung');
    }
    // 7. Kết luận không đưa điều mới
    const end = S[S.length - 1];
    if (end.layout !== 'closing') { if (long) put('Kết luận', false, 'Bài chưa có slide kết luận'); }
    else {
      const ctx = { flat: ' ' + fold(S.slice(0, -1).flatMap(s => Verify.strings(s)).join(' ')) + ' ' }, n = Verify.nums(Verify.strings({ ...end, notes: '' }).join(' ')).filter(x => !ctx.flat.replace(/(\d)[.,](?=\d{3}\b)/g, '$1').includes(x));
      put('Kết luận', !n.length, n.length ? `Kết luận nêu số liệu mới chưa trình bày ở trên: ${n.slice(0, 3).join(', ')}` : 'Kết luận chỉ chốt lại điều đã trình bày', n.length ? [S.length] : []);
    }
    // 8. Trùng ý giữa các slide
    const U = body.map(([s, n]) => [new Set(Verify.units({ ...s, takeaway: '' }).flatMap(u => Verify.pairs(u[1]))), n]).filter(x => x[0].size > 8), dup = [];
    for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) { const [a, b] = [U[i][0], U[j][0]], n = [...a].filter(x => b.has(x)).length; if (n / Math.min(a.size, b.size) > .6) dup.push([U[i][1], U[j][1]]); }
    put('Trùng ý', !dup.length, dup.length ? `Slide ${dup.map(x => x.join(' và ')).slice(0, 3).join('; ')} nói gần như cùng một ý` : 'Không slide nào lặp ý slide khác', dup.map(x => x[1]));
    // 9. Thời gian
    const t = this.minutes(d).total, want = d.minutes || 0, off = want && Math.abs(t - want) > want * .25;
    put('Thời gian', !off, `Lời giảng khoảng ${Math.round(t)} phút${want ? `, yêu cầu ${want} phút${off ? (t > want ? ': nên bớt lời' : ': còn thiếu lời giảng') : ''}` : ''}`);
    return out;
  },
  bad(d, nb) { return this.check(d, nb).filter(x => !x.ok).map(x => `${x.k}: ${x.text}${x.slides.length ? ` (slide ${x.slides.slice(0, 6).join(', ')})` : ''}`); },

  /* Sơ đồ lập luận do AI dựng. Luận điểm nào không khớp đoạn nguồn thì loại, không đưa vào bài */
  async analyze(nb, goal, material) {
    const r = await AI.json(`Bạn là nhà nghiên cứu phản biện, phân tích tài liệu để chuẩn bị bài giảng. ${goal}
Đọc kỹ phần TÀI LIỆU rồi phân tích, chỉ dựa trên tài liệu:
- "thesis": luận đề trung tâm, một câu.
- "arguments": 3-8 luận điểm theo trình tự lập luận. Mỗi luận điểm có: "claim" (khẳng định, sát câu chữ tài liệu); "basis" (căn cứ: văn kiện, số liệu, sự kiện); "why" (vì sao căn cứ dẫn tới luận điểm: nguyên nhân, cơ chế, quan hệ); "so" (ý nghĩa với người nghe); "sources" (mã đoạn [Sx-y]); "strength": "mạnh" | "vừa" | "yếu" theo mức căn cứ trong tài liệu.
- "links": quan hệ giữa các luận điểm, vd {"from":1,"to":2,"type":"nguyên nhân – kết quả|chung – riêng|đối lập|bổ sung|điều kiện"}.
- "hard": 1-3 chỗ khó hiểu nhất, kèm cách giảng cho dễ hiểu (không thêm số liệu, sự kiện mới).
- "gaps": điều người nghe cần nhưng tài liệu chưa nói hoặc nói chưa đủ căn cứ. Không tự bù.
- "questions": 3-5 câu người nghe có thể hỏi, mỗi câu kèm "answer" ngắn lấy từ tài liệu và "sources"; tài liệu không trả lời được thì "answer" để trống.
Trả về JSON: {"thesis":"","arguments":[{"claim":"","basis":"","why":"","so":"","sources":["S1-2"],"strength":""}],"links":[{"from":1,"to":2,"type":""}],"hard":[{"what":"","how":""}],"gaps":[""],"questions":[{"q":"","answer":"","sources":[]}]}

TÀI LIỆU:
${material}`, { tier: 'deep', seat: 1 });
    const idx = Cite.index(nb), ids = a => [...new Set((a || []).map(x => String(x).replace(/[\[\]]/g, '')))].filter(i => idx.has(i)), all = r.arguments || [], map = new Map(); let k = 0;
    const args = all.filter((a, i) => {
      a.sources = ids(a.sources); if (!a.claim || !a.sources.length) return false;
      const c = Verify.ctx(a.sources, nb, idx); if (Verify.support(a.claim, c) < .34 || !Verify.nums(a.claim + ' ' + (a.basis || '')).every(n => c.flat.includes(n))) return false;
      map.set(i + 1, ++k); return true;
    });
    const qs = (r.questions || []).filter(q => q?.q).map(q => { q.sources = ids(q.sources); if (!q.sources.length || Verify.support(q.answer || '', Verify.ctx(q.sources, nb, idx)) < .3) q.answer = ''; return q; });
    return { thesis: String(r.thesis || ''), arguments: args, dropped: all.length - args.length, links: (r.links || []).filter(l => map.has(+l.from) && map.has(+l.to)).map(l => ({ from: map.get(+l.from), to: map.get(+l.to), type: String(l.type || '') })), hard: (r.hard || []).filter(x => x?.what).slice(0, 3), gaps: (r.gaps || []).map(String).slice(0, 6), questions: qs.slice(0, 6), at: Date.now() };
  },
  /* Phần phân tích đưa vào lời nhắc khi lên dàn ý và viết slide */
  brief(a) {
    if (!a) return '';
    return `\nPHÂN TÍCH CHUYÊN SÂU (đã đối chiếu tài liệu). Bài phải đi theo mạch này: đặt vấn đề → luận điểm → căn cứ → lý giải → ý nghĩa, liên hệ → chốt. "Luận điểm" lên tiêu đề hoặc dòng đậm, "căn cứ" lên thân slide, "lý giải" và cách giảng chỗ khó đưa vào "notes"; luận điểm "yếu" thì nói dè dặt đúng như tài liệu. ${JSON.stringify({ luan_de: a.thesis, luan_diem: a.arguments.map((x, i) => ({ so: i + 1, ...x })), quan_he: a.links, cho_kho: a.hard })}`;
  },

  /* ---------- Bảng kết quả ---------- */
  show() {
    const d = Deck.deck(), nb = App.nb(); if (!d) return;
    const c = this.check(d, nb), a = d.analysis, bad = c.filter(x => !x.ok), go = n => `<button type="button" class="linkbtn" data-goto="${n - 1}">${n}</button>`;
    App.modal('Phân tích và logic bài giảng', `<div class="audit">
      <h3>Logic bài giảng: ${c.length - bad.length}/${c.length} mục đạt</h3>
      <ul>${c.map(x => `<li class="${x.ok ? 'ok' : 'bad'}"><b>${esc(x.k)}.</b> ${esc(x.text)}${x.slides.length ? ` · slide ${x.slides.slice(0, 8).map(go).join(', ')}` : ''}</li>`).join('')}</ul>
      ${a ? `<h3>Luận đề</h3><p>${esc(a.thesis)}</p>
      <h3>Luận điểm</h3><ol class="lg">${a.arguments.map(x => `<li><b>${esc(x.claim)}</b>${x.strength ? ` <small class="muted">căn cứ ${esc(x.strength)}</small>` : ''}<br>Căn cứ: ${esc(x.basis || 'chưa nêu')}<br>Lý giải: ${esc(x.why || '')}${x.so ? `<br>Ý nghĩa: ${esc(x.so)}` : ''}<br><small class="muted">${esc(Cite.text(x.sources))}</small></li>`).join('')}</ol>
      ${a.links.length ? `<h3>Quan hệ giữa các luận điểm</h3><ul>${a.links.map(l => `<li>${l.from} → ${l.to}: ${esc(l.type)}</li>`).join('')}</ul>` : ''}
      ${a.hard.length ? `<h3>Chỗ khó, cách giảng</h3><ul>${a.hard.map(x => `<li><b>${esc(x.what)}</b>: ${esc(x.how || '')}</li>`).join('')}</ul>` : ''}
      ${a.gaps.length ? `<h3>Tài liệu còn thiếu</h3><ul>${a.gaps.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${a.questions.length ? `<h3>Câu người nghe có thể hỏi</h3><ul>${a.questions.map(q => `<li><b>${esc(q.q)}</b><br>${q.answer ? `${esc(q.answer)} <small class="muted">${esc(Cite.text(q.sources))}</small>` : '<span class="muted">Tài liệu chưa trả lời được, bạn nên chuẩn bị thêm.</span>'}</li>`).join('')}</ul>` : ''}` : '<p class="muted">Bài này chưa có phân tích chuyên sâu. AI sẽ đọc tài liệu, dựng sơ đồ lập luận, chỉ ra chỗ khó, chỗ thiếu và câu người nghe có thể hỏi.</p>'}
      <div class="row end"><button class="btn" data-close>Đóng</button><button class="btn" id="lg-deep">${a ? 'Phân tích lại' : 'Phân tích chuyên sâu'}</button>${bad.length ? '<button class="btn pri" id="lg-fix">Nhờ Sao sửa</button>' : ''}</div></div>`);
    $$('[data-goto]').forEach(b => b.onclick = () => { App.closeModal(); Deck.cur = +b.dataset.goto; Deck.draw(); });
    $('#lg-deep').onclick = () => this.deep();
    if (bad.length) $('#lg-fix').onclick = () => { App.closeModal(); Sao.send('Sửa logic bài giảng theo các chỗ này: ' + this.bad(d, nb).join('; ')); };
  },
  async deep() {
    const nb = App.nb(), d = nb.deck; App.busy(true, 'Đang phân tích chuyên sâu tài liệu…');
    try { const a = await this.analyze(nb, `Bài: "${d.title}".`, sourcesBrief(nb, 90000)); if (nb.deck !== d) return; d.analysis = a; App.save(); this.show(); }
    catch (e) { toast(e.message === 'offline' ? 'Phân tích chuyên sâu cần nối đội AI. Phần kiểm tra logic vẫn chạy được khi chưa nối.' : e.message, 'err'); }
    finally { App.busy(false); }
  }
};

/* ---------- Thiết kế theo ý người dùng ---------- */
const SPEED = { slow: 1.6, normal: 1, fast: .65 };
const YDo = {
  COLORS: [[/xanh than|xanh navy|xanh đậm/, '12305C'], [/xanh (dương|biển|lam|da trời|nước)/, '0B5CAD'], [/xanh (ngọc|lơ)/, '0E7C7B'], [/xanh (lá|lục|rêu)|ô ?liu/, '2E6B34'], [/đỏ (đô|sẫm|booc)|bordeaux/, '7A1020'], [/đỏ/, 'B3131B'], [/cam/, 'C2560C'], [/vàng/, 'E0A100'], [/tím/, '5B2E8C'], [/hồng/, 'C2326B'], [/nâu/, '6B4423'], [/xám|ghi/, '4A5260'], [/đen/, '111318'], [/trắng/, 'FFFFFF'], [/xanh/, '0B5CAD']],
  color(t) { return this.COLORS.find(([re]) => re.test(t))?.[1]; },
  mix(a, b, t) { return [0, 2, 4].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); },
  dark(h) { return Sao.ratio(h, 'FFFFFF') > 4.5; },
  /* Đẩy màu chữ về phía đen hoặc trắng cho tới khi đủ tương phản với nền */
  clear(c, bg, min) { const to = this.dark(bg) ? 'FFFFFF' : '000000'; let r = c; for (let i = 1; i <= 20 && Sao.ratio(r, bg) < min; i++) r = this.mix(c, to, i / 20); return r; },
  tune(T, c) {
    const o = { ...c }, v = k => o[k] || T[k];
    if (o.bg && !o.panel) o.panel = this.mix(o.bg, this.dark(o.bg) ? 'FFFFFF' : '000000', this.dark(o.bg) ? .1 : .05);
    for (const [k, bg, min] of [['ink', 'bg', 7], ['ink', 'panel', 5], ['titleInk', 'titleBg', 4.5], ['a1', 'bg', 3], ['a2', 'bg', 2.2]]) { const r = this.clear(v(k), v(bg), min); if (r !== v(k)) o[k] = r; }
    if (T.head) { const r = this.clear(v('head'), T.motif && T.motif !== 'nhanuoc' ? v('titleBg') : v('bg'), 3.2); if (r !== v('head')) o.head = r; }
    return o;
  },
  /* Không có AI: hiểu các từ chỉ màu, nền, phông, nhịp, chuyển cảnh */
  local(look) {
    const t = String(look || '').toLowerCase().normalize('NFC'), f = fold(t), p = { colors: {} };
    const th = [['oliu', /o liu|xanh o liu|giao trinh (vang|o liu)/], ['dodo', /do do|giao trinh do|do (va )?kem giao trinh/], ['giaydo', /giay kem (tren )?nen do|nen do giay kem|chinh luan do/], ['luado', /lua do|anh kim|lua anh/], ['nghiquyet', /nghi quyet/], ['hoinghi', /nha nuoc|hanh chinh|phap luat/], ['army', /quan doi|bo doi/], ['heritage', /dien anh|co dien/], ['lacquer', /son mai/], ['parchment', /giay do|hoai co/], ['swiss', /toi gian|hien dai|thuy si/], ['plate', /khoa hoc|hoc thuat/], ['night', /nen toi|ban dem|cong nghe/]].find(([, re]) => re.test(f)); if (th) p.theme = th[0];
    // "Lụa đỏ, ánh kim" là tên giao diện, không phải yêu cầu đổi màu
    const t1 = p.theme === 'oliu' ? t.replace(/(xanh\s+)?ô\s*liu(\s*(–|-|và)?\s*vàng)?|giáo\s+trình\s+(vàng|ô\s*liu)/g, ' ') : p.theme === 'dodo' ? t.replace(/đỏ\s+đô(\s*(–|-|và)?\s*kem)?|giáo\s+trình\s+đỏ|đỏ\s+(và\s+)?kem\s+giáo\s+trình/g, ' ') : p.theme === 'giaydo' ? t.replace(/giấy\s+kem\s+(trên\s+)?nền\s+đỏ|nền\s+đỏ\s+giấy\s+kem|chính\s+luận\s+đỏ/g, ' ') : p.theme === 'luado' ? t.replace(/lụa\s+đỏ|đỏ\s+lụa|ánh\s+kim|ngôi\s+sao\s+vàng|sao\s+vàng/g, ' ') : t;
    const nen = t1.match(/nền\s+(?:màu\s+)?([^,.;]{2,18})/)?.[1], bg = nen && this.color(nen), rest = nen ? t1.replace(nen, ' ') : t1, main = this.color(rest.replace(/(không|đừng|tránh)[^,.;]*/g, ' '));
    const second = main && this.color(rest.replace(/(không|đừng|tránh)[^,.;]*/g, ' ').replace(this.COLORS.find(([, h]) => h === main)[0], ' '));
    if (bg) { p.colors.bg = bg === 'FFFFFF' ? bg : /nhạt|sáng/.test(nen) ? this.mix(bg, 'FFFFFF', .88) : bg; p.colors.ink = this.dark(p.colors.bg) ? 'F6F7F9' : '16181D'; }
    if (main && main !== 'FFFFFF') { p.colors.a1 = main; p.colors.titleBg = this.dark(main) ? main : this.mix(main, '000000', .55); p.colors.titleInk = 'FFFFFF'; p.colors.a2 = second && second !== 'FFFFFF' ? second : this.mix(main, '000000', .35); }
    if (/khong chan|hien dai/.test(f)) p.font = 'BeVN'; else if (/co chan|trang trong|co dien/.test(f)) p.font = 'Georgia'; else if (/dam hep|chu dung/.test(f)) p.font = 'Army';
    if (/mo man (bang |voi |co )?ngoi sao|ngoi sao mo man/.test(f)) p.opening = true;
    if (/mo cua (dau|vao) bai|khep cua (cuoi|ket)|mo dau bang canh cua|canh cua mo (ra )?dau bai/.test(f)) p.opening = 'cua';
    if (/trong dong xoay|mo dau (bang )?trong dong|trong dong tach doi/.test(f)) p.opening = 'trong';
    p.transition = [['lia', /may quay|\blia\b/], ['phu', /lua phu|phu lua|tam lua|keo rem/], ['cua', /canh cua|mo cua/], ['lat', /lat trang|lat giay|boc trang/], ['morph', /bien hinh|morph|muot/], ['wipe', /lau/], ['fade', /mo dan/], ['cover', /truot de|xep lop/], ['split', /mo man|ren cua/], ['slide', /truot/], ['zoom', /phong vao/], ['none', /khong chuyen canh/]].find(([, re]) => re.test(f.replace(/mo man (bang |voi |co )?ngoi sao|mo cua (dau|vao) bai|khep cua (cuoi|ket)[a-z ]*|mo dau bang canh cua|canh cua mo (ra )?dau bai/g, ' ')))?.[0];
    p.speed = /cham|nhe nhang|tu ton/.test(f) ? 'slow' : /nhanh|soi dong/.test(f) ? 'fast' : undefined;
    return p;
  },
  async read(look, d) {
    if (AI.mode === 'offline') return this.local(look);
    try {
      return await AI.json(`Bạn là giám đốc mỹ thuật. Đọc MONG MUỐN THIẾT KẾ của người dùng và đổi thành thông số. Chỉ đặt thông số họ thật sự nói tới hoặc suy ra chắc chắn; điều họ không nói thì bỏ trống. Màu họ nêu phải đúng tông đó; giữ một màu chủ đạo, một màu phụ, một màu nhấn, chữ tương phản với nền.
Giao diện có sẵn (chọn cái gần nhất làm khung): ${Object.entries(THEMES).map(([k, t]) => `${k} (${t.name}; nền ${t.bg}, nhấn ${t.a1}, phụ ${t.a2})`).join(', ')}. Đang dùng: ${d.theme}.
colors: bg nền, ink chữ, head tiêu đề, a1 nhấn, a2 phụ, panel nền thẻ, titleBg và titleInk cho bìa; mã RRGGBB, không có #.
font: ${Object.keys(FONTS).join(', ')} (Georgia, Heritage có chân; BeVN, Arial không chân; Army chữ đứng hẹp đậm; Slab chân vuông). transition: ${Object.entries(TRANS).map(([k, v]) => `${k} (${v})`).join(', ')}. speed: slow, normal, fast.
zoom: số thứ tự các slide nên phóng to lần lượt từng ý, chỉ khi họ muốn thu phóng. draw: tối đa 3 hình riêng, chỉ khi họ mô tả hình cụ thể.
Trả về JSON: {"theme":"","colors":{},"font":"","transition":"","speed":"","opening":"" (để trống; "sao" nếu muốn mở màn ngôi sao, "cua" nếu muốn cánh cửa mở đầu bài, khép cuối bài, "trong" nếu muốn trống đồng xoay rồi nền tách đôi),"zoom":[],"draw":[{"slide":1,"want":"mô tả đúng lời người dùng"}]}
CÁC SLIDE: ${JSON.stringify(d.slides.map((s, i) => `${i + 1}. [${s.layout}] ${s.title}`))}
MONG MUỐN THIẾT KẾ: ${look}`, { tier: 'default' });
    } catch { return this.local(look); }
  },
  /* Áp vào bài; trả về câu tóm tắt những gì đã làm và danh sách hình cần vẽ */
  async apply(look, d) {
    const p = await this.read(look, d) || {}, did = [];
    if (p.theme && THEMES[p.theme] && p.theme !== 'custom') { d.theme = p.theme; did.push('giao diện ' + THEMES[p.theme].name); }
    const T = THEMES[d.theme] || THEMES.plate, c = Object.fromEntries(Object.entries(p.colors || {}).map(([k, v]) => [k, String(v).replace('#', '').toUpperCase()]).filter(([k, v]) => ['bg', 'ink', 'a1', 'a2', 'panel', 'titleBg', 'titleInk', 'head'].includes(k) && /^[0-9A-F]{6}$/.test(v)));
    const a = { transition: TRANS[p.transition] ? p.transition : '', speed: SPEED[p.speed] ? p.speed : '', font: FONTS[p.font] && p.font !== T.font ? p.font : '' };
    if (Object.keys(c).length) a.colors = this.tune(T, c);
    Sao.style(d, a);
    if (a.colors) did.push('màu riêng'); if (a.font) did.push('phông ' + FONTS[a.font].pptHead); if (a.transition) did.push('chuyển cảnh ' + TRANS[a.transition].toLowerCase()); if (a.speed) did.push({ slow: 'nhịp chậm', normal: 'nhịp vừa', fast: 'nhịp nhanh' }[a.speed]);
    const z = (p.zoom || []).filter(n => d.slides[n - 1] && Zoom.can(d.slides[n - 1])); z.forEach(n => { d.slides[n - 1].zoom = true; }); if (z.length) did.push('thu phóng slide ' + z.join(', '));
    const op = p.opening === 'cua' || p.opening === 'trong' ? p.opening : p.opening === true || p.opening === 'sao' ? true : false;
    if (op) did.push(op === 'cua' ? 'cánh cửa mở đầu bài, khép cuối bài' : op === 'trong' ? 'trống đồng xoay mở đầu bài, khép cuối bài' : 'mở màn ngôi sao');
    return { did, transition: a.transition, opening: op, zoom: z.length > 0, draw: (p.draw || []).filter(x => d.slides[x?.slide - 1] && x.want).slice(0, 3) };
  }
};

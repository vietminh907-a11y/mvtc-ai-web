/* Studio: tóm tắt điều hành, FAQ, đề cương học, dòng thời gian, sơ đồ tư duy, trắc nghiệm, podcast tổng quan. */
const TOOLS = {
  briefing: { title: 'Bản tóm tắt điều hành', prompt: 'Viết bản tóm tắt điều hành bằng Markdown: mở đầu bằng "## Kết luận" (2-3 câu), rồi "## Điểm chính" (gạch đầu dòng), "## Việc cần quyết" và "## Rủi ro". Gắn mã nguồn [Sx-y] sau mỗi khẳng định.' },
  faq: { title: 'Câu hỏi thường gặp', prompt: 'Viết 8 câu hỏi thường gặp kèm trả lời ngắn bằng Markdown. Mỗi câu hỏi là "### Câu hỏi", trả lời 1-3 câu có mã nguồn [Sx-y].' },
  study: { title: 'Đề cương ôn tập', prompt: 'Viết đề cương ôn tập bằng Markdown: "## Khái niệm then chốt" (thuật ngữ: định nghĩa), "## Số liệu cần nhớ", "## Câu hỏi tự luận" (5 câu). Gắn mã nguồn [Sx-y].' },
  timeline: { title: 'Dòng thời gian', prompt: 'Lập dòng thời gian các mốc/sự kiện có trong nguồn, sắp theo thời gian, dạng danh sách Markdown "- **Mốc** — sự kiện [Sx-y]". Chỉ dùng mốc có trong nguồn.' }
};

const Studio = {
  async run(kind) {
    const nb = App.nb();
    if (!nb.sources.some(s => s.on)) return toast('Hãy bật ít nhất một nguồn.', 'err');
    if (kind === 'deck') return App.openDeckDialog();
    await App.needAI();
    App.busy(true, 'Đang tạo ' + ({ mindmap: 'sơ đồ tư duy', quiz: 'bài trắc nghiệm', audio: 'podcast tổng quan' }[kind] || TOOLS[kind].title.toLowerCase()) + '…');
    try {
      let note;
      if (kind === 'mindmap') note = { kind, title: 'Sơ đồ tư duy', data: await this.mindmap(nb) };
      else if (kind === 'quiz') note = { kind, title: 'Trắc nghiệm', data: await this.quiz(nb) };
      else if (kind === 'audio') note = { kind, title: 'Podcast tổng quan', data: await this.audio(nb) };
      else note = { kind, title: TOOLS[kind].title, body: await this.text(nb, kind) };
      note.id = uid(); note.at = Date.now();
      nb.notes.unshift(note); App.save(); App.renderStudio(); App.openNote(note.id);
    } catch (e) { toast(e.message, 'err'); }
    finally { App.busy(false); }
  },
  async text(nb, kind) {
    try {
      const src = sourcesBrief(nb, 60000), out = await AI.ask(`${TOOLS[kind].prompt}\nViết bằng tiếng Việt, chỉ dùng thông tin trong nguồn, phủ đủ các phần quan trọng của mọi nguồn, nêu số liệu cụ thể.\n\nNGUỒN:\n${src}`, { tier: 'deep', council: true, onStep: t => App.busyMsg(t + '…') });
      App.busyMsg('Đang tự kiểm tra lại với tài liệu…');
      return (await Verify.revise(out, TOOLS[kind].prompt, src, nb).catch(() => ({ text: out }))).text;
    } catch (e) {
      if (e.message !== 'offline') throw e;
      const on = nb.sources.filter(s => s.on);
      if (kind === 'timeline') {
        const rows = [];
        for (const s of on) for (const c of s.chunks) for (const x of sentences(c.text)) if (/(tháng \d+\/\d{4}|năm \d{4}|\b20\d\d\b|quý \d)/i.test(x)) rows.push(`- ${x} [${c.id}]`);
        return rows.length ? rows.slice(0, 15).join('\n') : 'Không tìm thấy mốc thời gian trong nguồn.';
      }
      if (kind === 'faq') return on.flatMap(s => (s.topics || []).slice(0, 3).map(t => {
        const r = search(nb, t, 1)[0];
        const best = r ? (sentences(r.c.text).find(x => fold(x).includes(fold(t).split(' ')[0])) || sentences(r.c.text)[0] || r.c.text.slice(0, 200)) : '';
        return `### Tài liệu nói gì về “${t}”?\n${best} ${r ? `[${r.c.id}]` : ''}`;
      })).join('\n\n');
      if (kind === 'study') return `## Khái niệm then chốt\n${on.flatMap(s => s.topics || []).map(t => '- ' + t).join('\n')}\n\n## Số liệu cần nhớ\n${on.flatMap(s => s.chunks.flatMap(c => sentences(c.text).filter(x => /\d/.test(x)).slice(0, 2).map(x => `- ${x} [${c.id}]`))).slice(0, 10).join('\n')}`;
      return `## Kết luận\n${on.map(s => s.summary).join(' ')}\n\n## Điểm chính\n${on.map(s => `- **${s.name}**: ${sentences(s.text)[0] || ''} [${s.chunks[0]?.id}]`).join('\n')}`;
    }
  },
  async mindmap(nb) {
    try {
      return await AI.json(`Tạo sơ đồ tư duy từ nguồn: {"center":"chủ đề chính ≤5 từ","branches":[{"label":"nhánh ≤4 từ","children":["ý ≤5 từ"]}]} với 4-6 nhánh, mỗi nhánh 2-4 ý.\nNGUỒN:\n${sourcesBrief(nb, 14000)}`);
    } catch (e) {
      if (e.message !== 'offline') throw e;
      return { center: nb.title, branches: nb.sources.filter(s => s.on).map(s => ({ label: s.name.replace(/\.[^.]+$/, '').slice(0, 30), children: (s.topics || keywords(s.text, 4)).slice(0, 4) })) };
    }
  },
  async quiz(nb) {
    try {
      const q = await AI.json(`Tạo 6 câu trắc nghiệm kiểm tra hiểu biết về nguồn: [{"q":"câu hỏi","options":["A","B","C","D"],"answer":chỉ số đúng 0-3,"why":"giải thích ngắn kèm [Sx-y]"}].\nNGUỒN:\n${sourcesBrief(nb, 16000)}`);
      return (Array.isArray(q) ? q : q.questions || []).filter(x => x.q && x.options?.length);
    } catch (e) {
      if (e.message !== 'offline') throw e;
      const out = [];
      for (const s of nb.sources.filter(s => s.on)) for (const c of s.chunks) for (const x of sentences(c.text)) {
        const m = [...x.matchAll(/(\d+(?:[.,]\d+)*)(\s?(?:%|tỷ|triệu|phút|năm|cửa hàng))?/g)].map(a => [a[0], a[0]]).find(a => a[0].length > 1 && !/^(19|20)\d\d$/.test(a[0].trim()) && !/\d\/$/.test(x.slice(0, x.indexOf(a[0]))));
        if (!m || out.length >= 6) continue;
        const n = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
        if (!isFinite(n) || n === 0) continue;
        const unit = m[1].replace(/^[\d.,\s]+/, '');
        const fmt = v => (Number.isInteger(n) ? Math.round(v) : +v.toFixed(1)).toLocaleString('vi-VN') + (unit ? ' ' + unit.trim() : '');
        const opts = [fmt(n), fmt(n * 1.5), fmt(n * 0.6), fmt(n * 2)];
        const order = [0, 1, 2, 3].sort(() => Math.random() - .5);
        out.push({ q: x.replace(m[1], '____'), options: order.map(i => opts[i]), answer: order.indexOf(0), why: `${x} [${c.id}]` });
        break;
      }
      return out.length ? out : [{ q: 'Nguồn nào nói về ' + (nb.sources[0]?.topics?.[0] || 'chủ đề chính') + '?', options: nb.sources.slice(0, 4).map(s => s.name), answer: 0, why: '' }];
    }
  },
  async audio(nb) {
    try {
      const r = await AI.json(`Viết kịch bản podcast tổng quan 3-4 phút bằng tiếng Việt giữa hai người dẫn: Minh (dẫn dắt, đặt câu hỏi) và Lan (chuyên gia, giải thích). Tự nhiên, sinh động, có ví dụ và số liệu từ nguồn. Trả về [{"who":"Minh"|"Lan","text":"một lượt lời ≤ 60 từ"}], 14-20 lượt.\nNGUỒN:\n${sourcesBrief(nb, 16000)}`);
      return (Array.isArray(r) ? r : r.lines || []).filter(x => x.text);
    } catch (e) {
      if (e.message !== 'offline') throw e;
      const on = nb.sources.filter(s => s.on);
      const lines = [{ who: 'Minh', text: `Chào mừng bạn đến với bản tổng quan về ${nb.title}. Hôm nay chúng ta có ${on.length} tài liệu. Lan ơi, bắt đầu từ đâu nhỉ?` }];
      for (const s of on) {
        lines.push({ who: 'Minh', text: `Tài liệu "${s.name.replace(/\.[^.]+$/, '')}" nói gì?` });
        lines.push({ who: 'Lan', text: s.summary || sentences(s.text).slice(0, 2).join(' ') });
      }
      lines.push({ who: 'Minh', text: 'Cảm ơn Lan. Hẹn gặp lại các bạn ở số sau!' });
      return lines;
    }
  },

  /* ---------- Hiển thị ---------- */
  view(note) {
    const pic = note.kind === 'mindmap' ? '' : `<img class="note-art" alt="" src="${esc(Art.url(Art.best([note.title, note.title, App.nb().title, note.body || JSON.stringify(note.data || '')].join(' ').slice(0, 6000), { quiz: 'talk', audio: 'talk', faq: 'talk', timeline: 'time' }[note.kind] || 'book'), null, 'wide'))}">`;
    return pic + this.content(note);
  },
  content(note) {
    if (note.kind === 'mindmap') return `<div class="mm-wrap"><svg class="mm" id="mm-svg"></svg></div>`;
    if (note.kind === 'quiz') return `<ol class="quiz">${note.data.map((q, i) => `<li><p>${esc(q.q)}</p><div class="qopts">${q.options.map((o, j) => `<button data-qi="${i}" data-qo="${j}">${esc(o)}</button>`).join('')}</div><div class="why" hidden>${md(q.why || '')}</div></li>`).join('')}</ol><p class="muted" id="quiz-score"></p>`;
    if (note.kind === 'audio') return `<div class="pod"><button class="btn pri" id="pod-play">Nghe podcast</button><button class="btn" id="pod-stop">Dừng</button><span class="muted" id="pod-state"></span></div><div class="script">${note.data.map((l, i) => `<p data-line="${i}"><b>${esc(l.who)}:</b> ${esc(l.text)}</p>`).join('')}</div>`;
    return `<div class="mdx">${md(note.body)}</div>`;
  },
  drawMindmap(data) {
    const svg = $('#mm-svg'); if (!svg) return;
    const W = Math.max(320, svg.clientWidth), br = data.branches || [];
    const H = Math.max(420, br.reduce((a, b) => a + Math.max(1, (b.children || []).length), 0) * 34 + 40);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    const cut = (s, n) => (s = String(s ?? '')).length > n ? s.slice(0, n - 1) + '…' : s;
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; svg.appendChild(e); return e; };
    const box = (t, cls) => { const bb = t.getBBox(); const r = document.createElementNS(NS, 'rect'); Object.entries({ x: bb.x - 8, y: bb.y - 5, width: bb.width + 16, height: bb.height + 10, rx: 8, class: cls, stroke: t.getAttribute('fill') || 'none' }).forEach(([k, v]) => r.setAttribute(k, v)); svg.insertBefore(r, t); return bb; };
    svg.innerHTML = '';
    const total = br.reduce((a, b) => a + Math.max(1, (b.children || []).length), 0) || 1;
    const step = (H - 48) / total, cy = H / 2;
    const ct = mk('text', { x: 24, y: cy + 6, class: 'mm-c' }, cut(data.center, 26));
    const cw = ct.getBBox().width;
    const bx = 24 + cw + 70;
    let y = 24;
    const rows = br.map((b, i) => {
      const n = Math.max(1, (b.children || []).length), by = y + n * step / 2;
      const col = i % 2 ? 'var(--a1)' : 'var(--a2)';
      const t = mk('text', { x: bx, y: by + 5, class: 'mm-br', fill: col }, cut(b.label, 24));
      const r = { b, by, col, t, y0: y, w: t.getBBox().width }; y += n * step; return r;
    });
    const lx = bx + Math.max(60, ...rows.map(r => r.w)) + 70;
    let maxX = lx;
    for (const r of rows) {
      const p = mk('path', { d: `M${24 + cw + 8} ${cy} C ${24 + cw + 40} ${cy}, ${bx - 40} ${r.by}, ${bx - 8} ${r.by}`, stroke: r.col, fill: 'none', 'stroke-width': 2 }); svg.insertBefore(p, svg.firstChild);
      (r.b.children || []).forEach((c, j) => {
        const ly = r.y0 + j * step + step / 2;
        const q = mk('path', { d: `M${bx + r.w + 8} ${r.by} C ${bx + r.w + 40} ${r.by}, ${lx - 40} ${ly}, ${lx - 6} ${ly}`, stroke: r.col, fill: 'none', 'stroke-width': 1.2, opacity: .7 }); svg.insertBefore(q, svg.firstChild);
        const lt = mk('text', { x: lx, y: ly + 5, class: 'mm-leaf' }, cut(c, 40));
        maxX = Math.max(maxX, lx + lt.getBBox().width);
      });
      box(r.t, 'mm-box');
    }
    box(ct, 'mm-cbox');
    const VW = Math.max(W, maxX + 16);
    svg.setAttribute('viewBox', `0 0 ${VW} ${H}`); svg.style.minWidth = VW > W ? VW + 'px' : '';
  }
};

/* ---------- Đọc to (Claude TTS, hoặc giọng của trình duyệt) ---------- */
const Audio2 = {
  playing: false,
  async play(lines, onLine) {
    this.stop(); this.playing = true;
    if (AI.tts) {
      try {
        AI.tts.onLine?.(({ line }) => onLine?.(line));
        await AI.tts.speak(lines.map(l => ({ text: l.text.slice(0, 1900), voice: l.who === 'Lan' ? 'airy' : 'rounded', language: 'vi' })));
      } catch (e) { if (e?.code && e.code !== 'viewer_stopped') toast('Không phát được âm thanh: ' + e.code, 'err'); }
      this.playing = false; return;
    }
    const ss = window.speechSynthesis;
    if (!ss) { toast('Trình duyệt không hỗ trợ đọc to; bạn vẫn đọc được kịch bản.', 'err'); this.playing = false; return; }
    const voices = ss.getVoices(), vi = voices.filter(v => v.lang?.toLowerCase().startsWith('vi'));
    for (const [i, l] of lines.entries()) {
      if (!this.playing) break;
      onLine?.(i);
      await new Promise(res => {
        const u = new SpeechSynthesisUtterance(l.text); u.lang = 'vi-VN';
        if (vi.length) u.voice = vi[(l.who === 'Lan' ? 1 : 0) % vi.length];
        u.pitch = l.who === 'Lan' ? 1.15 : 0.9; u.onend = u.onerror = res; ss.speak(u);
      });
    }
    this.playing = false; onLine?.(-1);
  },
  stop() { this.playing = false; try { AI.tts?.stop(); } catch {} try { speechSynthesis.cancel(); } catch {} }
};

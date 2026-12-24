/* MVTC AI – Trình chiếu kiểu điện ảnh: nền lụa đỏ ánh kim, máy quay lia, mở màn ngôi sao, số chạy, bay qua từng điểm trên ảnh.
   Mọi hình ở đây vẽ bằng mã, không dùng ảnh của người khác. */
const Phim = {
  /* Dãy số giả ngẫu nhiên cố định: lần nào vẽ cũng ra cùng một hình */
  rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; },
  still() { return matchMedia('(prefers-reduced-motion:reduce)').matches; },

  /* ---------- Nền lụa đỏ ---------- */
  facets(cx, cy, r) {
    const P = i => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .4 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; };
    return Array.from({ length: 10 }, (_, i) => [[cx, cy], P(i), P((i + 1) % 10)]);
  },
  star(cx, cy, r) { return this.facets(cx, cy, r).map((t, i) => `<polygon points="${t.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="url(#${i % 2 ? 'k2' : 'k1'})"/>`).join(''); },
  svg(T, kind) {
    const M = Art.mix.bind(Art), b = T.bg, hi = M(b, 'FF5A5A', .42), mid = M(b, 'E01F2D', .5), lo = M(b, '000000', .5), R = this.rnd(kind.length * 97 + 11), big = kind === 'cover';
    const fold = (y, h, c, o) => `<path d="M-60 ${y}C240 ${y - h} 420 ${y + h * 1.3} 760 ${y + h * .2}S1300 ${y - h * 1.2} 1680 ${y - h * .2}V${y + h * .5}C1300 ${y - h * .3} 1120 ${y + h} 760 ${y + h * .9}S240 ${y} -60 ${y + h * .7}z" fill="${c}" opacity="${o}"/>`;
    const drape = (y, t) => `<g transform="${t}"><path d="M0 ${y + 70}C230 ${y - 50} 420 ${y + 130} 760 ${y + 60}S1290 ${y - 70} 1600 ${y - 10}V900H0z" fill="url(#l1)"/><path d="M0 ${y + 70}C230 ${y - 50} 420 ${y + 130} 760 ${y + 60}S1290 ${y - 70} 1600 ${y - 10}" fill="none" stroke="url(#kl)" stroke-width="4"/><path d="M0 ${y + 130}C260 ${y + 30} 470 ${y + 170} 800 ${y + 110}S1330 ${y + 10} 1600 ${y + 70}V900H0z" fill="url(#l2)" opacity=".85"/></g>`;
    const dust = Array.from({ length: big ? 70 : 34 }, () => `<circle cx="${(R() * 1600).toFixed()}" cy="${(R() * 900).toFixed()}" r="${(.8 + R() * 2.4).toFixed(1)}" fill="#FFE29A" opacity="${(.15 + R() * .5).toFixed(2)}"/>`).join('');
    const rays = (x, y, r) => `<g opacity=".5">${Array.from({ length: 36 }, (_, i) => `<path d="M${x} ${y}L${(x + r * Math.cos(i * Math.PI / 18 - .035)).toFixed()} ${(y + r * Math.sin(i * Math.PI / 18 - .035)).toFixed()}L${(x + r * Math.cos(i * Math.PI / 18 + .035)).toFixed()} ${(y + r * Math.sin(i * Math.PI / 18 + .035)).toFixed()}z" fill="url(#ry)"/>`).join('')}</g>`;
    const cx = 1215, cy = 400, hero = `${rays(cx, cy, 640)}<circle cx="${cx}" cy="${cy}" r="330" fill="url(#gl)"/>${Nen.drum(cx, cy, 285, '#F6CF72', .5)}<circle cx="${cx}" cy="${cy}" r="176" fill="${M(b, '000000', .3)}" opacity=".82"/><circle cx="${cx}" cy="${cy}" r="176" fill="none" stroke="url(#kl)" stroke-width="7"/><g filter="url(#sh)">${this.star(cx, cy + 8, 150)}</g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><defs>
<linearGradient id="b" x2="1" y2="1"><stop stop-color="${mid}"/><stop offset=".5" stop-color="#${b}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
<linearGradient id="l1" x2=".7" y2="1"><stop stop-color="${hi}"/><stop offset=".35" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient><linearGradient id="l2" x2="1" y2=".4"><stop stop-color="${lo}"/><stop offset=".45" stop-color="${mid}"/><stop offset=".6" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
<linearGradient id="kl"><stop stop-color="#8A5A12"/><stop offset=".3" stop-color="#FFE9A8"/><stop offset=".55" stop-color="#C98F2B"/><stop offset=".8" stop-color="#FFF1C2"/><stop offset="1" stop-color="#8A5A12"/></linearGradient>
<linearGradient id="k1" x2=".4" y2="1"><stop stop-color="#FFF0B5"/><stop offset="1" stop-color="#EDB53E"/></linearGradient><linearGradient id="k2" x2=".4" y2="1"><stop stop-color="#C98A20"/><stop offset="1" stop-color="#8F5A0E"/></linearGradient>
<radialGradient id="gl"><stop stop-color="#FF8A4A" stop-opacity=".75"/><stop offset="1" stop-color="#FF5A3A" stop-opacity="0"/></radialGradient><radialGradient id="ry" gradientUnits="userSpaceOnUse" cx="${kind === 'quote' ? 800 : cx}" cy="${kind === 'quote' ? 450 : cy}" r="640"><stop stop-color="#FFD27A" stop-opacity=".55"/><stop offset="1" stop-color="#FFB45A" stop-opacity="0"/></radialGradient>
<radialGradient id="vg" r=".78"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".42"/></radialGradient><filter id="bl" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="26"/></filter><filter id="sh"><feDropShadow dy="8" stdDeviation="9" flood-opacity=".5"/></filter></defs>
<rect width="1600" height="900" fill="url(#b)"/><g filter="url(#bl)">${fold(120, 120, hi, .5)}${fold(300, 150, lo, .6)}${fold(470, 130, hi, .34)}${fold(640, 150, lo, .55)}${fold(800, 120, hi, .4)}</g>
${big ? hero : kind === 'quote' ? rays(800, 450, 640) : kind === 'section' ? Nen.drum(1290, 470, 420, '#F6CF72', .2) : Nen.drum(1400, 760, 300, '#F6CF72', .13)}${big || kind === 'section' ? drape(big ? 735 : 790, '') : drape(842, 'translate(1600 0) scale(-1 1)')}${dust}<rect width="1600" height="900" fill="url(#vg)"/></svg>`;
  },
  /* PowerPoint: đổi màu trơn của chữ tiêu đề, khung, viền sang chuyển sắc ánh kim (vẫn sửa được trong PowerPoint) */
  metal(x, T) {
    const M = (a, c, k) => YDo.mix(a, c, k), G = (st, ang) => `<a:gradFill rotWithShape="1"><a:gsLst>${st.map(([p, c]) => `<a:gs pos="${p}"><a:srgbClr val="${c}"/></a:gs>`).join('')}</a:gsLst><a:lin ang="${ang}" scaled="0"/></a:gradFill>`;
    const gold = G([[0, 'FFF4CC'], [45000, T.a1], [100000, M(T.a1, '7A4A08', .42)]], 5400000), line = G([[0, 'FFE9A8'], [40000, M(T.a2, '5A3806', .25)], [70000, 'FFF1C2'], [100000, T.a2]], 2700000), pane = G([[0, M(T.panel, 'FF4A4A', .34)], [55000, T.panel], [100000, M(T.panel, '000000', .35)]], 4200000);
    const solid = c => new RegExp(`<a:solidFill>\\s*<a:srgbClr val="(?:${c})"\\s*(?:/>|></a:srgbClr>)\\s*</a:solidFill>`, 'gi'), head = [T.a1, T.titleInk, T.head].filter(Boolean).join('|');
    // Khung cắt góc trên phải và dưới trái, vết cắt đều nhau dù khung to hay nhỏ
    x = x.replace(/(<a:ext cx="(\d+)" cy="(\d+)"\/>\s*<\/a:xfrm>\s*<a:prstGeom prst="snip2DiagRect">)<a:avLst>[\s\S]*?<\/a:avLst>/g, (m, a, w, h) => `${a}<a:avLst><a:gd name="adj1" fmla="val 0"/><a:gd name="adj2" fmla="val ${Math.min(28000, Math.round(165000 / Math.min(w, h) * 1e5))}"/></a:avLst>`);
    return x.replace(/<a:(rPr|endParaRPr)\b(?:[^>]*[^>\/])?>[\s\S]*?<\/a:\1>/g, m => m.replace(solid(head), gold)).replace(/<a:ln\b(?:[^>]*[^>\/])?>[\s\S]*?<\/a:ln>/g, m => m.replace(solid(T.a2), line)).replace(/<p:spPr>[\s\S]*?<\/p:spPr>/g, m => m.replace(solid(T.panel), pane));
  },

  /* ---------- Máy quay lia: nền đứng yên, nội dung cũ và mới trượt nối nhau, nhoè theo hướng chạy ---------- */
  BACK: '.mo-bg,.mo-star,.mo-wave,.hx-glow,.hx-rays,.hx-ring,.hx-em,.sl-img.bg,.sl-ov',
  /* Hai lần ngang rồi một lần dọc, để mắt không chán; lùi thì đi ngược lại */
  way(i) { return i % 3 === 0 ? 'u' : 'l'; },
  defs() {
    if ($('#phim-fx')) return; const f = (id, d) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
    document.body.insertAdjacentHTML('beforeend', `<svg id="phim-fx" width="0" height="0" style="position:absolute" aria-hidden="true">${f('lx1', '5 0')}${f('lx2', '20 0')}${f('ly1', '0 5')}${f('ly2', '0 16')}</svg>`);
  },
  lia(w, old, dir, i) {
    this.defs(); const b = w.getBoundingClientRect(), z = b.width / w.offsetWidth || 1, W = b.width / z, H = b.height / z, u = this.way(dir < 0 ? i + 1 : i) === 'u', s = dir < 0 ? -1 : 1, dx = u ? 0 : W * s, dy = u ? H * s : 0;
    const a = w.querySelector('.sl'), o = old.querySelector('.sl'), T = { duration: 1050, easing: 'cubic-bezier(.66,0,.12,1)', fill: 'backwards' }, fx = n => `url(#l${u ? 'y' : 'x'}${n})`;
    old.className = 'slw ghost'; old.style.transform = old.style.transition = ''; old.setAttribute('aria-hidden', 'true');
    const src = e => e.querySelector('.mo-bg')?.getAttribute('src') || getComputedStyle(e).backgroundImage + getComputedStyle(e).backgroundColor, same = src(a) === src(o);
    if (same) o.querySelectorAll('.mo-bg').forEach(e => e.remove());
    else { const g = document.createElement('i'), c = getComputedStyle(o); g.style.cssText = `position:absolute;inset:0;z-index:-3;background:${c.background}`; g.className = 'mo-bg'; o.prepend(g); }
    o.style.background = 'none'; o.style.isolation = 'isolate';
    const move = (e, x0, y0, x1, y1, k) => e.animate([
      { transform: `translate(${x0 * k}px,${y0 * k}px)`, filter: 'none' }, { filter: fx(1), offset: .12 }, { filter: fx(2), offset: .3 }, { filter: fx(2), offset: .55 }, { filter: fx(1), offset: .78 }, { transform: `translate(${x1 * k}px,${y1 * k}px)`, filter: 'none' }], T);
    for (const e of a.children) e.matches(this.BACK) ? e.matches('.mo-bg') || e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 }) : move(e, dx, dy, 0, 0, e.matches('.sl-img') ? 1.25 : 1);
    for (const e of o.children) if (e.matches(this.BACK)) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, fill: 'forwards' }); else move(e, 0, 0, -dx, -dy, e.matches('.sl-img') ? 1.25 : 1).effect.updateTiming({ fill: 'both' });
    w.append(old); setTimeout(() => old.remove(), 1060 * (SPEED[Deck.deck()?.speed] || 1));
  },

  /* ---------- Con số chạy tới giá trị ---------- */
  num(t) { const m = String(t || '').match(/^(\D*?)(\d[\d.]*(?:,\d+)?)(.*)$/s); if (!m) return null; const v = +m[2].replace(/\./g, '').replace(',', '.'); return isFinite(v) ? { a: m[1], v, z: m[3], d: (m[2].split(',')[1] || '').length, g: /\.\d{3}/.test(m[2]) } : null; },
  count(box, from) {
    const el = box.querySelector('.sl-stat b.to') || box.querySelector('.sl-stat b'); if (!el || this.still()) return;
    const full = el.textContent, n = this.num(full); if (!n || /^\d+\/\d/.test(full)) return; const s = this.num(from)?.v ?? 0, t0 = performance.now() + (from ? 900 : 250), D = 1300 * (SPEED[Deck.deck()?.speed] || 1);
    const run = t => {
      if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / D)), v = s + (n.v - s) * (1 - (1 - k) ** 4);
      el.textContent = k === 1 ? full : n.a + v.toLocaleString('vi-VN', { minimumFractionDigits: n.d, maximumFractionDigits: n.d, useGrouping: n.g }) + n.z; if (k < 1) requestAnimationFrame(run);
    };
    run(performance.now());
  },

  /* ---------- Mở màn: bụi sáng → mảnh vàng ghép thành ngôi sao → vòng sáng → trang bìa ---------- */
  LEN: 3400, live: null,
  open(stage, done) {
    const w = stage.querySelector('.slw'); if (!w || this.still()) return false;
    const c = document.createElement('canvas'), W = c.width = 1280, H = c.height = 720, g = c.getContext('2d'), R = this.rnd(77), X = W / 2, Y = H / 2, r = 150; c.className = 'phim-mo'; w.append(c);
    const dust = Array.from({ length: 220 }, () => ({ a: R() * 6.283, d: 30 + R() * 720, s: .6 + R() * 1.8, v: .3 + R(), p: R() })), shard = this.facets(0, 0, r).map((t, i) => ({ t, a: -Math.PI / 2 + (i + .5) * Math.PI / 5, far: 620 + R() * 260, spin: (R() - .5) * 7, dl: i * 45 + R() * 160 }));
    const ease = k => 1 - (1 - k) ** 3, cl = v => Math.max(0, Math.min(1, v)), v = SPEED[Deck.deck()?.speed] || 1, t0 = performance.now(), me = this.live = { end: () => { if (this.live !== me) return; this.live = null; done(); } };
    const ring = (q, R1) => { if (q <= 0 || q >= 1) return; g.globalAlpha = 1 - q; g.lineWidth = 5 * (1 - q) + 1; g.strokeStyle = '#FFE9A8'; g.beginPath(); g.arc(X, Y, R1 * ease(q), 0, 7); g.stroke(); };
    const draw = now => {
      if (this.live !== me || !c.isConnected) return; const t = (now - t0) / v; if (t >= this.LEN) return me.end();
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050102'; g.fillRect(0, 0, W, H);
      const red = cl((t - 1850) / 450); // nền đỏ bừng lên khi ngôi sao khép lại
      if (red) { const a = g.createRadialGradient(X, Y, 20, X, Y, 760); a.addColorStop(0, '#FF4A2E'); a.addColorStop(.45, '#B3141B'); a.addColorStop(1, '#2A0406'); g.globalAlpha = red; g.fillStyle = a; g.fillRect(0, 0, W, H); g.save(); g.translate(X, Y); g.rotate(t / 9000); g.globalAlpha = red * .28; g.fillStyle = '#FFD27A'; for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -24); g.lineTo(900, 24); g.fill(); } g.restore(); }
      g.globalCompositeOperation = 'lighter'; const fl = cl(t / 350) * cl((1500 - t) / 700);
      if (fl) { g.save(); g.translate(X, Y); g.scale(1, .05); const a = g.createRadialGradient(0, 0, 0, 0, 0, 430); a.addColorStop(0, 'rgba(255,214,140,.95)'); a.addColorStop(1, 'rgba(200,110,20,0)'); g.globalAlpha = fl; g.fillStyle = a; g.beginPath(); g.arc(0, 0, 430, 0, 7); g.fill(); g.restore(); const h = g.createRadialGradient(X, Y, 0, X, Y, 90); h.addColorStop(0, 'rgba(255,240,210,.95)'); h.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = h; g.fillRect(X - 90, Y - 90, 180, 180); }
      for (const p of dust) { const d = p.d * (.55 + t / 3800 * p.v), q = cl(t / 700 - p.p * .6); g.globalAlpha = q * (.35 + .5 * Math.abs(Math.sin(t / 380 + p.p * 9))) * (1 - red * .5); g.fillStyle = '#FFE6B0'; g.beginPath(); g.arc(X + Math.cos(p.a) * d, Y + Math.sin(p.a) * d * .62, p.s, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over'; const grow = 1 + ease(cl((t - 2600) / 800)) * 1.6, fade = 1 - cl((t - 2850) / 500);
      for (const [i, s] of shard.entries()) {
        const q = ease(cl((t - 850 - s.dl) / 850)); if (!q) continue; const d = s.far * (1 - q); g.save(); g.globalAlpha = Math.min(1, q * 2) * fade; g.translate(X + Math.cos(s.a) * d, Y + Math.sin(s.a) * d); g.rotate(s.spin * (1 - q)); g.scale(grow, grow);
        const a = g.createLinearGradient(0, -r, 0, r); a.addColorStop(0, i % 2 ? '#C98A20' : '#FFF0B5'); a.addColorStop(1, i % 2 ? '#8F5A0E' : '#EDB53E'); g.fillStyle = a; g.beginPath(); s.t.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.restore();
      }
      const hit = cl((t - 1850) / 80) * cl((2250 - t) / 320); if (hit) { const a = g.createRadialGradient(X, Y, 0, X, Y, 330); a.addColorStop(0, 'rgba(255,250,225,.95)'); a.addColorStop(1, 'rgba(255,190,90,0)'); g.globalAlpha = hit; g.fillStyle = a; g.fillRect(0, 0, W, H); }
      ring((t - 1880) / 900, 420); ring((t - 2030) / 900, 620); c.style.opacity = cl((this.LEN - t) / 300); requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw); return true;
  },
  /* Trang mở màn trong PowerPoint: từng mảnh sao là một hình, tự sang trang bìa khi xong */
  pptOpen(p, sl) {
    const R = this.rnd(77), W = 13.333, H = 7.5, r = 1.6, X = W / 2, Y = H / 2; sl.background = { color: '0A0203' };
    sl.addShape('rect', { x: 0, y: 0, w: W, h: H, fill: { color: 'A3121A' }, line: { color: 'A3121A' }, objectName: 'mo-nen' });
    for (let i = 0; i < 44; i++) { const d = .03 + R() * .06; sl.addShape('ellipse', { x: R() * W, y: R() * H, w: d, h: d, fill: { color: 'FFE6B0', transparency: Math.round(R() * 45) }, line: { type: 'none' }, objectName: 'mo-bui' + i }); }
    sl.addShape('ellipse', { x: X - 4.2, y: Y - .05, w: 8.4, h: .1, fill: { color: 'FFD68C' }, line: { type: 'none' }, objectName: 'mo-chop' });
    for (const k of [0, 1]) sl.addShape('ellipse', { x: X - 2.6 - k, y: Y - 2.6 - k, w: 5.2 + 2 * k, h: 5.2 + 2 * k, fill: { type: 'none' }, line: { color: 'FFE9A8', width: 3 - k }, objectName: 'mo-vong' + k });
    this.facets(0, 0, r).forEach((t, i) => { const xs = t.map(q => q[0]), ys = t.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y; sl.addShape('custGeom', { x: X + x, y: Y + y, w, h, fill: { color: i % 2 ? 'B57A1A' : 'FBD774' }, line: { type: 'none' }, points: [...t.map((q, j) => ({ x: q[0] - x, y: q[1] - y, ...(j ? {} : { moveTo: true }) })), { close: true }], objectName: 'mo-manh' + i }); });
  },
  pptTiming(x, next, v) {
    const all = [...x.matchAll(/<p:cNvPr id="(\d+)" name="(mo-[^"]+)"/g)], R = this.rnd(31), out = [];
    const tg = sp => `<p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl>`, ms = t => Math.round(t * v);
    const fx = (sp, at, id, cls, inner) => out.push(`<p:par><p:cTn id="${next()}" presetID="${id}" presetClass="${cls}" presetSubtype="0" fill="hold" grpId="${cls === 'exit' ? 1 : 0}" nodeType="withEffect"><p:stCondLst><p:cond delay="${ms(at)}"/></p:stCondLst><p:childTnLst>${inner}</p:childTnLst></p:cTn></p:par>`);
    const vis = (sp, val, at = 0) => `<p:set><p:cBhvr><p:cTn id="${next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${ms(at)}"/></p:stCondLst></p:cTn>${tg(sp)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${val}"/></p:to></p:set>`;
    const fade = (sp, dir, dur) => `<p:animEffect transition="${dir}" filter="fade"><p:cBhvr><p:cTn id="${next()}" dur="${ms(dur)}"/>${tg(sp)}</p:cBhvr></p:animEffect>`;
    const val = (sp, at, a, b, dur) => `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${next()}" dur="${ms(dur)}" decel="80000" fill="hold"/>${tg(sp)}<p:attrNameLst><p:attrName>${at}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${a}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="${b}"/></p:val></p:tav></p:tavLst></p:anim>`;
    const gone = (sp, at, dur) => fx(sp, at, 10, 'exit', fade(sp, 'out', dur) + vis(sp, 'hidden', dur - 1)), ex = new Set();
    for (const [, sp, name] of all) {
      const i = +(name.match(/\d+$/) || [0])[0];
      if (/bui/.test(name)) fx(sp, R() * 900, 10, 'entr', vis(sp, 'visible') + fade(sp, 'in', 500));
      else if (/chop/.test(name)) { fx(sp, 0, 10, 'entr', vis(sp, 'visible') + fade(sp, 'in', 400)); gone(sp, 1000, 600); ex.add(sp); }
      else if (/manh/.test(name)) { const a = -Math.PI / 2 + (i + .5) * Math.PI / 5, f = n => (n < 0 ? '' : '+') + n.toFixed(3); fx(sp, 850 + i * 60, 2, 'entr', vis(sp, 'visible') + val(sp, 'ppt_x', '#ppt_x' + f(Math.cos(a) * .6), '#ppt_x', 850) + val(sp, 'ppt_y', '#ppt_y' + f(Math.sin(a) * .95), '#ppt_y', 850)); }
      else if (/nen/.test(name)) fx(sp, 2250, 10, 'entr', vis(sp, 'visible') + fade(sp, 'in', 450));
      else if (/vong/.test(name)) { fx(sp, 2250 + i * 160, 23, 'entr', vis(sp, 'visible') + val(sp, 'ppt_w', '0', '#ppt_w', 700) + val(sp, 'ppt_h', '0', '#ppt_h', 700)); gone(sp, 2700 + i * 160, 450); ex.add(sp); }
    }
    return { eff: out.join(''), bld: all.map(([, sp]) => `<p:bldP spid="${sp}" grpId="0" animBg="1"/>${ex.has(sp) ? `<p:bldP spid="${sp}" grpId="1" animBg="1"/>` : ''}`).join(''), adv: ms(3500) };
  }
};

/* ---------- Máy quay bay qua từng điểm trên ảnh người dùng tải lên (bản đồ, sơ đồ, ảnh lớn) ----------
   Mỗi điểm: nhãn, nội dung và toạ độ x, y tính theo phần trăm của ảnh. Không tự vẽ bản đồ. */
const Diem = {
  i: -1, K: 2.3, CX: 67, CY: 28.1,
  img(s) { return s.img?.kind === 'lib' ? Img.meta(Deck.nb() || { images: [] }, s.img) : null; },
  /* Khung ảnh trên slide, đơn vị là phần trăm bề ngang slide (slide cao 56,25) */
  box(m) { const k = Math.min(62 / m.w, 51 / m.h), w = m.w * k, h = m.h * k; return { x: 36 + (62 - w) / 2, y: (56.25 - h) / 2, w, h }; },
  on(p) { return Number.isFinite(p?.x) && Number.isFinite(p?.y); },
  list(s) { return (s.steps || []).map((p, i) => [p, i]).filter(([p]) => this.on(p)).map(x => x[1]); },
  cam(b, p) { return p ? { k: this.K, x: this.CX - b.x - this.K * b.w * p.x / 100, y: this.CY - b.y - this.K * b.h * p.y / 100 } : { k: 1, x: 0, y: 0 }; },
  panel(s, i) {
    const p = s.steps?.[i], n = (s.steps || []).length;
    return p ? `<p class="no"><b>${String(i + 1).padStart(2, '0')}</b> / ${String(n).padStart(2, '0')}</p><h3>${esc(p.label)}</h3><p>${esc(p.text)}</p>` : `<ol>${(s.steps || []).slice(0, 9).map(x => `<li>${esc(x.label)}</li>`).join('')}</ol>`;
  },
  html(s) {
    const m = this.img(s); if (!m) return `<div class="sl-map"><div class="trong">Tải bản đồ hoặc ảnh lớn lên ở mục Sửa tay, rồi bấm lên ảnh để đặt từng điểm.</div><aside><h2>${esc(s.title)}</h2><div class="nd">${this.panel(s, -1)}</div></aside></div>`;
    const b = this.box(m), c = v => v.toFixed(2) + 'cqw';
    return `<div class="sl-map"><div class="cam" style="left:${c(b.x)};top:${c(b.y)};width:${c(b.w)};height:${c(b.h)}"><img src="${esc(m.url)}" alt="${esc(m.name || '')}" draggable="false">${this.list(s).map(i => `<span class="sl-dm" data-i="${i}" style="left:${s.steps[i].x}%;top:${s.steps[i].y}%"><i></i><em>${esc(s.steps[i].label)}</em></span>`).join('')}</div><aside><h2>${esc(s.title)}</h2><div class="nd">${this.panel(s, -1)}</div></aside>${m.credit ? `<small>Ảnh: ${esc(m.credit)}</small>` : ''}</div>`;
  },
  to(i, s = Deck.deck().slides[Deck.cur]) {
    const el = $('#pr-stage .slw:not(.ghost) .sl-map'), cam = el?.querySelector('.cam'), m = this.img(s); if (!cam || !m) return; this.i = i; const b = this.box(m), q = this.cam(b, i >= 0 ? s.steps[i] : null), t = Zoom.ms(1500);
    cam.style.transition = `transform ${t}ms cubic-bezier(.6,0,.15,1)`; cam.style.setProperty('--z', 1 / q.k); cam.style.transform = `translate(${q.x}cqw,${q.y}cqw) scale(${q.k})`;
    cam.classList.toggle('gan', i >= 0); cam.querySelectorAll('.sl-dm').forEach(d => d.classList.toggle('on', +d.dataset.i === i));
    const nd = el.querySelector('.nd'); nd.innerHTML = this.panel(s, i); for (const [k, e] of [...nd.children].entries()) e.animate([{ opacity: 0, transform: 'translateX(-1.4cqw)' }, { opacity: 1, transform: 'none' }], { duration: Zoom.ms(500) || 1, delay: Zoom.ms(250 + k * 120), fill: 'backwards', easing: 'ease-out' });
  },
  /* Phím Sau: toàn cảnh → từng điểm → toàn cảnh → slide sau */
  step(n, s) {
    const l = this.list(s); if (!l.length || !this.img(s)) return false; if (this.end && n > 0) return false;
    const at = (this.end ? l.length : l.indexOf(this.i)) + n; if (at >= 0 && at < l.length) { this.end = false; this.to(l[at], s); return true; }
    if (this.i >= 0) { this.end = at >= l.length; this.to(-1, s); return true; } return false;
  },
  /* Trong màn sửa: bấm lên ảnh để đặt điểm chưa có chỗ, hoặc dời điểm gần nhất */
  place(e) {
    const s = Deck.deck()?.slides[Deck.cur], cam = e.target.closest('#dk-stage .cam'); if (s?.layout !== 'map' || !cam) return false;
    const r = cam.getBoundingClientRect(), x = +((e.clientX - r.left) / r.width * 100).toFixed(1), y = +((e.clientY - r.top) / r.height * 100).toFixed(1); Deck.snap(); s.steps ||= [];
    let k = s.steps.findIndex(p => !this.on(p)); if (k < 0 && !s.steps.length) { s.steps.push({ label: 'Điểm 1', text: '' }); k = 0; }
    if (k < 0) k = s.steps.map((p, i) => [Math.hypot((p.x - x) * r.width, (p.y - y) * r.height), i]).sort((a, b) => a[0] - b[0])[0][1];
    Object.assign(s.steps[k], { x, y }); App.save(); Deck.shown = Deck.cur; Deck.draw(); const left = s.steps.filter(p => !this.on(p)).length; toast(`Đã đặt “${s.steps[k].label}”.${left ? ` Còn ${left} điểm, bấm tiếp lên ảnh.` : ' Muốn dời điểm nào thì bấm gần điểm đó.'}`); return true;
  },
  /* Một trạng thái của slide trong PowerPoint; các trạng thái nối nhau bằng Morph nhờ tên hình trùng nhau */
  ppt(p, sl, s, at, pic, T, F, FH, note) {
    const U = 13.333 / 100, st = s.steps || [], lua = T.motif === 'lua';
    if (pic) {
      const b = this.box(pic), q = this.cam(b, at >= 0 ? st[at] : null); sl.addImage({ data: pic.data, x: (b.x + q.x) * U, y: (b.y + q.y) * U, w: b.w * q.k * U, h: b.h * q.k * U, altText: pic.name || 'Ảnh nhiều điểm', objectName: '!!anh' });
      for (const i of this.list(s)) {
        const X = (b.x + q.x + b.w * q.k * st[i].x / 100) * U, Y = (b.y + q.y + b.h * q.k * st[i].y / 100) * U, on = i === at, d = on ? .34 : .2;
        if (on) sl.addShape('ellipse', { x: X - .55, y: Y - .55, w: 1.1, h: 1.1, fill: { type: 'none' }, line: { color: 'FFE08A', width: 2 }, objectName: '!!vong' });
        sl.addShape('ellipse', { x: X - d / 2, y: Y - d / 2, w: d, h: d, fill: { color: on ? 'D7262E' : 'F5C542' }, line: { color: 'FFFFFF', width: 1.5 }, objectName: '!!d' + i });
        if (on || at < 0) sl.addText(st[i].label, { x: X - 1.3, y: Y + (on ? .6 : .1), w: 2.6, h: .34, fontFace: F, fontSize: on ? 16 : 11, bold: true, color: 'FFFFFF', align: 'center', margin: 0, shadow: { type: 'outer', blur: 3, offset: 1, angle: 90, color: '000000', opacity: .9 }, objectName: '!!ten' + i });
      }
    }
    sl.addShape(lua ? 'snip2DiagRect' : 'roundRect', { x: .4, y: .5, w: 4, h: 6.5, rectRadius: .12, fill: { color: T.panel }, line: { color: T.a2, width: 1.25 }, objectName: '!!bang' });
    sl.addText(s.title || '', { x: .7, y: .75, w: 3.4, h: 1.25, fontFace: FH, fontSize: 24, bold: true, color: lua ? T.a1 : T.ink, valign: 'top', margin: 0, fit: 'shrink', objectName: '!!tieude' });
    if (at < 0) sl.addText(st.slice(0, 9).map((x, i, a) => ({ text: `${i + 1}.  ${x.label}`, options: { breakLine: i < a.length - 1, paraSpaceAfter: 6 } })), { x: .7, y: 2.2, w: 3.4, h: 4.4, fontFace: F, fontSize: 16, color: T.ink, valign: 'top', margin: 0, fit: 'shrink', objectName: 'danhsach' });
    else {
      sl.addText([{ text: String(at + 1).padStart(2, '0'), options: { fontSize: 48, bold: true, color: T.a1 } }, { text: ' / ' + String(st.length).padStart(2, '0'), options: { fontSize: 16, color: T.muted } }], { x: .7, y: 2.1, w: 3.4, h: .95, fontFace: FH, margin: 0, valign: 'middle', objectName: 'so' + at });
      sl.addText(st[at].label, { x: .7, y: 3.15, w: 3.4, h: .8, fontFace: FH, fontSize: 22, bold: true, color: T.a1, margin: 0, valign: 'top', fit: 'shrink', objectName: 'nhan' + at });
      sl.addText(st[at].text || '', { x: .7, y: 4, w: 3.4, h: 2.6, fontFace: F, fontSize: 17, color: T.ink, margin: 0, valign: 'top', fit: 'shrink', objectName: 'nd' + at });
    }
    if (note) sl.addText(note, { x: .7, y: 6.62, w: 3.4, h: .28, fontFace: F, fontSize: 9, color: T.muted, margin: 0, fit: 'shrink', objectName: '!!nguon' });
  }
};

/* ---------- Học từ mẫu "giấy kem trên nền đỏ" và mẫu "cánh cửa": nền trang, chuyển cảnh lụa phủ, cánh cửa, lật trang, mở cửa đầu bài ---------- */
Object.assign(Phim, {
  /* Nền đỏ có nếp lụa mềm, dùng chung cho bìa, mở phần và trang nội dung */
  red(T, seed) {
    const M = Art.mix.bind(Art), b = T.titleBg, hi = M(b, 'FF6A5A', .35), lo = M(b, '000000', .38), R = this.rnd(seed);
    const fold = (y, h, c, o) => `<path d="M-60 ${y}C300 ${y - h} 520 ${y + h} 840 ${y + h * .1}S1340 ${y - h} 1680 ${y}V${y + h * .6}C1300 ${y - h * .2} 1100 ${y + h * 1.1} 800 ${y + h}S260 ${y + h * .2} -60 ${y + h * .8}z" fill="${c}" opacity="${o}"/>`;
    return `<defs><linearGradient id="rb" x2="1" y2="1"><stop stop-color="${hi}"/><stop offset=".55" stop-color="#${b}"/><stop offset="1" stop-color="${lo}"/></linearGradient><filter id="rf" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="28"/></filter><radialGradient id="rv" r=".8"><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></radialGradient></defs><rect width="1600" height="900" fill="url(#rb)"/><g filter="url(#rf)">${[[90, 130, hi, .45], [300, 150, lo, .5], [520, 140, hi, .35], [720, 150, lo, .5]].map(a => fold(...a)).join('')}</g>${Array.from({ length: 26 }, () => `<circle cx="${(R() * 1600).toFixed()}" cy="${(R() * 900).toFixed()}" r="${(1 + R() * 2).toFixed(1)}" fill="#FFE29A" opacity="${(.2 + R() * .4).toFixed(2)}"/>`).join('')}<rect width="1600" height="900" fill="url(#rv)"/>`;
  },
  hoa(x, y, z, flip) { return `<g transform="translate(${x} ${y}) scale(${flip ? -z : z} ${z})"><g transform="translate(-60 -6) scale(1.2)">${QD.la()}</g><g transform="translate(70 4) scale(1.05) rotate(14)">${QD.la('#3A8A56')}</g><g transform="scale(1.25)">${QD.sen()}</g><g transform="translate(-96 18) scale(.8) rotate(-16)">${QD.sen('#F6BCC8', '#E88CA2')}</g><g transform="translate(98 22) scale(.7) rotate(18)">${QD.sen()}</g></g>`; },
  giay(T, kind) {
    const gold = '#' + T.a2, open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">`;
    const ribbon = `<path d="M0 0H1600V58C1320 104 1100 40 800 70S260 110 0 60z" fill="${Art.mix(T.titleBg, '000000', .28)}"/><path d="M0 60C260 110 500 100 800 70S1320 104 1600 58" fill="none" stroke="${gold}" stroke-width="4"/>`;
    if (kind === 'cover') return open + this.red(T, 5) + Nen.drum(800, 470, 420, gold, .16) + ribbon + `<g transform="translate(70 92) scale(.62)">${QD.bualiem('#F6CF5A')}</g>${QD.star(1460, 150, 58, '#F6CF5A')}` + this.hoa(150, 850, 1.15) + this.hoa(1450, 850, 1.15, 1) + '</svg>';
    if (kind === 'section' || kind === 'quote') return open + this.red(T, 9) + Nen.drum(kind === 'quote' ? 800 : 1250, 450, 460, gold, .15) + ribbon + this.hoa(130, 860, .95) + '</svg>';
    const p = '#' + T.bg;
    return open + this.red(T, 3) + `<defs><filter id="ps" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dy="10" stdDeviation="14" flood-opacity=".35"/></filter><linearGradient id="pg" x2="0" y2="1"><stop stop-color="${Art.mix(T.bg, 'FFFFFF', .5)}"/><stop offset="1" stop-color="${p}"/></linearGradient></defs><rect x="54" y="34" width="1492" height="832" rx="22" fill="url(#pg)" filter="url(#ps)"/><rect x="70" y="50" width="1460" height="800" rx="14" fill="none" stroke="#${T.a1}" stroke-width="2" opacity=".55"/>${Nen.drum(1420, 760, 300, '#' + T.a1, .06)}` + this.hoa(1490, 892, .62, 1) + this.hoa(110, 892, .52) + '</svg>';
  },

  /* Dải lụa đỏ dùng cho chuyển cảnh "Lụa phủ" */
  silk() {
    if (this._silk) return this._silk; const st = [['8C0B12', 0], ['D7262E', .12], ['F04A44', .2], ['B3141B', .32], ['7A0910', .44], ['C81E25', .56], ['F2564C', .64], ['A3121A', .76], ['D42A2E', .88], ['8C0B12', 1]];
    const sv = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" preserveAspectRatio="none"><defs><linearGradient id="s">${st.map(([c, o]) => `<stop offset="${o}" stop-color="#${c}"/>`).join('')}</linearGradient><linearGradient id="g"><stop stop-color="#8A5A12"/><stop offset=".5" stop-color="#FFE9A8"/><stop offset="1" stop-color="#8A5A12"/></linearGradient></defs><path d="M90 0C10 160 170 300 60 460S20 760 110 900H710C800 740 640 600 740 440S780 140 700 0z" fill="url(#s)"/><path d="M90 0C10 160 170 300 60 460S20 760 110 900M700 0C780 140 840 280 740 440S800 740 710 900" fill="none" stroke="url(#g)" stroke-width="6"/></svg>`;
    return this._silk = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(sv)}")`;
  },
  ghost(w, old, z = -1) { w.classList.add('cat'); clearTimeout(w._cat); w._cat = setTimeout(() => w.classList.remove('cat'), 1700 * (SPEED[Deck.deck()?.speed] || 1)); old.className = 'slw ghost'; old.style.transform = old.style.transition = ''; old.style.zIndex = z; old.setAttribute('aria-hidden', 'true'); w.append(old); return old; },
  done(w, list, ms) { setTimeout(() => list.forEach(e => e.remove()), ms * (SPEED[Deck.deck()?.speed] || 1) + 60); },
  phu(w, old, dir) {
    const a = w.querySelector('.sl'), s = dir < 0 ? -1 : 1, T = { duration: 1400, easing: 'cubic-bezier(.5,.08,.4,.96)', fill: 'backwards' }, g = this.ghost(w, old), b = document.createElement('i');
    b.className = 'phim-lua'; b.style.backgroundImage = this.silk(); w.append(b);
    const cut = v => s > 0 ? `inset(0 0 0 ${v}%)` : `inset(0 ${v}% 0 0)`;
    a.animate([{ clipPath: cut(100) }, { clipPath: cut(100), offset: .18 }, { clipPath: cut(0), offset: .82 }, { clipPath: cut(0) }], T);
    b.animate([{ transform: `translateX(${s > 0 ? 182 : -100}%)` }, { transform: `translateX(${s > 0 ? -100 : 182}%)` }], { ...T, fill: 'both' });
    this.done(w, [g, b], 1400);
  },
  cua(w, old, dir) {
    const a = w.querySelector('.sl'), g = this.ghost(w, old, 6), T = { duration: 1500, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards' }, R = old.cloneNode(true);
    g.style.clipPath = 'inset(0 50% 0 0)'; R.style.clipPath = 'inset(0 0 0 50%)'; w.append(R);
    g.animate([{ transform: 'perspective(160cqw) rotateY(0)', filter: 'brightness(1)' }, { transform: 'perspective(160cqw) rotateY(-100deg)', filter: 'brightness(.45)' }], { ...T, transformOrigin: '0 50%' }); g.style.transformOrigin = '0 50%';
    R.style.transformOrigin = '100% 50%'; R.animate([{ transform: 'perspective(160cqw) rotateY(0)', filter: 'brightness(1)' }, { transform: 'perspective(160cqw) rotateY(100deg)', filter: 'brightness(.45)' }], T);
    a.animate([{ filter: 'brightness(.35)', transform: 'scale(1.05)' }, { filter: 'none', transform: 'none' }], { duration: 1500, easing: 'ease-out' });
    this.done(w, [g, R], 1500);
  },
  lat(w, old, dir) {
    const a = w.querySelector('.sl'), T = { duration: 1200, easing: 'cubic-bezier(.45,.05,.3,1)' };
    if (dir >= 0) { const g = this.ghost(w, old, 6); g.style.transformOrigin = '0 50%'; g.animate([{ transform: 'perspective(260cqw) rotateY(0)', filter: 'brightness(1)', boxShadow: '0 0 0 rgb(0 0 0/0)' }, { transform: 'perspective(260cqw) rotateY(-96deg)', filter: 'brightness(.6)', boxShadow: '3cqw 0 4cqw rgb(0 0 0/.45)' }], { ...T, fill: 'forwards' }); a.animate([{ filter: 'brightness(.7)' }, { filter: 'none' }], T); this.done(w, [g], 1200); }
    else { const g = this.ghost(w, old); a.style.transformOrigin = '0 50%'; a.animate([{ transform: 'perspective(260cqw) rotateY(-96deg)', filter: 'brightness(.6)' }, { transform: 'perspective(260cqw) rotateY(0)', filter: 'none' }], { ...T, fill: 'backwards' }); this.done(w, [g], 1200); }
  },

  /* Hai cánh cửa sơn đỏ, viền vàng, mặt trống đồng ở giữa: mở ra đầu bài, khép lại cuối bài */
  /* Có mở đầu và khép cuối (cánh cửa hoặc trống đồng) */
  ke(d) { return ['cua', 'trong'].includes(d?.opening); },
  /* Nền đỏ có tia sáng, giữa là mặt trống đồng vàng (theo các mẫu mở đầu bằng trống đồng xoay rồi tách đôi) */
  trongSvg(T, drum = true, only) {
    const M = (a, b, k) => Art.mix(a.replace('#', ''), b, k), base = T.motif === 'gt' || /^(army|armylight)$/.test(Deck.deck()?.theme) ? T.titleBg : 'A3111A', gold = '#E8BE55';
    const rays = Array.from({ length: 36 }, (_, i) => `<path d="M800 450L${(800 + 1400 * Math.cos(i * Math.PI / 18)).toFixed()} ${(450 + 1400 * Math.sin(i * Math.PI / 18)).toFixed()}L${(800 + 1400 * Math.cos((i + .45) * Math.PI / 18)).toFixed()} ${(450 + 1400 * Math.sin((i + .45) * Math.PI / 18)).toFixed()}z" fill="#FFD98A" opacity=".07"/>`).join('');
    const d = `<circle cx="800" cy="450" r="400" fill="url(#tg)"/>${Nen.drum(800, 450, 360, gold, .95)}<circle cx="800" cy="450" r="372" fill="none" stroke="${gold}" stroke-width="6"/>`;
    const defs = `<defs><radialGradient id="tb" r=".75"><stop stop-color="${M(base, 'FF8A50', .3)}"/><stop offset=".6" stop-color="#${base.replace('#', '')}"/><stop offset="1" stop-color="${M(base, '000000', .55)}"/></radialGradient><radialGradient id="tg"><stop stop-color="#FFE7A0" stop-opacity=".35"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient></defs>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">${defs}${only ? d : `<rect width="1600" height="900" fill="url(#tb)"/>${rays}${drum ? d : ''}`}</svg>`;
  },
  doorSvg(T, kind) {
    if (kind === 'trong') return this.trongSvg(T);
    const M = (a, b, k) => Art.mix(a.replace('#', ''), b, k), base = M(T.titleBg || '7A0C14', '000000', .42), hi = M(base, 'FF7A50', .18), gold = '#E3B04B', R = this.rnd(13);
    const leaf = x => `<rect x="${x + 26}" y="26" width="722" height="848" fill="none" stroke="${gold}" stroke-width="5"/><rect x="${x + 48}" y="48" width="678" height="804" fill="none" stroke="${gold}" stroke-width="1.5" opacity=".7"/>` + [[90, 380], [500, 330]].map(([y, h]) => `<rect x="${x + 92}" y="${y}" width="590" height="${h}" rx="10" fill="${M(base, '000000', .2)}" stroke="${gold}" stroke-width="3"/><rect x="${x + 112}" y="${y + 20}" width="550" height="${h - 40}" rx="6" fill="none" stroke="${gold}" stroke-width="1.2" opacity=".6"/>`).join('') + [[x + 92, 90], [x + 682, 90], [x + 92, 830], [x + 682, 830]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9" fill="${gold}"/>`).join('');
    const nail = Array.from({ length: 5 }, (_, j) => Array.from({ length: 2 }, (_, i) => `<circle cx="${[200, 1400][i]}" cy="${150 + j * 150}" r="7" fill="${gold}" opacity=".85"/>`).join('')).join('');
    const grain = Array.from({ length: 40 }, () => { const y = (R() * 900).toFixed(); return `<path d="M0 ${y}q400 ${(R() * 16 - 8).toFixed()} 800 0t800 0" stroke="#000" stroke-width="${(1 + R() * 2).toFixed(1)}" opacity=".08" fill="none"/>`; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><defs><linearGradient id="d" x2="1"><stop stop-color="${M(base, '000000', .3)}"/><stop offset=".48" stop-color="${hi}"/><stop offset=".5" stop-color="${M(base, '000000', .4)}"/><stop offset=".52" stop-color="${hi}"/><stop offset="1" stop-color="${M(base, '000000', .3)}"/></linearGradient><radialGradient id="v" r=".75"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".5"/></radialGradient></defs><rect width="1600" height="900" fill="url(#d)"/>${grain}${leaf(0)}${leaf(800)}${nail}${Nen.drum(800, 470, 250, gold, .9)}<path d="M800 0V900" stroke="#1A0503" stroke-width="5"/>${[740, 860].map(x => `<circle cx="${x}" cy="470" r="34" fill="none" stroke="${gold}" stroke-width="9"/><circle cx="${x}" cy="430" r="11" fill="${gold}"/>`).join('')}<rect width="1600" height="900" fill="url(#v)"/></svg>`;
  },
  async doorPng(T, kind) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.doorSvg(T, kind)); await im.decode(); const c = document.createElement('canvas'); c.width = 1600; c.height = 900; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/jpeg', .9).replace(/^data:/, ''); },
  door(stage, close, done) {
    const w = stage.querySelector('.slw'); if (!w) return false;
    const T = THEMES[Deck.deck()?.theme] || THEMES.plate, tr = Deck.deck()?.opening === 'trong', url = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(tr ? this.trongSvg(T, false) : this.doorSvg(T))}")`, box = document.createElement('div'); box.className = 'phim-cua' + (tr ? ' trong' : '');
    box.innerHTML = '<i></i><i></i>'; w.classList.add('cat'); if (!close) setTimeout(() => w.classList.remove('cat'), 2600 * (SPEED[Deck.deck()?.speed] || 1)); const [L, Rr] = box.children; L.style.backgroundImage = Rr.style.backgroundImage = url; w.append(box);
    const v = SPEED[Deck.deck()?.speed] || 1, still = this.still(), D = still ? 1 : (tr ? 1300 : 1600) * v, wait = close || still ? 0 : (tr ? 1500 : 700) * v, K = { duration: D, delay: wait, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'both' };
    // Trống đồng: hai nửa nền trượt ra hai bên; cánh cửa: hai cánh xoay vào trong
    const fr = [{ transform: tr ? 'translateX(0)' : 'perspective(160cqw) rotateY(0)', filter: 'brightness(1)' }], to = s => [{ transform: tr ? `translateX(${s * 102}%)` : `perspective(160cqw) rotateY(${s * 104}deg)`, filter: tr ? 'brightness(.8)' : 'brightness(.4)' }];
    const kf = s => close ? [...to(s), ...fr] : [...fr, ...to(s)];
    L.animate(kf(-1), K); Rr.animate(kf(1), K);
    if (tr) {
      // Mặt trống xoay vào giữa, dừng lại, rồi phóng to và tan khi nền tách đôi
      const b = document.createElement('b'); b.style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.trongSvg(T, true, true))}")`; box.append(b);
      const all = still ? 1 : wait + D, k = all > 1 ? wait / all : .5;
      b.animate(close ? [{ transform: 'scale(1.8) rotate(90deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }] : [{ transform: 'scale(.55) rotate(-160deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1, offset: k * .8 }, { transform: 'scale(1) rotate(0)', opacity: 1, offset: k }, { transform: 'scale(2.4) rotate(30deg)', opacity: 0 }], { duration: close ? D : all, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' });
    }
    // Trang bìa phía sau chỉ bắt đầu hiện chữ khi cửa đã hé
    if (!close && !still) for (const a of w.querySelector('.sl')?.getAnimations({ subtree: true }) || []) if (a.effect?.getTiming().iterations !== Infinity) { a.pause(); setTimeout(() => a.play(), wait + D * .35); }
    if (close) return box;
    const me = this.live = { end: () => { if (this.live !== me) return; this.live = null; box.remove(); done?.(); } };
    setTimeout(() => me.end(), D + wait + 80); return true;
  }
});
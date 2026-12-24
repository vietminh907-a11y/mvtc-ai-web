/* Lõi: tiện ích, lưu trữ, đọc tài liệu, chia đoạn, tìm kiếm, gọi AI. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 4200);
}

/* ---------- Lưu trữ (IndexedDB, dự phòng localStorage, dự phòng bộ nhớ) ---------- */
const Store = {
  db: null, mem: null,
  async open() {
    try {
      this.db = await new Promise((ok, no) => {
        const r = indexedDB.open('so-ai-studio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
      });
    } catch { this.db = null; }
  },
  async get(k) {
    if (this.db) try {
      return await new Promise((ok, no) => { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    } catch {}
    try { const v = localStorage.getItem('sas:' + k); return v ? JSON.parse(v) : undefined; } catch {}
    return this.mem?.[k];
  },
  async set(k, v) {
    if (this.db) try {
      await new Promise((ok, no) => { const tx = this.db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = ok; tx.onerror = () => no(tx.error); });
      return true;
    } catch {}
    try { localStorage.setItem('sas:' + k, JSON.stringify(v)); return true; } catch {}
    (this.mem ||= {})[k] = v; return false;
  }
};

/* ---------- Đọc tài liệu ---------- */
const Parse = {
  kind(name) {
    const e = name.toLowerCase().split('.').pop();
    if (e === 'pdf') return 'pdf';
    if (e === 'docx') return 'docx';
    if (e === 'pptx') return 'pptx';
    if (['html', 'htm'].includes(e)) return 'html';
    if (['csv', 'tsv'].includes(e)) return 'csv';
    if (e === 'json') return 'json';
    if (['md', 'markdown'].includes(e)) return 'md';
    return 'txt';
  },
  async file(f, onStep = () => {}) {
    const k = this.kind(f.name);
    if (k === 'pdf') return this.pdf(f, onStep);
    if (k === 'docx') {
      if (!window.mammoth) throw new Error('Thư viện đọc DOCX chưa tải được');
      const r = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
      return r.value;
    }
    if (k === 'pptx') return this.pptx(f);
    const t = await f.text();
    if (k === 'html') {
      const d = new DOMParser().parseFromString(t, 'text/html');
      d.querySelectorAll('script,style,noscript,template').forEach(e => e.remove());
      d.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,li,br,tr,section,article,header,footer,blockquote,pre').forEach(e => e.append('\n\n'));
      return (d.body?.textContent || '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*/g, '\n\n').trim();
    }
    if (k === 'json') { try { return JSON.stringify(JSON.parse(t), null, 1); } catch { return t; } }
    if (k === 'csv') return this.csv(t, f.name.endsWith('.tsv') ? '\t' : ',');
    return t;
  },
  async pdf(f, onStep) {
    const lib = window.pdfjsLib;
    if (!lib) throw new Error('Thư viện đọc PDF chưa tải được');
    try { lib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch {}
    const doc = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
    const out = [];
    for (let p = 1; p <= doc.numPages; p++) {
      onStep(`Đang đọc trang ${p}/${doc.numPages}`);
      const c = await (await doc.getPage(p)).getTextContent();
      let line = '', lastY = null; const lines = [];
      for (const it of c.items) {
        const y = it.transform?.[5];
        if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ''; }
        line += it.str + (it.hasEOL ? '\n' : ''); lastY = y;
      }
      lines.push(line);
      out.push(`[Trang ${p}]\n` + lines.join('\n').replace(/\n{3,}/g, '\n\n'));
    }
    return out.join('\n\n');
  },
  async pptx(f) {
    if (!window.JSZip) throw new Error('Thư viện đọc PPTX chưa tải được');
    const zip = await JSZip.loadAsync(await f.arrayBuffer());
    const names = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
    const out = [];
    for (const [i, n] of names.entries()) {
      const xml = await zip.file(n).async('string');
      const paras = xml.split('</a:p>').map(p => [...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m => m[1]).join('')).filter(Boolean);
      const d = document.createElement('textarea');
      out.push(`[Slide ${i + 1}]\n` + paras.map(p => { d.innerHTML = p; return d.value; }).join('\n'));
    }
    return out.join('\n\n');
  },
  csv(t, sep) {
    const rows = t.split(/\r?\n/).filter(Boolean).map(r => r.split(sep).map(c => c.replace(/^"|"$/g, '').trim()));
    if (!rows.length) return '';
    const h = rows[0];
    return `Bảng dữ liệu ${rows.length - 1} dòng, cột: ${h.join(', ')}\n\n` +
      rows.slice(1).map(r => h.map((c, i) => `${c}: ${r[i] ?? ''}`).join('; ')).join('\n');
  }
};

/* ---------- Chia đoạn và tìm kiếm BM25 (hỗ trợ tiếng Việt không dấu) ---------- */
function chunkText(text, max = 700) {
  const paras = text.replace(/\r/g, '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const out = []; let cur = '';
  for (let p of paras) {
    while (p.length > max * 1.6) {
      const cut = p.lastIndexOf('. ', max) > max * 0.4 ? p.lastIndexOf('. ', max) + 1 : max;
      if (cur) { out.push(cur); cur = ''; }
      out.push(p.slice(0, cut).trim()); p = p.slice(cut).trim();
    }
    if (cur && cur.length + p.length + 2 > max) { out.push(cur); cur = p; }
    else cur = cur ? cur + '\n\n' + p : p;
  }
  if (cur) out.push(cur);
  return out;
}
/* Chuẩn hoá chữ tiếng Việt: dựng sẵn (NFC), bỏ ký tự ẩn, gộp khoảng trắng — tránh lỗi dấu khi hiển thị và xuất file */
function fixText(t) {
  return String(t || '').normalize('NFC').replace(/[​-‍﻿­]/g, '').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl')
    .replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n');
}
/* Nhận diện văn bản gõ bằng bảng mã cũ (TCVN3/ABC, VNI) — loại này sẽ hiện sai chữ với mọi phông Unicode */
function legacyVN(t) {
  const s = String(t || '').slice(0, 20000), L = (s.match(/\p{L}/gu) || []).length || 1;
  const tcvn = (s.match(/[µ¸¶·¹¨»¾¼½ÆÇÞßåæçëîïñöøûüþ©ª«¬®¯°±²³´¦§]/g) || []).length;
  const vni = (s.match(/[aeiouyAEIOUY][øùúûõï]|ñ[aeiou]|Ñ/g) || []).length;
  return vni / L > 0.01 ? 'VNI' : tcvn / L > 0.02 ? 'TCVN3' : '';
}
/* Ký tự sẽ hiện sai: ký tự thay thế, vùng dùng riêng, dấu rời không gắn chữ */
const BADCH = /[�-]|(^|[^\p{L}])[̀-ͯ]/u;
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const STOP = new Set('va la cua cac nhung mot co cho voi trong khi thi de den tu nay do da duoc se tai ve nhu cung theo hay hoac neu ma khong the vao ra len the gi nao bao nhieu the nao the a an and the of to in is for on what how which'.split(' '));
function tokens(s) {
  const w = fold(s).split(/[^a-z0-9]+/).filter(x => x && !STOP.has(x));
  const out = [...w];
  for (let i = 0; i < w.length - 1; i++) out.push(w[i] + '_' + w[i + 1]);
  return out;
}
function search(nb, query, k = 6) {
  const docs = [];
  for (const s of nb.sources) if (s.on) for (const c of s.chunks) docs.push({ s, c, t: c._t ||= tokens(c.text) });
  if (!docs.length) return [];
  const q = [...new Set(tokens(query))];
  const N = docs.length, avg = docs.reduce((a, d) => a + d.t.length, 0) / N;
  const df = {}; for (const d of docs) for (const t of new Set(d.t)) df[t] = (df[t] || 0) + 1;
  const scored = docs.map(d => {
    const tf = {}; for (const t of d.t) tf[t] = (tf[t] || 0) + 1;
    let sc = 0;
    for (const t of q) if (tf[t]) {
      const idf = Math.log(1 + (N - df[t] + .5) / (df[t] + .5));
      sc += idf * tf[t] * 2.2 / (tf[t] + 1.2 * (.25 + .75 * d.t.length / avg)) * (t.includes('_') ? 1.5 : 1);
    }
    return { ...d, sc };
  }).filter(d => d.sc > 0).sort((a, b) => b.sc - a.sc);
  return scored.slice(0, k);
}
function keywords(text, n = 8) {
  const words = text.split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1);
  const cnt = {};
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i], b = words[i + 1];
    if (STOP.has(fold(a)) || STOP.has(fold(b)) || /^\d+$/.test(a) || /^\d+$/.test(b)) continue;
    const k = a + ' ' + b; cnt[k] = (cnt[k] || 0) + 1;
  }
  return Object.entries(cnt).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
}
function sentences(text) {
  return text.split(/\n+/)
    .map(l => l.replace(/^\s*(#{1,6}|[-*•]|\d+[.)]|\[(?:Trang|Slide) \d+\])\s*/, '').trim())
    .filter(l => l && l !== l.toUpperCase())
    .flatMap(l => l.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỹ"“0-9])/u))
    .map(s => s.trim()).filter(s => s.length > 30 && s.length < 400);
}

/* ---------- AI: Claude trong artifact, hoặc API của Anthropic (Claude), OpenAI (ChatGPT, Codex), Google (Gemini) ---------- */
const PROVIDERS = {
  anthropic: { name: 'Claude', sub: 'Anthropic API, họ model chạy Claude Code', model: 'claude-opus-5-5', hint: 'sk-ant-…' },
  openai: { name: 'ChatGPT', sub: 'GPT-6.3 Astra qua OpenAI API, chọn được model khác', model: 'gpt-6.3-astra', hint: 'sk-…' },
  gemini: { name: 'Gemini', sub: 'Google AI API, họ model chạy Antigravity', model: '', hint: 'AIza…' }
};
const AI = {
  mode: 'offline', provider: 'anthropic', cfg: { provider: null, keys: {}, models: {} }, sample: null, tts: null, downloads: null, inClaude: false,
  async init(onChange) {
    if (window.__mockSample) { this.sample = window.__mockSample; this.mode = 'claude'; onChange(); return; }
    this.inClaude = !!(window.claude && typeof window.claude.use === 'function');
    if (this.inClaude) {
      claude.use('downloads').then(d => { this.downloads = d; onChange(); }).catch(() => {});
      claude.use('tts').then(t => { this.tts = t; onChange(); }).catch(() => {});
      try { this.sample = await claude.use('sample'); } catch { this.sample = null; }
    }
    this.loadCfg(); this.pick();
    onChange();
  },
  label() {
    if (this.mode === 'claude') return 'AI: Claude';
    if (this.mode === 'api') return 'AI: ' + PROVIDERS[this.provider].name;
    return 'Chưa bật AI';
  },
  loadCfg() {
    if (Vault.on) { if (Vault.ai) this.cfg = Vault.ai; return; }
    try { const c = JSON.parse(localStorage.getItem('mvtc:ai') || 'null'); if (c) this.cfg = { provider: c.provider || null, keys: c.keys || {}, models: c.models || {} }; } catch {}
    try { const old = localStorage.getItem('sas:apikey'); if (old && !this.cfg.keys.anthropic) this.cfg.keys.anthropic = old; } catch {}
  },
  saveCfg() { if (Vault.on) { Vault.ai = this.cfg; Store.set('aikeys', this.cfg).then(ok => ok || toast('Chưa lưu được API key.', 'err')); this.pick(); return; } try { localStorage.setItem('mvtc:ai', JSON.stringify(this.cfg)); localStorage.removeItem('sas:apikey'); } catch {} this.pick(); },
  pick() {
    if (Vault.on && !Vault.send) { this.mode = 'offline'; return; }
    const p = this.cfg.provider, keys = this.cfg.keys;
    if (PROVIDERS[p] && keys[p]) { this.mode = 'api'; this.provider = p; return; }
    if (this.sample) { this.mode = 'claude'; return; }
    const any = Object.keys(PROVIDERS).find(k => keys[k]);
    if (any) { this.mode = 'api'; this.provider = any; } else this.mode = 'offline';
  },

  /* Danh sách model của từng nhà cung cấp, để chọn và để kiểm tra khoá */
  async listModels(p, key) {
    const r = p === 'anthropic' ? await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: this.hAnthropic(key) })
      : p === 'openai' ? await fetch('https://api.openai.com/v1/models', { headers: { authorization: 'Bearer ' + key } })
      : await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
    if (!r.ok) throw new Error(await this.err(p, r));
    const j = await r.json();
    if (p === 'gemini') return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
    return (j.data || []).map(m => m.id);
  },
  bestModel(p, ids) {
    if (p === 'anthropic') return this.newest(ids, 'opus') || this.newest(ids, 'fable') || (ids.includes('claude-opus-5-5') ? 'claude-opus-5-5' : ids[0]);
    if (p === 'openai' && ids.includes('gpt-6.3-astra')) return 'gpt-6.3-astra';
    const skip = /mini|nano|lite|audio|realtime|search|tts|transcribe|image|embed|vision|live|instruct/;
    const prefs = p === 'openai' ? [/^gpt-[6-9].*astra/, /^gpt-[6-9]/, /codex/, /^gpt-5/, /^gpt-4\.1/, /^gpt-4o/] : [/^gemini.*pro/, /^gemini.*flash/];
    for (const re of prefs) { const m = ids.filter(i => re.test(i) && !skip.test(i)).sort().reverse()[0]; if (m) return m; }
    return ids[0];
  },
  /* Model mới nhất của một dòng (opus, sonnet…): so số phiên bản trong tên, ví dụ claude-opus-5-6 mới hơn claude-opus-5-5 */
  newest(ids, line) {
    const re = new RegExp(`^claude-${line}-(\\d+)(?:-(\\d{1,2}))?$`), v = i => { const m = i.match(re); return m ? +m[1] * 100 + +(m[2] || 0) : -1; };
    return ids.filter(i => v(i) >= 0).sort((a, b) => v(b) - v(a))[0];
  },
  async model(p) {
    // Claude: chưa chọn model thì hỏi Anthropic một lần mỗi phiên, dùng Opus mới nhất khoá này gọi được (Opus mới ra là tự dùng)
    if (p === 'anthropic' && !this.cfg.models[p] && this._best === undefined) { try { this._best = this.newest(await this.listModels(p, this.cfg.keys[p]), 'opus') || null; } catch { this._best = null; } }
    let m = this.cfg.models[p] || (p === 'anthropic' && this._best) || PROVIDERS[p].model;
    if (!m) { m = this.bestModel(p, await this.listModels(p, this.cfg.keys[p])); if (!m) throw new Error('Không tìm được model ' + PROVIDERS[p].name + ' nào cho khoá này.'); this.cfg.models[p] = m; this.saveCfg(); }
    return m;
  },
  hAnthropic(key, beta) {
    const h = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
    if (beta) h['anthropic-beta'] = beta;
    return h;
  },
  async err(p, r) {
    let msg = '', code = ''; try { const j = await r.json(); msg = j.error?.message || j.message || ''; code = j.error?.code || ''; } catch {}
    if (code === 'model_not_found') return `${PROVIDERS[p].name}: khoá này chưa dùng được model đang chọn. Mở Cài đặt AI, bấm “Kiểm tra khoá” để chọn model khác.`;
    if (/credit_balance_exhausted|insufficient_quota/.test(code)) return `${PROVIDERS[p].name}: tài khoản API đã hết tiền hoặc credit. Hãy nạp thêm ở trang quản lý của nhà cung cấp.`;
    if (r.status === 401 || r.status === 403) return `${PROVIDERS[p].name}: API key không hợp lệ hoặc chưa có quyền (${r.status}).`;
    if (r.status === 429) return `${PROVIDERS[p].name} đang giới hạn lượt gọi, thử lại sau ít phút.`;
    return `${PROVIDERS[p].name} lỗi ${r.status}${msg ? ': ' + msg : ''}`;
  },
  async exec(tools, name, args) {
    const t = (tools || []).find(x => x.name === name);
    if (!t) return { out: 'Không có công cụ ' + name, bad: true };
    try { const o = await t.execute(args || {}); return { out: typeof o === 'string' ? o : JSON.stringify(o) }; }
    catch (e) { return { out: 'Lỗi: ' + e.message, bad: true }; }
  },

  /* Vòng lặp agent: model gọi công cụ, app chạy công cụ, gửi kết quả lại, đến khi model trả lời xong */
  async run(input, opts) {
    const p = this.provider, key = this.cfg.keys[p], model = await this.model(p);
    const msgs = (typeof input === 'string' ? [{ role: 'user', content: input }] : input).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) }));
    const effort = { quick: 'low', default: 'medium', deep: 'high' }[opts.tier || 'default'] || 'medium';
    const tools = opts.tools || [];
    const say = t => { if (t) opts.onText?.({ text: t, delta: t }); };
    let last = '';
    const pic = await Promise.all((opts.images || []).map(b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok({ type: b.type, url: r.result, data: r.result.split(',')[1] }); r.onerror = () => no(r.error); r.readAsDataURL(b); })));
    const end = msgs[msgs.length - 1], words = end.content;
    if (pic.length && p === 'anthropic') end.content = [...pic.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })), { type: 'text', text: words }];
    if (pic.length && p === 'openai') end.content = [...pic.map(i => ({ type: 'input_image', image_url: i.url })), { type: 'input_text', text: words }];
    for (let step = 0; step < (opts.steps || 10); step++) {
      let text = '', calls = [];
      if (p === 'anthropic') {
        const body = { model, max_tokens: 16000, messages: msgs };
        if (!/haiku-4|claude-3/.test(model)) body.output_config = { effort };
        // Model từ chối vì bộ lọc an toàn thì Anthropic tự chuyển sang model dự phòng; model nào không nhận tham số này thì gửi lại không kèm
        let fb = this.noFb?.[model] ? false : /^claude-(opus-5(-\d+)?|sonnet-5-5|fable-5-\d+)$/.test(model);
        if (tools.length) body.tools = tools.map(t => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
        const send = () => fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: opts.signal, headers: this.hAnthropic(key, fb ? 'server-side-fallback-2026-07-01' : ''), body: JSON.stringify(fb ? { ...body, fallbacks: 'default' } : body) });
        let r = await send();
        if (fb && r.status === 400) { const t = await r.clone().text(); if (/fallback/i.test(t)) { (this.noFb ||= {})[model] = true; fb = false; r = await send(); } }
        if (!r.ok) throw new Error(await this.err(p, r));
        const j = await r.json();
        if (j.stop_reason === 'refusal') throw new Error('Claude từ chối yêu cầu này.');
        text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
        calls = (j.content || []).filter(c => c.type === 'tool_use').map(c => ({ id: c.id, name: c.name, args: c.input }));
        if (calls.length) {
          msgs.push({ role: 'assistant', content: j.content });
          const res = [];
          for (const c of calls) { const x = await this.exec(tools, c.name, c.args); res.push({ type: 'tool_result', tool_use_id: c.id, content: x.out, ...(x.bad ? { is_error: true } : {}) }); }
          msgs.push({ role: 'user', content: res });
        }
      } else if (p === 'openai') {
        const body = { model, input: msgs, max_output_tokens: 64000, store: false }; // store: false: không để OpenAI lưu câu trả lời; suy luận được trả về dạng mã hoá để gửi lại ở bước sau
        if (/^(gpt-[5-9]|o\d)|codex/.test(model)) body.reasoning = { effort };
        if (tools.length) body.tools = tools.map(t => ({ type: 'function', name: t.name, description: t.description, parameters: t.inputSchema }));
        const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', signal: opts.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(await this.err(p, r));
        const j = await r.json(), out = j.output || [];
        text = out.filter(o => o.type === 'message').flatMap(o => o.content || []).filter(c => c.type === 'output_text').map(c => c.text).join('');
        calls = out.filter(o => o.type === 'function_call').map(o => ({ id: o.call_id, name: o.name, args: (() => { try { return JSON.parse(o.arguments || '{}'); } catch { return {}; } })() }));
        const no = out.flatMap(o => o.content || []).find(c => c.type === 'refusal');
        if (no && !text) throw new Error('ChatGPT từ chối yêu cầu này.');
        if (j.status === 'failed') throw new Error('ChatGPT lỗi: ' + (j.error?.message || 'không rõ nguyên nhân'));
        if (j.status === 'incomplete') { if (!text) throw new Error('ChatGPT dừng giữa chừng trước khi trả lời xong. Hãy hỏi ngắn hơn hoặc chọn chế độ Nhanh.'); calls = []; }
        if (calls.length) {
          msgs.push(...out);
          for (const c of calls) { const x = await this.exec(tools, c.name, c.args); msgs.push({ type: 'function_call_output', call_id: c.id, output: x.out }); }
        }
      } else {
        if (!step) { msgs.splice(0, msgs.length, ...msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))); msgs[msgs.length - 1].parts.unshift(...pic.map(i => ({ inlineData: { mimeType: i.type, data: i.data } }))); }
        const body = { contents: msgs, generationConfig: { maxOutputTokens: 16000 } };
        if (tools.length) body.tools = [{ functionDeclarations: tools.map(t => ({ name: t.name, description: t.description, parameters: t.inputSchema })) }];
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', signal: opts.signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(await this.err(p, r));
        const j = await r.json(), cand = j.candidates?.[0];
        if (!cand?.content) throw new Error('Gemini không trả lời (có thể bị bộ lọc an toàn chặn).');
        const parts = cand.content.parts || [];
        text = parts.filter(x => x.text && !x.thought).map(x => x.text).join('');
        calls = parts.filter(x => x.functionCall).map(x => ({ name: x.functionCall.name, args: x.functionCall.args }));
        if (calls.length) {
          msgs.push(cand.content);
          const res = [];
          for (const c of calls) { const x = await this.exec(tools, c.name, c.args); res.push({ functionResponse: { name: c.name, response: { result: x.out } } }); }
          msgs.push({ role: 'user', parts: res });
        }
      }
      if (text) { last = text; say(text); }
      if (!calls.length) return last;
    }
    return last;
  },

  async ask(input, opts = {}) {
    if (this.mode === 'claude') {
      const o = { modelTier: { quick: 'quick', deep: 'complex' }[opts.tier] || 'default' };
      if (!opts.tools) o.cache = false;
      if (opts.onText) o.onText = opts.onText;
      if (opts.tools) o.tools = opts.tools;
      if (opts.signal) o.signal = opts.signal;
      if (opts.images?.length) o.images = opts.images;
      try { return (await this.sample(input, o)).text; }
      catch (e) {
        if (e?.code === 'not_granted') { this.mode = 'offline'; App.refreshAI(); throw new Error('Bạn đã không cho phép trang gọi Claude. Đã chuyển sang chế độ ngoại tuyến.'); }
        if (e?.code === 'rate_limited') throw new Error('Claude đang bị giới hạn lượt gọi, hãy thử lại sau ít phút.');
        throw new Error(e?.message || 'Lỗi gọi Claude');
      }
    }
    if (this.mode === 'api') return this.run(input, opts);
    throw new Error('offline');
  },
  /* AI có xem được ảnh không: qua API thì được, trong Claude thì tuỳ trang đã khai báo */
  async canSee() {
    if (this.mode === 'api') return true;
    if (this.mode !== 'claude') return false;
    try { return !!(await this.sample.limits?.())?.images; } catch { return false; }
  },
  /* Tạo ảnh bằng model ảnh của OpenAI (chỉ khi đang dùng khoá ChatGPT). Trả về Blob PNG */
  canImage() { return this.mode === 'api' && this.provider === 'openai'; },
  async image(prompt, size, signal, opt = {}) {
    const key = this.cfg.keys.openai; let m = this.cfg.models.image;
    if (!m) {
      const ver = i => parseFloat(i.match(/^gpt-image-(\d+(?:\.\d+)?)/)?.[1] || 0), ids = (await this.listModels('openai', key)).filter(i => /^gpt-image/.test(i));
      m = ids.sort((a, b) => ver(b) - ver(a) || /mini|flare/.test(a) - /mini|flare/.test(b) || a.length - b.length)[0]; if (!m) throw new Error('Khoá ChatGPT này chưa dùng được model tạo ảnh');
      this.cfg.models.image = m; this.saveCfg();
    }
    // Nền trong suốt (người, vật tách nền); model nào không nhận thì vẽ lại với nền thường
    const go = clear => fetch('https://api.openai.com/v1/images/generations', { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model: m, prompt, size, n: 1, ...(clear ? { background: 'transparent', output_format: 'png' } : {}) }) });
    let r = await go(!!opt.transparent); if (!r.ok && opt.transparent && r.status === 400) r = await go(false);
    if (!r.ok) { if (r.status === 404) delete this.cfg.models.image; throw new Error(await this.err('openai', r)); }
    const b = (await r.json()).data?.[0]?.b64_json; if (!b) throw new Error('ChatGPT không trả về ảnh');
    return new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: 'image/png' });
  },
  async json(prompt, opts = {}) {
    const t = await this.ask(prompt + '\n\nChỉ trả về JSON hợp lệ, không giải thích, không bọc trong ```.', opts);
    // JSON hỏng (thường do dấu ngoặc kép trong câu trích): nhờ model sửa lại đúng một lần
    try { return parseJSON(t); } catch (e) { return parseJSON(await this.ask('Sửa đoạn sau thành JSON hợp lệ, giữ nguyên nội dung, chỉ trả về JSON:\n' + t.slice(0, 120000), { tier: 'default', signal: opts.signal })); }
  }
};
function parseJSON(t) {
  t = String(t).replace(/```(?:json)?/g, '');
  const a = Math.min(...['{', '['].map(c => t.indexOf(c)).filter(i => i >= 0));
  const b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (!isFinite(a) || b < a) throw new Error('AI không trả về JSON');
  return JSON.parse(t.slice(a, b + 1));
}

/* ---------- Ngữ cảnh gửi cho AI ---------- */
function sourcesBrief(nb, maxChars = 22000) {
  const on = nb.sources.filter(s => s.on);
  const per = Math.max(1500, Math.floor(maxChars / Math.max(1, on.length)));
  return on.map(s => {
    let body = '', used = 0;
    for (const c of s.chunks) { if (used + c.text.length > per) break; body += `\n[${c.id}] ${c.text}`; used += c.text.length; }
    return `### Nguồn ${s.tag}: ${s.name}\nTóm tắt: ${s.summary || ''}${body}`;
  }).join('\n\n');
}
function chunkById(nb, id) {
  for (const s of nb.sources) for (const c of s.chunks) if (c.id === id) return { s, c };
  return null;
}

/* ---------- Markdown an toàn (escape trước, rồi định dạng) ---------- */
function md(src) {
  const lines = esc(src || '').split('\n');
  let html = '', list = null;
  const inline = s => s
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[((?:S\d+-\d+)(?:\s*[,;]\s*S\d+-\d+)*)\]/g, (_, ids) => ids.split(/\s*[,;]\s*/).map(id => `<button class="cite" data-cite="${id}">${id}</button>`).join(''));
  const close = () => { if (list) { html += list === 'table' ? '</tbody></table>' : `</${list}>`; list = null; } };
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  for (const [k, l] of lines.entries()) {
    let m;
    // Bảng Markdown: dòng | a | b | kèm dòng phân cách |---|---|
    if (/^\s*\|.*\|\s*$/.test(l)) {
      if (/^\s*\|[\s:|-]+\|\s*$/.test(l) && l.includes('-')) continue;
      if (list !== 'table') { close(); const head = /^\s*\|[\s:|-]+\|\s*$/.test(lines[k + 1] || '') && (lines[k + 1] || '').includes('-'); html += '<table>' + (head ? `<thead><tr>${cells(l).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead>` : '') + '<tbody>'; list = 'table'; if (head) continue; }
      html += `<tr>${cells(l).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`;
    }
    else if ((m = l.match(/^(#{1,4})\s+(.*)/))) { close(); const h = Math.min(4, m[1].length + 1); html += `<h${h}>${inline(m[2])}</h${h}>`; }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
    else if (!l.trim()) close();
    else { close(); html += `<p>${inline(l)}</p>`; }
  }
  close();
  return html;
}

async function saveFile(filename, data) {
  if (AI.downloads) {
    try { await AI.downloads.save({ filename, data }); toast('Đã lưu ' + filename); return; }
    catch (e) { if (e?.code === 'declined') return; toast('Không lưu được file: ' + (e?.message || e?.code), 'err'); return; }
  }
  if (AI.inClaude) { toast('Trang này chưa được cấp quyền tải file xuống.', 'err'); return; }
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

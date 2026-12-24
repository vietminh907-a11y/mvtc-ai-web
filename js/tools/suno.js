/* MVTC AI – Nhạc Suno cho bài báo cáo.
   Suno chưa có API chính thức và chưa có kết nối trong Claude, nên app làm phần việc nặng nhất:
   AI đọc tài liệu và bộ slide, viết "Style of Music" và lời bài hát theo cú pháp Suno ([Verse], [Chorus]…),
   người dùng bấm "Mở Suno" (lời và phong cách đã chép sẵn), tạo bài, tải file về rồi gắn ngược vào app.
   App phát nhạc khi trình chiếu và nhúng vào file .pptx (tự phát, chạy xuyên suốt các slide). */
const Suno = {
  URL: 'https://suno.com/create',
  KINDS: {
    anthem: { name: 'Bài hát chủ đề (có lời)', hint: 'Bài hát 2–3 phút, lời lấy từ thông điệp chính của bài báo cáo', vocal: true },
    intro:  { name: 'Nhạc hiệu mở đầu (30–60 giây)', hint: 'Đoạn ngắn có một câu hát hoặc khẩu hiệu, dùng khi mở bài', vocal: true },
    bg:     { name: 'Nhạc nền không lời', hint: 'Nhạc nhẹ, chạy dưới giọng người báo cáo suốt bài', vocal: false },
    outro:  { name: 'Nhạc kết thúc', hint: 'Đoạn kết hào hùng hoặc lắng đọng, dùng ở slide kết luận', vocal: false }
  },
  /* Phong cách gợi ý theo thể loại tài liệu (Suno không nhận tên ca sĩ, nhạc sĩ có thật: chỉ mô tả thể loại, nhạc cụ, nhịp) */
  STYLE: {
    military: 'Vietnamese revolutionary march, military brass band, snare drum, male choir, heroic, proud, 112 bpm',
    history: 'Vietnamese traditional orchestral, dan bau, dan tranh, bamboo flute, epic strings, solemn, nostalgic',
    ideology: 'Vietnamese patriotic song, orchestral pop, warm male vocal, choir in chorus, inspiring, 96 bpm',
    philosophy: 'Contemplative cinematic piano, soft strings, ambient pads, thoughtful, slow build',
    culture: 'Vietnamese folk fusion, dan tranh, flute, gentle percussion, warm female vocal, graceful',
    business: 'Corporate uplifting pop, piano, light percussion, synth pads, optimistic, 110 bpm',
    science: 'Modern electronic ambient, clean synth arpeggios, light beat, curious, forward-looking'
  },
  MOODS: ['Hào hùng', 'Trang nghiêm', 'Tự hào', 'Lạc quan', 'Lắng đọng', 'Trẻ trung'],
  VOICES: { male: 'giọng nam', female: 'giọng nữ', choir: 'hợp xướng', duet: 'song ca nam nữ' },

  key(nb) { return 'music:' + nb.id; },

  /* AI viết đề bài cho Suno. Lời hát là sáng tác nhưng mọi sự kiện, tên riêng, mốc thời gian, con số phải có trong tài liệu. */
  async write(nb, d, o) {
    const K = this.KINDS[o.kind] || this.KINDS.anthem, g = d?.genre || Style.detect(nb), base = this.STYLE[g] || this.STYLE.business;
    const deck = d ? d.slides.map((s, i) => `${i + 1}. ${s.title}${s.takeaway ? ' – ' + s.takeaway : ''}`).join('\n') : '';
    if (AI.mode !== 'offline') {
      try {
        const r = await AI.json(`Bạn là nhạc sĩ viết đề bài cho Suno AI để làm nhạc phục vụ một bài báo cáo/thuyết trình bằng tiếng Việt.
Loại nhạc: ${K.name} (${K.hint}). Cảm xúc: ${o.mood}. ${K.vocal ? 'Giọng hát: ' + this.VOICES[o.voice] + '.' : 'KHÔNG có lời hát (instrumental).'}
Phong cách gợi ý theo thể loại tài liệu: ${base}. ${o.extra ? 'Yêu cầu riêng của người dùng: ' + o.extra : ''}
Quy tắc:
- "style": tiếng Anh, tối đa 200 ký tự, chỉ mô tả thể loại, nhạc cụ, nhịp, cảm xúc, giọng; KHÔNG ghi tên ca sĩ, nhạc sĩ, ban nhạc hay bài hát có thật.
- "lyrics": ${K.vocal ? `tiếng Việt, có thẻ cấu trúc Suno trên dòng riêng ([Intro], [Verse 1], [Chorus], [Verse 2], [Bridge], [Outro]); ${o.kind === 'intro' ? '4–8 dòng' : '16–32 dòng'}; câu ngắn, có vần, dễ hát; điệp khúc nêu thông điệp chính.` : 'chỉ các thẻ cấu trúc không lời, vd [Instrumental] [Intro] [Build] [Climax] [Outro].'}
- Tuyệt đối KHÔNG bịa sự kiện, tên người, địa danh, mốc thời gian, con số: chỉ dùng những gì có trong tài liệu bên dưới. Không nêu tên người thật nào ngoài những người tài liệu nhắc đến.
- "title": tên bài tiếng Việt, tối đa 60 ký tự.
- "facts": danh sách các chi tiết cụ thể (tên, mốc, số) đã dùng trong lời và mã đoạn nguồn chứa chúng, vd [{"text":"22/12/1944","source":"S1-3"}].
Trả về JSON: {"title":"","style":"","lyrics":"","facts":[{"text":"","source":""}]}

DÀN Ý BÀI BÁO CÁO:
${deck}

TÀI LIỆU:
${sourcesBrief(nb, 12000)}`, { tier: 'deep' });
        return this.tidy({ ...r, kind: o.kind, genre: g, by: 'ai' }, nb);
      } catch (e) { if (e.message !== 'offline') toast('AI chưa viết được lời, dùng bản dựng từ slide: ' + e.message, 'err'); }
    }
    return this.tidy(this.offline(nb, d, o, K, base), nb);
  },

  /* Không có AI: lời hát ghép nguyên văn từ tiêu đề và câu chốt của bộ slide (không thêm chữ mới ngoài thẻ cấu trúc) */
  offline(nb, d, o, K, base) {
    const sl = d?.slides || [];
    const lines = sl.filter(s => !['intro', 'title', 'qa'].includes(s.layout)).map(s => (s.takeaway || s.title || '').replace(/[.;:]+$/, '')).filter(Boolean);
    const hook = (d?.title || nb.title || '').replace(/[.;:]+$/, '');
    const verse = (a, b) => lines.slice(a, b).join('\n');
    const lyrics = !K.vocal ? '[Instrumental]\n[Intro]\n[Build]\n[Climax]\n[Outro]'
      : o.kind === 'intro' ? `[Intro]\n[Chorus]\n${hook}\n${verse(0, 2)}\n[Outro]`
      : `[Intro]\n[Verse 1]\n${verse(0, 4)}\n[Chorus]\n${hook}\n${verse(4, 6) || hook}\n[Verse 2]\n${verse(6, 10) || verse(0, 2)}\n[Chorus]\n${hook}\n[Outro]`;
    return { title: hook.slice(0, 60), style: `${base}, ${this.moodEn(o.mood)}${K.vocal ? ', ' + { male: 'male vocal', female: 'female vocal', choir: 'choir', duet: 'male and female duet' }[o.voice] : ', instrumental'}`, lyrics, facts: [], kind: o.kind, genre: d?.genre, by: 'offline' };
  },
  moodEn(m) { return { 'Hào hùng': 'heroic', 'Trang nghiêm': 'solemn', 'Tự hào': 'proud', 'Lạc quan': 'optimistic', 'Lắng đọng': 'reflective', 'Trẻ trung': 'youthful energetic' }[m] || 'inspiring'; },

  /* Kiểm tra: phong cách ≤ 200 ký tự; mọi con số, mốc trong lời phải có trong tài liệu */
  tidy(r, nb) {
    const raw = fold(nb.sources.filter(s => s.on).map(s => s.text).join(' '));
    r.title = String(r.title || 'Bài hát báo cáo').slice(0, 80);
    // Bỏ cụm trùng lặp ("optimistic, …, optimistic") rồi giới hạn 200 ký tự cho ô Style of Music của Suno
    const seen = new Set();
    r.style = String(r.style || '').replace(/\s+/g, ' ').split(',').map(x => x.trim()).filter(x => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())).join(', ');
    while (r.style.length > 200 && r.style.includes(',')) r.style = r.style.slice(0, r.style.lastIndexOf(','));
    r.style = r.style.slice(0, 200);
    r.lyrics = VANPHONG.fix(String(r.lyrics || '').replace(/\r/g, '').trim())[0];
    r.title = VANPHONG.fix(r.title)[0];
    const nums = [...new Set((r.lyrics.match(/\d[\d.,/]*\d|\d/g) || []))];
    r.warn = nums.filter(n => !raw.includes(fold(n)));
    r.facts = (r.facts || []).filter(f => f && f.text);
    r.at = Date.now();
    return r;
  },

  async copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } },

  /* ---------- File nhạc gắn với sổ tay (lưu riêng trong IndexedDB, không nằm trong trạng thái JSON) ---------- */
  async attach(nb, file) {
    if (!/^audio\//.test(file.type) && !/\.(mp3|m4a|wav|ogg)$/i.test(file.name)) throw new Error('Hãy chọn file nhạc .mp3, .m4a hoặc .wav');
    if (file.size > 25 * 1024 * 1024) throw new Error('File lớn hơn 25 MB, hãy tải bản MP3 từ Suno');
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
    const type = file.type || { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg' }[ext] || 'audio/mpeg';
    const blob = new Blob([await file.arrayBuffer()], { type });
    const dur = await new Promise(ok => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => ok(a.duration); a.onerror = () => ok(0); a.src = URL.createObjectURL(blob); });
    await Store.set(this.key(nb), blob);
    nb.music = { name: file.name, ext, type, size: file.size, dur: isFinite(dur) ? Math.round(dur * 1000) : 0, vol: nb.music?.vol ?? 0.6, play: nb.music?.play ?? true, ppt: nb.music?.ppt ?? true, at: Date.now() };
    return nb.music;
  },
  async blob(nb) { if (!nb.music) return null; const b = await Store.get(this.key(nb)); return b instanceof Blob ? b : null; },
  async remove(nb) { this.stop(); await Store.set(this.key(nb), null); delete nb.music; },

  /* ---------- Phát khi trình chiếu ---------- */
  el: null,
  async play(nb) {
    this.stop();
    const b = await this.blob(nb); if (!b) return false;
    const a = new Audio(URL.createObjectURL(b)); a.loop = true; a.volume = nb.music.vol ?? 0.6;
    this.el = a;
    try { await a.play(); return true; } catch { return false; }
  },
  toggle(nb) { if (this.el && !this.el.paused) { this.el.pause(); return false; } if (this.el) { this.el.play().catch(() => {}); return true; } this.play(nb); return true; },
  stop() { if (this.el) { this.el.pause(); URL.revokeObjectURL(this.el.src); this.el = null; } },

  /* ---------- Nhúng vào .pptx ---------- */
  async dataUrl(nb) {
    const b = await this.blob(nb); if (!b) return null;
    const s = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
    // pptxgenjs cần dạng "audio/mpeg;base64,…" (không có tiền tố data:)
    return s.replace(/^data:/, '');
  }
};

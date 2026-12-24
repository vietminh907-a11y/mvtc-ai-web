/* MVTC AI – Hình vẽ về Quân đội, Đảng, Nhà nước (SVG tự vẽ, không lấy ảnh của ai, không vẽ người có thật).
   Quân phục, quân hiệu, cấp hiệu, phù hiệu vẽ theo Nghị định 82/2016/NĐ-CP:
   - Quân hiệu: hình tròn, sao vàng năm cánh, hai bông lúa vàng trên nền đỏ tươi, dưới có nửa bánh xe răng, vành ngoài vàng.
   - Mũ kê-pi: Lục quân đỉnh olive sẫm, thành đỏ; Phòng không - Không quân đỉnh xanh đậm, thành xanh hoà bình; Hải quân tím than. Lưỡi trai đen, dây coóc-đông vàng.
   - Phù hiệu ve áo hình bình hành, cấp hiệu: sĩ quan nền vàng, hạ sĩ quan - binh sĩ nền be; viền theo quân chủng.
   - Dây lưng: Lục quân nâu, hai quân chủng kia đen; khoá vàng có ngôi sao trong vòng tròn.
   Động tác chào theo điều lệnh: đầu ngón tay giữa chạm vành lưỡi trai bên phải, năm ngón khép thẳng, bàn tay và cánh tay dưới thẳng một đường, cánh tay trên ngang vai.
   Đứng nghiêm: người thẳng, hai tay áp sát đường chỉ quần, hai gót chân sát nhau. */
const QD = {
  star(x, y, r, fill = '#FFDD00', extra = '') { return Img0.star(x, y, r, fill, extra); },
  BR: {
    lucquan: { coat: '#5C6238', dark: '#474D2B', crown: '#4A5030', band: '#C8141E', tab: '#D2141E', edge: '#D2141E', belt: '#6B3F1F' },
    pkkq:    { coat: '#23406B', dark: '#1A3154', crown: '#1F3A63', band: '#4FA3DC', tab: '#4FA3DC', edge: '#4FA3DC', belt: '#15171C' },
    haiquan: { coat: '#262A4F', dark: '#1B1E3C', crown: '#23264A', band: '#23264A', tab: '#23264A', edge: '#23264A', belt: '#15171C' }
  },
  /* Quân hiệu, tâm (x, y), bán kính r */
  hieu(x, y, r) {
    // Bông lúa: từng hạt xếp hai bên cuống theo cung tròn; bánh xe có răng
    const f = v => v.toFixed(2), ear = k => { let s = `<path d="M${f(x + k * r * .2)} ${f(y + r * .7)}A${f(r * .73)} ${f(r * .73)} 0 0 ${k > 0 ? 0 : 1} ${f(x + k * r * .47)} ${f(y - r * .56)}" fill="none" stroke="#FFDD00" stroke-width="${f(r * .04)}"/>`;
      for (let i = 0; i < 10; i++) for (const o of [-1, 1]) { const t = 1.22 - i * .225, R = r * (.69 + o * .065), a = Math.atan2(Math.sin(t), k * Math.cos(t)), px = x + R * Math.cos(a), py = y + R * Math.sin(a); s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * .052)}" ry="${f(r * .1)}" fill="#FFDD00" transform="rotate(${f(a * 180 / Math.PI + o * k * 24)} ${f(px)} ${f(py)})"/>`; } return s; };
    const gear = Array.from({ length: 7 }, (_, i) => `<rect x="${f(x - r * .045)}" y="${f(y + r * .36)}" width="${f(r * .09)}" height="${f(r * .14)}" fill="#FFDD00" transform="rotate(${-78 + i * 26} ${f(x)} ${f(y + r * .74)})"/>`).join('');
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#E8B923"/><circle cx="${x}" cy="${y}" r="${r * .88}" fill="#D2141E"/>${ear(1)}${ear(-1)}${gear}<path d="M${f(x - r * .29)} ${f(y + r * .74)}a${f(r * .29)} ${f(r * .29)} 0 0 1 ${f(r * .58)} 0z" fill="#FFDD00"/><path d="M${f(x - r * .13)} ${f(y + r * .74)}a${f(r * .13)} ${f(r * .13)} 0 0 1 ${f(r * .26)} 0z" fill="#D2141E"/>${this.star(x, y - r * .1, r * .42)}`;
  },
  /* Một quân nhân, gốc toạ độ ở đỉnh mũ, cao 330, rộng 120 (tâm x = 60).
     o: br quân chủng, off sĩ quan (kê-pi, áo khoác ve chữ V) hoặc chiến sĩ (mũ cứng), salute chào, bust chỉ vẽ nửa người, f hàm chỉnh màu */
  man(o = {}) {
    const B = this.BR[o.br || 'lucquan'], off = !!o.off, skin = '#E2B48C', sk2 = '#CF9C72', hair = '#22201E', coat = off ? B.coat : '#69713F', dark = off ? B.dark : '#525932';
    const rank = off ? '#E9BE2C' : '#D8C79B', L = [];
    // Chân: nghiêm, hai gót sát nhau, mũi giày mở
    if (!o.bust) L.push(`<path d="M38 176h44l-3 128H62.500L60 190l-2.500 114H41z" fill="${dark}"/><path d="M60 182v118" stroke="#000" stroke-opacity=".25" stroke-width="1.500"/><path d="M41 302h17.500v9q-6 7-21 7-7-1-5-6 6-4 8.500-10zM79 302H61.500v9q6 7 21 7 7-1 5-6-6-4-8.500-10z" fill="#17171A"/>`);
    // Tay trái (bên phải người xem) áp sát thân
    const arm = (s, x) => `<path d="M${x} 92Q${x + s * 6} 130 ${x + s * 1} 178" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/><path d="M${x - s * 7} 102Q${x - s * 3} 140 ${x - s * 6.500} 178" fill="none" stroke="${dark}" stroke-width="1.800"/><path d="M${x - s * 5.500} 183h${s * 12}l${-s * 1.500} 14q${-s * 4} 7 ${-s * 8} 1z" fill="${skin}"/>`;
    L.push(arm(1, 95)); if (!o.salute) L.push(arm(-1, 25));
    // Thân áo
    L.push(`<path d="M24 92Q26 80 48 77h24q22 3 24 15l-7 34-2 ${off ? 66 : 50}H33l-2-${off ? 66 : 50}z" fill="${coat}"/>`);
    L.push(`<path d="M52 60h16v18l-8 8-8-8z" fill="${sk2}"/>`);
    if (off) {
      L.push(`<path d="M49 76l11 34 11-34-11 5z" fill="#fff"/><path d="M57.500 82h5l2.500 23-5 8-5-8z" fill="${dark}"/>`);
      L.push(`<path d="M47 75l13 41-18-21-5-17zM73 75l-13 41 18-21 5-17z" fill="${dark}"/><path d="M60 116v76" stroke="#000" stroke-opacity=".3" stroke-width="1.500"/>`);
      L.push(`<g fill="${coat}" stroke="${dark}" stroke-width="1.600"><path d="M36 112h15v17H36zM69 112h15v17H69zM35 158h18v21H35zM67 158h18v21H67z"/><path d="M36 112h15v5l-7.500 3-7.500-3zM69 112h15v5l-7.500 3-7.500-3z"/></g>`);
      for (const y of [124, 138, 152, 166]) L.push(`<circle cx="60" cy="${y}" r="2.300" fill="#E9BE2C"/>`);
    } else {
      L.push(`<path d="M60 82v82" stroke="${dark}" stroke-width="1.800"/><path d="M48 75l12 12-9 7-9-14zM72 75L60 87l9 7 9-14z" fill="${coat}" stroke="${dark}" stroke-width="1.400"/>`);
      L.push(`<g fill="${coat}" stroke="${dark}" stroke-width="1.600"><path d="M35 108h17v19H35zM68 108h17v19H68z"/><path d="M35 108h17v5l-8.500 3.500-8.500-3.500zM68 108h17v5l-8.500 3.500-8.500-3.500z"/></g>`);
      for (const y of [100, 114, 128, 142]) L.push(`<circle cx="60" cy="${y}" r="1.900" fill="${dark}"/>`);
      L.push(`<rect x="32" y="152" width="56" height="10" fill="${B.belt}"/><rect x="52.500" y="150" width="15" height="14" rx="2" fill="#E9BE2C"/><circle cx="60" cy="157" r="5" fill="none" stroke="#A9780F" stroke-width="1"/>${this.star(60, 157.3, 4, '#A9780F')}<path d="M33 162h54l2 18H31z" fill="${coat}"/>`);
    }
    // Phù hiệu ve áo (hình bình hành) và cấp hiệu trên vai
    const tab = off ? ['M43.500 80l6-1.500 2.500 8-6 1.500z', 'M76.500 80l-6-1.500-2.500 8 6 1.500z'] : ['M45.500 81l6 5.500-4 3.500-4.500-6z', 'M74.500 81l-6 5.500 4 3.500 4.500-6z'];
    L.push(tab.map(d => `<path d="${d}" fill="${B.tab}" stroke="${B.tab === B.coat || o.br === 'haiquan' ? '#8B90C0' : 'none'}" stroke-width=".6"/>`).join('') + `<circle cx="${off ? 48 : 47.5}" cy="${off ? 83.500 : 85.5}" r="1.200" fill="#FFDD00"/><circle cx="${off ? 72 : 72.5}" cy="${off ? 83.500 : 85.5}" r="1.200" fill="#FFDD00"/>`);
    if (!o.salute) L.push(`<path d="M24 89l16-10 3 4.500-15 10z" fill="${rank}" stroke="${B.edge}" stroke-width="1.400"/>`);
    L.push(`<path d="M96 89L80 79l-3 4.500 15 10z" fill="${rank}" stroke="${B.edge}" stroke-width="1.400"/>`);
    // Đầu
    L.push(`<path d="M42.500 44q-1-14 17.500-14t17.500 14l-1.500 9H44z" fill="${hair}"/><ellipse cx="42.800" cy="50" rx="2.800" ry="4.600" fill="${sk2}"/><ellipse cx="77.200" cy="50" rx="2.800" ry="4.600" fill="${sk2}"/><path d="M44.500 40h31v12q0 17-15.500 18-15.500-1-15.500-18z" fill="${skin}"/><path d="M60 40h15.500v12q0 17-15.500 18z" fill="${sk2}" opacity=".28"/>`);
    L.push(`<path d="M48.500 46.300q3.500-1.700 7 0M64.500 46.300q3.500-1.700 7 0" fill="none" stroke="${hair}" stroke-width="1.700" stroke-linecap="round"/><circle cx="52.300" cy="50" r="1.600" fill="${hair}"/><circle cx="67.700" cy="50" r="1.600" fill="${hair}"/><path d="M60 50.500l-1.700 6.300h3" fill="none" stroke="#B07E57" stroke-width="1.100" stroke-linecap="round"/><path d="M55.500 62q4.500 1.500 9 0" fill="none" stroke="#9C5F45" stroke-width="1.500" stroke-linecap="round"/>`);
    // Mũ
    if (o.nohat) L.push(`<path d="M43.500 45q-3-22 16.500-22.500T76.500 45q-1.500-7-4-9.500-13 1.500-23-3-4.500 4-6 12.500z" fill="${hair}"/>`);
    else if (off) L.push(`<path d="M30 17Q32 6 60 5t30 12q-3 9-12 11H42q-9-2-12-11z" fill="${B.crown}"/><path d="M30 17q30-9 60 0" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.300"/><path d="M42 26.500q18-4 36 0v9.500q-18-4-36 0z" fill="${B.band}"/><path d="M41.500 35.500q18.500-4.500 37 0 1.500 5.500-2 8-16.500-6.500-33 0-3.500-2.500-2-8z" fill="#141416"/><path d="M42 35q18-4.200 36 0" fill="none" stroke="#FFD21F" stroke-width="2.200"/>` + this.hieu(60, 23, 7.2));
    else L.push(`<path d="M36 34Q35 7 60 6t24 28z" fill="#6E7645"/><path d="M60 6q25 1 24 28H66Q70 14 60 6z" fill="#000" opacity=".12"/><path d="M36.500 29q23.500-5 47 0v5h-47z" fill="#555C33"/><ellipse cx="60" cy="35.500" rx="33" ry="6.800" fill="#6E7645"/><path d="M27 35.500a33 6.800 0 0 0 66 0q-33 9-66 0z" fill="#4B5230"/><circle cx="60" cy="5.600" r="1.800" fill="#555C33"/>` + this.hieu(60, 22, 6.6));
    // Tay phải chào: cánh tay trên ngang vai, cánh tay dưới và bàn tay thẳng một đường, đầu ngón tay chạm vành mũ
    if (o.salute) { const tx = off ? 42.5 : 31, ty = off ? 41 : 38.5;
      L.push(`<path d="M32 92L-12 91" stroke="${coat}" stroke-width="18" stroke-linecap="round"/><path d="M26 97.500H-8" stroke="${dark}" stroke-width="1.800"/><path d="M-12 91L${tx - 23} ${ty + 22}" stroke="${coat}" stroke-width="15" stroke-linecap="round"/><path d="M-19 90q2 9 10 9" fill="none" stroke="${dark}" stroke-width="1.600"/><path d="M${tx - 29} ${ty + 19}L${tx - 19} ${ty + 28.500} ${tx - 6} ${ty + 11} ${tx + 1.500} ${ty + 1} ${tx - 1} ${ty - 1.500} ${tx - 12} ${ty + 5}z" fill="${skin}"/><path d="M${tx - 15} ${ty + 20}L${tx} ${ty}" stroke="${sk2}" stroke-width="1"/><path d="M24 89l16-10 3 4.500-15 10z" fill="${rank}" stroke="${B.edge}" stroke-width="1.400"/>`); }
    return L.join('');
  },
  at(x, y, z, inner) { return `<g transform="translate(${x} ${y}) scale(${z})">${inner}</g>`; },
  /* Búa liềm trong ô 200×200 */
  bualiem(fill = '#FFDD00') { return `<g fill="${fill}"><path d="M104 22A74 74 0 1 1 46 152l13-13A57 57 0 1 0 104 22z"/><path d="M55 136l13 13-30 31q-7 5-12-1t-1-12z"/><path d="M74 60l13-13 96 98q4 9-3 14-6 4-13-1z"/><path d="M34 70l42-43 26 12-9 9-12-1-29 30z"/></g>`; },
  /* Cờ bay: kind 'dang' búa liềm, 'nuoc' sao vàng; khung 120×80 */
  flag(kind) {
    const id = 'M0 8Q30-6 60 6t60 2v68q-30 12-60 0T0 76z';
    return `<path d="${id}" fill="#DA1F26"/><path d="M60 6q30 12 60 2v68q-30 12-60 0z" fill="#000" opacity=".1"/>${kind === 'dang' ? `<g transform="translate(37 18) scale(.23)">${this.bualiem('#FFE100')}</g>` : this.star(60, 42, 22, '#FFE100')}`;
  },
  pole(x, y, h, kind, z = 1) { return `<rect x="${x - 2.500}" y="${y}" width="5" height="${h}" fill="#C9A227"/><circle cx="${x}" cy="${y}" r="5" fill="#E9BE2C"/>` + this.at(x + 2, y + 6, z, this.flag(kind)); },
  /* Hoa sen, tâm đế (0,0), rộng ~120 */
  sen(a = '#F2A7B8', b = '#E27C95', g = '#F7D774') {
    const petal = (r, s, f) => `<path d="M0 0Q${-20 * s} ${-34 * s} 0 ${-70 * s}Q${20 * s} ${-34 * s} 0 0z" fill="${f}" transform="rotate(${r})"/>`;
    return [-74, 74].map(r => petal(r, .92, b)).join('') + [-48, 48].map(r => petal(r, 1.05, a)).join('') + [-24, 24].map(r => petal(r, 1.12, b)).join('') + petal(0, 1.18, a) + `<path d="M-15-4Q0-20 15-4 8 8 0 8T-15-4z" fill="${g}"/>`;
  },
  la(f = '#2F7A4A', f2 = '#246038') { return `<ellipse rx="62" ry="20" fill="${f}"/><path d="M0 0L-58 5M0 0L-34-15M0 0l34-15M0 0l58 5M0 0l-18 18M0 0l20 18" stroke="${f2}" stroke-width="2.500" fill="none"/>`; },
  bodyGround(c) { return `<ellipse cx="200" cy="372" rx="170" ry="14" fill="${c.d}" opacity=".18"/>`; }
};
/* Ngôi sao năm cánh dùng chung, có trước khi hinhanh.js nạp */
const Img0 = { star(cx, cy, r, fill, extra = '') { const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .382 : r; return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`; }).join(' '); return `<polygon points="${p}" fill="${fill}" ${extra}/>`; } };

/* civic: chỉ tự chọn cho bài quân đội, Đảng, Nhà nước. plain: giữ nguyên màu thật (không đổi theo giao diện), đặt trên đĩa nền sáng */
Object.assign(Art.SCENES, {
  chiensi: { civic: true, plain: true, name: 'Chiến sĩ đứng nghiêm', words: 'chien_si ha_si_quan binh_si quan_nhan bo_doi ren_luyen phan_dau trach_nhiem bo_doi_cu_ho ky_luat chien_si_moi', d: c => QD.bodyGround(c) + QD.at(126, 20, 1.08, QD.man()) },
  chao: { civic: true, plain: true, name: 'Sĩ quan chào theo điều lệnh', words: 'si_quan can_bo chi_huy dieu_lenh tac_phong le_tiet chinh_quy loi_the danh_du tham_muu lanh_dao', d: c => QD.bodyGround(c) + QD.at(146, 20, 1.08, QD.man({ off: 1, salute: 1 })) },
  chaoco: { civic: true, plain: true, name: 'Dưới cờ Tổ quốc', words: 'chao_co to_quoc quoc_khanh doc_lap bao_ve_to_quoc chu_quyen thieng_lieng trung_thanh tuyen_the ky_niem truyen_thong', d: c => QD.bodyGround(c) + QD.pole(212, 18, 352, 'nuoc', 1.42) + `<path d="M172 372h80l-8-14h-64z" fill="#B9A36B"/>` + QD.at(64, 112, .78, QD.man({ off: 1, salute: 1 })) },
  doingu: { civic: true, plain: true, name: 'Ba quân chủng', words: 'quan_doi luc_luong_vu_trang quan_chung binh_chung doi_ngu hiep_dong suc_manh_tong_hop toan_quan xay_dung_quan_doi tinh_nhue hien_dai', d: c => QD.bodyGround(c) + QD.at(22, 66, .92, QD.man({ off: 1, br: 'pkkq' })) + QD.at(268, 66, .92, QD.man({ off: 1, br: 'haiquan' })) + QD.at(138, 34, 1.04, QD.man({ off: 1 })) },
  giangbai: { civic: true, plain: true, name: 'Lên lớp chính trị', words: 'bai_giang len_lop giao_duc_chinh_tri hoc_tap quan_triet bao_cao_vien y_dinh_bai_giang doi_tuong phuong_phap thao_luan nghien_cuu hoc_vien tuyen_truyen', d: c => `<rect x="30" y="52" width="226" height="158" rx="6" fill="#8A6A2C"/><rect x="38" y="60" width="210" height="142" fill="#FFFDF6"/>${QD.star(143, 92, 17, '#D2141E')}<g fill="#B98F2B"><rect x="80" y="122" width="126" height="9" rx="4"/><rect x="62" y="146" width="162" height="7" rx="3" opacity=".6"/><rect x="62" y="163" width="162" height="7" rx="3" opacity=".6"/><rect x="62" y="180" width="110" height="7" rx="3" opacity=".6"/></g>` + QD.at(262, 58, .86, QD.man({ off: 1, bust: 1, nohat: 1 })) + `<path d="M258 222h112l-10 118h-92z" fill="#9C1B21"/><path d="M252 212h124v14H252z" fill="#7A1217"/>${QD.star(314, 276, 20, '#FFDD00')}` + [40, 104, 168].map(x => `<path d="M${x - 24} 372v-30q0-22 24-24 24 2 24 24v30z" fill="#69713F"/><rect x="${x - 6}" y="308" width="12" height="14" fill="#CF9C72"/><ellipse cx="${x}" cy="292" rx="15" ry="17" fill="#22201E"/><path d="M${x - 12} 306q12 8 24 0l-2 8q-10 5-20 0z" fill="#CF9C72"/>`).join('') },
  hoinghi: { civic: true, plain: true, name: 'Hội trường, hội nghị', words: 'dai_hoi hoi_nghi dang_bo chi_bo cap_uy nghi_quyet ban_chap_hanh nhiem_ky bieu_quyet to_chuc_dang dang_vien sinh_hoat quoc_hoi dang_cong_san', d: c => `<path d="M20 60h360v232H20z" fill="#A5151C"/><path d="M20 60h360v232H20z" fill="none" stroke="#E9BE2C" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${35 + i * 30} 64v224" stroke="#7F0F15" stroke-width="5" opacity=".5"/>`).join('')}` + QD.at(76, 88, 1, QD.flag('dang')) + QD.at(204, 88, 1, QD.flag('nuoc')) + `<rect x="20" y="288" width="360" height="22" fill="#5B2E12"/><path d="M152 226h96l-9 76h-78z" fill="#6E3A18"/><path d="M145 216h110v13H145z" fill="#8B4C21"/>${QD.star(200, 262, 15, '#FFDD00')}<g transform="translate(200 220) scale(.36)">${QD.sen()}</g>` + [56, 116, 284, 344].map(x => `<g transform="translate(${x} 300)"><ellipse cy="-10" rx="22" ry="13" fill="#2F7A4A"/><circle cx="-9" cy="-18" r="7" fill="#F2C230"/><circle cx="8" cy="-19" r="7" fill="#E34B4B"/><circle cy="-27" r="7" fill="#F2C230"/></g>`).join('') + Array.from({ length: 8 }, (_, i) => `<path d="M${22 + i * 47} 380v-22q1-16 18-18 17 2 18 18v22z" fill="${i % 3 === 1 ? '#5C6238' : '#2B3350'}"/><circle cx="${40 + i * 47}" cy="332" r="12" fill="#22201E"/>`).join('') },
  hoasen: { civic: true, plain: true, name: 'Hoa sen', words: 'dao_duc phong_cach ho_chi_minh trong_sach thanh_cao loi_song nhan_cach van_hoa guong_mau hoc_tap_va_lam_theo bac_ho', d: c => `<path d="M200 380Q190 300 200 214M104 380q4-50-14-92M300 380q-4-60 16-108" fill="none" stroke="#2F7A4A" stroke-width="8" stroke-linecap="round"/><g transform="translate(106 336) scale(1.35)">${QD.la()}</g><g transform="translate(306 352) scale(1.25)">${QD.la('#3A8A56')}</g><g transform="translate(200 236) scale(2.35)">${QD.sen()}</g><g transform="translate(88 288) scale(.95) rotate(-14)">${QD.sen()}</g><g transform="translate(318 270) scale(.8) rotate(16)">${QD.sen('#F6BCC8', '#E88CA2')}</g>` },
  cotco: { civic: true, plain: true, name: 'Cột cờ Hà Nội', words: 'ha_noi thu_do kinh_thanh dung_nuoc giu_nuoc ngan_nam lich_su_dan_toc tu_hao giai_phong chien_thang khang_chien', d: c => { const br = (x, y, w, h, f) => `<path d="M${x} ${y}h${w}l8 ${h}H${x - 8}z" fill="${f}"/>`; return QD.bodyGround(c) + QD.pole(200, 10, 104, 'nuoc', 1) + br(188, 98, 24, 16, '#8E5A3A') + `<path d="M184 114h32l12 136h-56z" fill="#B4714A"/><path d="M200 114h16l12 136h-28z" fill="#000" opacity=".13"/>${[140, 170, 200, 230].map(y => `<path d="M${182 - (y - 114) * .088} ${y}h${36 + (y - 114) * .176}" stroke="#8E5A3A" stroke-width="3"/><rect x="197" y="${y - 20}" width="6" height="9" rx="3" fill="#5C3520"/>`).join('')}` + br(148, 250, 104, 34, '#C07E55') + br(112, 284, 176, 38, '#AF6C46') + br(74, 322, 252, 48, '#9D5E3C') + `<path d="M186 370v-28a14 14 0 0 1 28 0v28z" fill="#4A2A18"/><path d="M148 250h104M104 284h192M66 322h268" stroke="#E6C2A0" stroke-width="5"/>`; } },
  langbac: { civic: true, plain: true, name: 'Lăng Chủ tịch Hồ Chí Minh', words: 'chu_tich_ho_chi_minh lang_bac ba_dinh di_chuc tu_tuong_ho_chi_minh bac_ho loi_bac_day kinh_yeu tuyen_ngon_doc_lap', d: c => QD.bodyGround(c) + `<path d="M28 350h344v20H28z" fill="#B9B2A6"/><path d="M52 330h296v20H52z" fill="#CFC8BB"/><path d="M76 310h248v20H76z" fill="#DDD6C8"/><rect x="96" y="176" width="208" height="134" fill="#6E2A26"/>${[96, 136, 176, 206, 246, 286].map(x => `<rect x="${x}" y="170" width="18" height="140" fill="#A9A296"/><rect x="${x}" y="170" width="6" height="140" fill="#fff" opacity=".25"/>`).join('')}<rect x="186" y="240" width="28" height="70" fill="#2A1B18"/><path d="M78 154h244v18H78z" fill="#8F887C"/><path d="M92 136h216v18H92z" fill="#A39C8F"/><path d="M112 116h176v20H112z" fill="#8F887C"/><path d="M136 98h128v18H136z" fill="#A39C8F"/>` + QD.pole(200, 30, 68, 'nuoc', .5) + [40, 360].map(x => `<g transform="translate(${x} 350)"><path d="M0 0v-96" stroke="#7B5A33" stroke-width="7"/><g fill="#3C7A46"><ellipse cy="-112" rx="26" ry="30"/><ellipse cx="-14" cy="-92" rx="17" ry="18"/><ellipse cx="14" cy="-92" rx="17" ry="18"/></g></g>`).join('') }
});

/* Nền trang cho giao diện Nghị quyết (đỏ, kem, vàng) và Nhà nước (xanh than, kem, vàng): dùng chung cho màn hình và PowerPoint */
const Nen = {
  drum(x, y, r, col, op) {
    const ring = (k, w = 2) => `<circle cx="${x}" cy="${y}" r="${r * k}" stroke-width="${w}"/>`, rays = (a, b, n, w) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n; return `M${(x + r * a * Math.cos(t)).toFixed(1)} ${(y + r * a * Math.sin(t)).toFixed(1)}L${(x + r * b * Math.cos(t)).toFixed(1)} ${(y + r * b * Math.sin(t)).toFixed(1)}`; }).join('');
    const sun = Array.from({ length: 28 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 14, q = r * (i % 2 ? .07 : .22); return `${(x + q * Math.cos(t)).toFixed(1)},${(y + q * Math.sin(t)).toFixed(1)}`; }).join(' ');
    // Vành chim Lạc bay ngược chiều kim đồng hồ
    const birds = Array.from({ length: 14 }, (_, i) => `<path d="M-30 4Q-12-4 0-2L14-13 12-1 34 5 12 4 4 12 0 4z" transform="rotate(${(i * 360 / 14).toFixed(1)} ${x} ${y}) translate(${x} ${(y - r * .7).toFixed(1)}) scale(${(-r / 420).toFixed(2)} ${(r / 420).toFixed(2)})" fill="${col}" stroke="none"/>`).join('');
    return `<g fill="none" stroke="${col}" opacity="${op}">${ring(.99, 3)}${ring(.93)}${ring(.84)}${ring(.8)}${ring(.58)}${ring(.54)}${ring(.4)}${ring(.36)}${ring(.27)}<path d="${rays(.93, .99, 120, 1)}${rays(.8, .84, 90, 1)}${rays(.36, .4, 60, 1)}" stroke-width="1.500"/><path d="${rays(.84, .93, 48, 1)}" stroke-width="3"/>${birds}<polygon points="${sun}" fill="${col}" stroke="none"/></g>`;
  },
  may(x, y, z, a, b) { return `<g transform="translate(${x} ${y}) scale(${z})"><path d="M0 120V74q0-34 34-34 8-34 46-34 34 0 44 30 12-10 28-6 24 6 24 32 26-4 36 18 6 18-4 40z" fill="${a}"/><path d="M18 112V82q0-22 22-22M62 60q2-32 34-30 24 2 26 26M120 70q12-18 32-10 16 8 10 26" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/></g>`; },
  khung(col) { return `<g fill="none" stroke="${col}"><path d="M96 40H1504q0 46 46 46V814q-46 0-46 46H96q0-46-46-46V86q46 0 46-46z" stroke-width="5"/><path d="M112 56H1488q4 40 46 46V798q-42 6-46 46H112q-4-40-46-46V102q42-6 46-46z" stroke-width="1.500" opacity=".7"/></g>`; },
  co(x, y, z) { return `<g transform="translate(${x} ${y}) scale(${z})">${QD.at(-126, 0, 1, QD.flag('dang'))}${QD.at(6, 0, 1, QD.flag('nuoc'))}</g>`; },
  /* kind: cover (bìa, kết luận), section (mở phần), body (nội dung) */
  svg(T, kind) {
    if (T.motif === 'lua') return Phim.svg(T, kind);
    if (T.motif === 'giay') return Phim.giay(T, kind);
    const M = Art.mix.bind(Art), H = h => '#' + h, dang = T.motif === 'dang', gold = '#F3C13A', open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">`;
    if (kind === 'cover') {
      const a = M(T.titleBg, 'FFFFFF', .1), b = M(T.titleBg, '000000', .32);
      const low = dang ? this.may(-20, 770, 1.5, M(T.titleBg, '000000', .18), gold) + `<g transform="translate(1620 770) scale(-1.5 1.5)">${this.may(0, 0, 1, M(T.titleBg, '000000', .18), gold)}</g><g transform="translate(150 872) scale(1.7)">${QD.sen()}</g><g transform="translate(292 892) scale(1.05) rotate(10)">${QD.sen('#F6BCC8', '#E88CA2')}</g><g transform="translate(1450 872) scale(1.7)">${QD.sen()}</g><g transform="translate(1308 892) scale(1.05) rotate(-10)">${QD.sen('#F6BCC8', '#E88CA2')}</g>` : '';
      return open + `<defs><radialGradient id="g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${H(T.titleBg)}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${this.drum(800, 450, 400, gold, .13)}${this.khung(gold)}${low}${dang ? this.co(800, 104, 1.05) : `<g transform="translate(800 168)"><circle r="62" fill="#C8141E"/><circle r="55" fill="none" stroke="${gold}" stroke-width="3"/>${QD.star(0, 2, 42, '#FFDD00')}</g>`}</svg>`;
    }
    if (kind === 'section') return dang
      ? open + `<rect width="1600" height="900" fill="${H(T.bg)}"/>${this.drum(1180, 420, 470, '#' + T.a2, .16)}${this.may(1290, 780, 1.2, M(T.bg, T.a2, .3), '#' + T.a2)}</svg>`
      : open + `<rect width="1600" height="900" fill="${H(T.titleBg)}"/>${this.drum(1230, 450, 480, gold, .14)}</svg>`;
    if (kind === 'quote') return open + `<rect width="1600" height="900" fill="${H(T.titleBg)}"/>${this.drum(800, 450, 430, gold, .14)}</svg>`;
    return open + `<rect width="1600" height="900" fill="${H(T.bg)}"/>${this.drum(1430, 800, 330, '#' + T.a2, dang ? .15 : .1)}</svg>`;
  },
  memo: {},
  url(T, kind) { const k = [T.motif, kind, T.bg, T.a2, T.titleBg].join(); return this.memo[k] ||= 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.svg(T, kind)); },
  kind(s) { return ['intro', 'title', 'closing'].includes(s.layout) ? 'cover' : ['section', 'quote'].includes(s.layout) ? s.layout : 'body'; },
  has(T) { return ['dang', 'nhanuoc', 'lua', 'giay'].includes(T.motif); },
  async png(T, kind) {
    const im = new Image(); im.src = this.url(T, kind); await im.decode();
    const c = document.createElement('canvas'); c.width = 1600; c.height = 900; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL(kind === 'cover' || ['lua', 'giay'].includes(T.motif) ? 'image/jpeg' : 'image/png', .92).replace(/^data:/, '');
  },
  async flags() {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 92" width="792" height="276">${this.co(132, 4, 1)}</svg>`); await im.decode();
    const c = document.createElement('canvas'); c.width = 792; c.height = 276; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png').replace(/^data:/, '');
  }
};

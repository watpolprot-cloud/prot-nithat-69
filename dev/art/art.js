/* ภาพประกอบของแต่ละรายการแข่งขัน วาดด้วย SVG ทั้งหมด (viewBox 240x240)
   สร้างเป็นไฟล์ WebP ด้วย node dev/art/render.js */
const C = { purple: '#4a2378', deep: '#2a1245', violet: '#7b3fc4', lilac: '#c9a9ec', orange: '#f07a13', dorange: '#c9560a', gold: '#ffc02e', dgold: '#e59400', cream: '#fff6e3', red: '#e03a2f', dred: '#b3241c', pink: '#ef4d86', dpink: '#c42a63', green: '#25a06a', dgreen: '#147a4d', teal: '#13a89a', dteal: '#0b7d73', white: '#ffffff', ink: '#2a1245' };
const rot = (n, f, x = 120, y = 120) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i} ${x} ${y})">${f(i)}</g>`).join('');

const pixel = (x, y, u, rows, col) => rows.map((r, j) => [...r].map((c, i) => c === '.' ? '' : `<rect x="${x + i * u}" y="${y + j * u}" width="${u + .4}" height="${u + .4}" fill="${col[c]}"/>`).join('')).join('');

const art = {
  // 1 ตอบปัญหาภาษาไทย : หนังสือเปิด ตัวอักษร ก และดินสอ
  thai: `
    <path d="M18 74c36-16 72-14 102 6v116c-32-18-68-20-102-6z" fill="#9c1a60"/>
    <path d="M222 74c-36-16-72-14-102 6v116c32-18 68-20 102-6z" fill="#7d124b"/>
    <path d="M28 60c33-14 64-11 92 8v114c-29-17-60-19-92-7z" fill="#fff"/>
    <path d="M212 60c-33-14-64-11-92 8v114c29-17 60-19 92-7z" fill="#f7e6f0"/>
    <path d="M120 68v114c-6-4-13-7-20-9V58c7 2 14 6 20 10z" fill="#ecd3e3"/>
    <text x="65" y="146" font-family="Kanit" font-weight="700" font-size="84" fill="#c2257a" text-anchor="middle" transform="rotate(4 65 120)">ก</text>
    <g stroke="#d3a9c3" stroke-width="7" stroke-linecap="round" fill="none"><path d="M138 90c14-5 26-7 38-6"/><path d="M138 112c10-4 18-5 26-5"/><path d="M138 134c7-3 12-4 17-4"/></g>
    <g transform="translate(196 34) rotate(24)">
      <path d="M0 26h28v88H0z" fill="${C.gold}"/><path d="M0 26h9v88H0z" fill="#ffd766"/><path d="M19 26h9v88h-9z" fill="${C.dgold}"/>
      <path d="M0 114h28l-14 32z" fill="#ffe3b8"/><path d="M9 133h10l-5 13z" fill="${C.ink}"/>
      <path d="M0 14h28v14H0z" fill="#d9d3e3"/><path d="M0 8a8 8 0 018-8h12a8 8 0 018 8v8H0z" fill="${C.pink}"/>
    </g>`,

  // 2 คณิตคิดเร็ว : เลขโดดสี่ตัวและนาฬิกาจับเวลา
  math: `
    <g font-family="Kanit" font-weight="700" font-size="66" text-anchor="middle">
      <g transform="rotate(-9 70 74)"><rect x="24" y="30" width="86" height="86" rx="18" fill="${C.dorange}"/><rect x="24" y="24" width="86" height="86" rx="18" fill="${C.orange}"/><text x="67" y="91" fill="#fff">4</text></g>
      <g transform="rotate(7 164 72)"><rect x="122" y="32" width="86" height="86" rx="18" fill="${C.dgold}"/><rect x="122" y="26" width="86" height="86" rx="18" fill="${C.gold}"/><text x="165" y="93" fill="${C.ink}">9</text></g>
      <g transform="rotate(6 70 168)"><rect x="26" y="124" width="86" height="86" rx="18" fill="${C.deep}"/><rect x="26" y="118" width="86" height="86" rx="18" fill="${C.violet}"/><text x="69" y="185" fill="#fff">5</text></g>
    </g>
    <g transform="translate(166 164)">
      <rect x="-9" y="-66" width="18" height="16" rx="4" fill="#8b7f9b"/><rect x="-16" y="-74" width="32" height="13" rx="6" fill="${C.red}"/>
      <rect x="32" y="-46" width="16" height="13" rx="5" fill="${C.red}" transform="rotate(42 40 -40)"/>
      <circle r="54" fill="${C.deep}"/><circle r="54" fill="none"/><circle r="44" fill="#fff"/>
      <path d="M0 0V-44A44 44 0 0138 22z" fill="#ffe0b5"/>
      <g stroke="${C.ink}" stroke-width="5" stroke-linecap="round"><path d="M0-38v7M38 0h-7M0 38v-7M-38 0h7"/></g>
      <path d="M0 0L21 12" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/><path d="M0 0V-26" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><circle r="7" fill="${C.ink}"/>
    </g>`,

  // 3 Science Quiz : ขวดทดลองและวงโคจรอะตอม
  science: `
    <g fill="none" stroke="${C.gold}" stroke-width="9"><ellipse cx="120" cy="118" rx="104" ry="36" transform="rotate(-28 120 118)"/><ellipse cx="120" cy="118" rx="104" ry="36" transform="rotate(28 120 118)"/></g>
    <circle cx="211" cy="69" r="13" fill="${C.orange}"/><circle cx="29" cy="69" r="13" fill="${C.pink}"/>
    <path d="M98 34h44v52l46 92c8 16-3 34-20 34H72c-17 0-28-18-20-34l46-92z" fill="#e9fbf6"/>
    <path d="M142 34v52l46 92c8 16-3 34-20 34h-26c16-2 22-16 15-32l-41-90V34z" fill="#c6ebe1"/>
    <path d="M81 124h78l27 55c7 15-3 31-19 31H73c-16 0-26-16-19-31z" fill="${C.teal}"/>
    <path d="M81 124c14 9 26 9 39 0s26-9 39 0l27 55c7 15-3 31-19 31h-22c13-5 16-17 10-30z" fill="${C.dteal}" opacity=".55"/>
    <rect x="86" y="24" width="68" height="18" rx="9" fill="${C.deep}"/>
    <circle cx="98" cy="170" r="12" fill="#fff" opacity=".85"/><circle cx="130" cy="150" r="8" fill="#fff" opacity=".8"/><circle cx="138" cy="184" r="10" fill="${C.gold}"/><circle cx="112" cy="106" r="7" fill="${C.teal}"/><circle cx="128" cy="84" r="5" fill="${C.teal}"/>
    <path d="M106 48v40l-34 70" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>`,

  // 4 จรวดขวดน้ำ
  rocket: `
    <g transform="rotate(38 120 120)">
      <path d="M100 190c-12 14-20 28-14 50 8-7 14-11 19-22 2 13 7 22 15 29 8-7 13-16 15-29 5 11 11 15 19 22 6-22-2-36-14-50z" fill="#8fdcf0"/>
      <path d="M109 190c-4 11-7 20-3 35 4-4 7-7 9-13 1 7 3 11 5 15 2-4 4-8 5-15 2 6 5 9 9 13 4-15 1-24-3-35z" fill="#fff"/>
      <path d="M86 112l-44 48c-5 6-6 14-5 24l4 16 47-32z" fill="${C.violet}"/><path d="M154 112l44 48c5 6 6 14 5 24l-4 16-47-32z" fill="${C.purple}"/>
      <path d="M80 70h80v80c0 14-13 21-24 27v9h-32v-9c-11-6-24-13-24-27z" fill="#d6f3fb"/>
      <path d="M80 124h80v26c0 14-13 21-24 27v9h-32v-9c-11-6-24-13-24-27z" fill="#57c4e5"/>
      <path d="M136 70h24v80c0 14-13 21-24 27z" fill="#2fa3c9" opacity=".42"/>
      <rect x="80" y="82" width="80" height="38" fill="${C.red}"/><rect x="80" y="82" width="80" height="7" fill="#fff"/><rect x="80" y="113" width="80" height="7" fill="#fff"/><rect x="136" y="89" width="24" height="24" fill="${C.dred}"/>
      <path d="M80 72C80 38 101 12 120 0c19 12 40 38 40 72z" fill="${C.orange}"/><path d="M120 0c19 12 40 38 40 72h-23c0-31-6-55-17-72z" fill="${C.dorange}"/>
      <path d="M93 134v18" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/><rect x="99" y="182" width="42" height="12" rx="5" fill="${C.gold}"/>
      <circle cx="112" cy="142" r="5" fill="#fff" opacity=".8"/><circle cx="126" cy="156" r="6" fill="#fff" opacity=".7"/><circle cx="118" cy="170" r="4" fill="#fff" opacity=".7"/>
    </g>`,

  // 5 Roblox Fishing Tournament : คันเบ็ดและปลาบล็อก
  roblox: `
    <path d="M14 222L128 22" stroke="#8a5523" stroke-width="13" stroke-linecap="round"/><path d="M14 222l26-46" stroke="${C.deep}" stroke-width="20" stroke-linecap="round"/>
    <circle cx="50" cy="180" r="17" fill="${C.gold}"/><circle cx="50" cy="180" r="7" fill="${C.deep}"/>
    <path d="M128 22c24 0 32 22 30 54" fill="none" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>
    ${pixel(74, 92, 11.2, ['.....YYYY.....', '...OOOOOOO..YY', '..OOOOOOOOOYYG', '.OWWOOYOOOOYG.', '.OKWOOOOYOOYG.', 'DDOOOYOOOOOYG.', '.DOOOOOYOOOYYG', '..DDDDDDDDD.YG', '....GGG.......'], { O: C.orange, D: C.dorange, Y: C.gold, G: C.dgold, W: '#fff', K: C.ink })}
    <path d="M158 74v12c0 11-15 11-15 0" fill="none" stroke="${C.deep}" stroke-width="6" stroke-linecap="round"/>
    <g fill="#8fdcf0"><rect x="200" y="52" width="15" height="15" rx="3"/><rect x="182" y="26" width="11" height="11" rx="2"/><rect x="216" y="30" width="9" height="9" rx="2"/></g>`,

  // 6 สังคมศึกษา : พระปรางค์และหมุดแผนที่
  social: `
    <path d="M24 196h192v18H24z" fill="${C.dgold}"/><path d="M38 178h164v20H38z" fill="${C.gold}"/><path d="M54 160h132v20H54z" fill="#ffd766"/>
    <path d="M120 10c5 16 7 24 7 36 12 12 21 32 25 62l10 52H78l10-52c4-30 13-50 25-62 0-12 2-20 7-36z" fill="${C.gold}"/>
    <path d="M120 10c5 16 7 24 7 36 12 12 21 32 25 62l10 52h-30c6-52 0-104-12-150z" fill="${C.dgold}"/>
    <g fill="#fff3cf"><path d="M96 88h48v8H96zM90 112h60v8H90zM86 136h68v8H86z"/></g>
    <path d="M108 160v-20c0-16 24-16 24 0v20z" fill="${C.purple}"/>
    <path d="M36 160l8-34 8-20 8 20 8 34zM172 160l8-34 8-20 8 20 8 34z" fill="${C.orange}"/><path d="M52 106l8 20 8 34H54zM188 106l8 20 8 34h-14z" fill="${C.dorange}"/>
    <g transform="translate(178 24)"><path d="M26 0c17 0 30 13 30 29 0 21-30 47-30 47S-4 50-4 29C-4 13 9 0 26 0z" fill="${C.red}"/><path d="M26 0c17 0 30 13 30 29 0 21-30 47-30 47 14-30 14-52 0-76z" fill="${C.dred}"/><circle cx="26" cy="29" r="12" fill="#fff"/></g>`,

  // 7 ขับร้องเพลงสากล : ไมโครโฟนและตัวโน้ต
  singing: `
    <g transform="rotate(34 120 120)">
      <path d="M96 104h48l-9 112c-1 12-29 12-30 0z" fill="${C.purple}"/><path d="M124 104h20l-9 112c-1 6-8 9-15 9z" fill="${C.deep}"/>
      <rect x="86" y="92" width="68" height="20" rx="10" fill="${C.gold}"/><rect x="118" y="92" width="36" height="20" rx="10" fill="${C.dgold}"/>
      <rect x="112" y="136" width="16" height="26" rx="8" fill="${C.orange}"/>
      <circle cx="120" cy="56" r="44" fill="#e9e3f2"/><path d="M120 12a44 44 0 010 88c24-22 24-66 0-88z" fill="#b9adcb"/>
      <g stroke="#9384ac" stroke-width="4.5" fill="none"><path d="M78 42h84M76 58h88M80 74h80M100 17v78M120 12v88M140 17v78"/></g>
      <path d="M92 34c6-8 12-11 20-13" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
    </g>
    <g fill="${C.pink}"><path d="M42 42l46-12v14L54 53v43a15 13 0 11-12-12z"/><path d="M88 30v56a15 13 0 11-12-12V34z"/></g>
    <g fill="${C.orange}"><path d="M200 128v46a14 12 0 11-11-11v-46l24 8v14z"/></g>`,

  // 8 ตัดกระดาษจีน : ลายกระดาษแดงและกรรไกร
  papercut: `
    <g>${rot(8, () => `<path d="M120 120C92 92 90 48 120 16c30 32 28 76 0 104z" fill="${C.red}"/>`)}
    ${rot(8, () => `<path d="M120 92c-12-14-12-34 0-50 12 16 12 36 0 50z" fill="#fff4ec"/><path d="M120 80c-5-8-5-18 0-26 5 8 5 18 0 26z" fill="${C.red}"/>`)}
    ${rot(8, () => `<circle cx="147" cy="55" r="6" fill="#fff4ec"/>`)}
    <circle cx="120" cy="120" r="24" fill="#fff4ec"/>${rot(8, () => `<path d="M120 120c-6-6-6-14 0-20 6 6 6 14 0 20z" fill="${C.red}"/>`)}</g>
    <g transform="translate(164 158) rotate(-42)">
      <path d="M-6 6L-60-22c-6-3-4-10 3-9l62 18z" fill="#dcd6e6"/><path d="M-6-6l-54 28c-6 3-4 10 3 9L5 13z" fill="#b5aac6"/>
      <circle cx="0" cy="0" r="7" fill="${C.deep}"/>
      <path d="M2-6l20-12" stroke="${C.dgold}" stroke-width="12"/><path d="M2 6l20 12" stroke="${C.gold}" stroke-width="12"/>
      <ellipse cx="38" cy="-25" rx="22" ry="16" fill="none" stroke="${C.dgold}" stroke-width="12"/><ellipse cx="38" cy="25" rx="22" ry="16" fill="none" stroke="${C.gold}" stroke-width="12"/>
    </g>`,

  // 9 พับกระดาษ Origami : นกกระเรียน
  origami: `
    <path d="M124 146L164 146 204 18z" fill="#ff9dbd"/><path d="M144 146h20L204 18z" fill="${C.dpink}"/>
    <path d="M170 146L138 146 232 82z" fill="${C.pink}"/><path d="M170 146l-14 0 76-64z" fill="#a81f52"/>
    <path d="M66 146h112l-58 74z" fill="${C.pink}"/><path d="M120 146h58l-58 74z" fill="${C.dpink}"/><path d="M66 146h54v74z" fill="#ff8fb4"/>
    <path d="M66 146h34L34 66z" fill="#ffb4cd"/><path d="M84 146h16L34 66z" fill="${C.pink}"/>
    <path d="M34 66L6 98l42-15z" fill="${C.orange}"/><path d="M34 66l14 17-26 9z" fill="${C.dorange}"/>
    <path d="M78 146h84L96 14z" fill="#ffc9db"/><path d="M120 146h42L96 14z" fill="#ff8fb4"/>`,

  // 10 วาดภาพระบายสี : โลกฮีโร่ตัวจิ๋วและสีไม้
  drawing: `
    <path d="M66 116C30 130 14 168 20 214c34-14 60-16 88-8l84-4c18-6 24-34 18-62z" fill="${C.red}"/><path d="M66 116C30 130 14 168 20 214c16-34 40-56 72-66z" fill="${C.dred}"/>
    <circle cx="122" cy="112" r="76" fill="#46b7e0"/><path d="M122 36a76 76 0 010 152c40-34 44-112 0-152z" fill="#2896c3"/>
    <path d="M62 66c16-14 36-10 40 2s-14 12-12 26-22 20-40 16c0-16 4-32 12-44zM132 44c22-2 46 14 56 34-14 8-30 0-34-12s-24-8-22-22zM76 144c18-8 34 4 36 16s-8 18-18 18c-10-8-18-20-18-34zM168 118c12-4 24 0 29 4-2 18-10 34-22 46-14-10-20-42-7-50z" fill="#4fc27d"/>
    <path d="M52 96c20-12 46-10 70 0 24-10 50-12 70 0 0 22-12 34-32 34-18 0-28-8-38-18-10 10-20 18-38 18-20 0-32-12-32-34z" fill="${C.deep}"/>
    <ellipse cx="88" cy="108" rx="17" ry="12" fill="#fff"/><ellipse cx="156" cy="108" rx="17" ry="12" fill="#fff"/><circle cx="92" cy="109" r="7" fill="${C.ink}"/><circle cx="152" cy="109" r="7" fill="${C.ink}"/>
    <path d="M100 148c12 12 32 12 44 0" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(196 118) rotate(24)"><path d="M0 18h24v78H0z" fill="${C.gold}"/><path d="M16 18h8v78h-8z" fill="${C.dgold}"/><path d="M0 18l12-28 12 28z" fill="#ffe3b8"/><path d="M7 1L12-10l5 11z" fill="${C.orange}"/></g>
    <g transform="translate(20 134) rotate(-24)"><path d="M0 18h24v78H0z" fill="${C.pink}"/><path d="M16 18h8v78h-8z" fill="${C.dpink}"/><path d="M0 18l12-28 12 28z" fill="#ffe3b8"/><path d="M7 1L12-10l5 11z" fill="${C.pink}"/></g>`,

  // 11 แกะสลักผลไม้ : แตงโมแกะสลักลายดอกไม้
  carving: `
    <circle cx="112" cy="122" r="98" fill="${C.dgreen}"/>${rot(12, () => `<path d="M112 26c9 8 12 18 10 30h-20c-2-12 1-22 10-30z" fill="#27ad69"/>`, 112, 122)}
    <circle cx="112" cy="122" r="80" fill="#eef9df"/>
    ${rot(12, () => `<path d="M112 122c-25-20-28-46 0-74 28 28 25 54 0 74z" fill="#ffd3d0"/><path d="M112 122c14-20 14-46 0-74 28 28 25 54 0 74z" fill="#ffbdb9"/>`, 112, 122)}
    ${rot(10, () => `<path d="M112 122c-20-15-22-38 0-60 22 22 20 45 0 60z" fill="#fb8d88"/><path d="M112 122c10-16 10-40 0-60 22 22 20 45 0 60z" fill="#f2736e"/>`, 112, 122)}
    ${rot(8, () => `<path d="M112 122c-17-13-18-30 0-46 18 16 17 33 0 46z" fill="${C.red}"/><path d="M112 122c9-13 9-32 0-46 18 16 17 33 0 46z" fill="${C.dred}"/>`, 112, 122)}
    ${rot(6, () => `<path d="M112 122c-10-8-10-18 0-28 10 10 10 20 0 28z" fill="#ff9d97"/>`, 112, 122)}
    <circle cx="112" cy="122" r="8" fill="${C.gold}"/>
    <g transform="translate(214 40) rotate(28)"><path d="M-10 0h20v60c0 24-6 42-20 58z" fill="#e5dff0"/><path d="M2 0h8v60c0 24-6 42-20 58 10-28 12-66 12-118z" fill="#b9adcb"/><rect x="-13" y="-46" width="26" height="50" rx="9" fill="${C.purple}"/><circle cx="0" cy="-32" r="4" fill="${C.gold}"/><circle cx="0" cy="-14" r="4" fill="${C.gold}"/></g>`,

  // 12 ฟุตซอลชาเลนจ์ : ประตูโกลหนูและลูกฟุตซอล
  futsal: `
    <path d="M26 40h188l-22 118H48z" fill="#fff"/>
    <clipPath id="net"><path d="M30 44h180l-20 114H50z"/></clipPath>
    <g clip-path="url(#net)" stroke="#d2c4e4" stroke-width="4.5">${Array.from({ length: 15 }, (_, i) => `<path d="M${-90 + i * 26} 30l140 140M${190 + i * 26 - 140} 30l-140 140"/>`).join('')}</g>
    <path d="M20 172V38h200v134" fill="none" stroke="${C.orange}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M220 172V38" stroke="${C.dorange}" stroke-width="17" stroke-linecap="round"/>
    <g stroke="${C.gold}" stroke-width="11" stroke-linecap="round"><path d="M12 212h46M32 190h26"/></g>
    <g transform="translate(130 154) rotate(-10)">
      <circle r="66" fill="#fff"/><path d="M0-66a66 66 0 010 132c36-32 38-100 0-132z" fill="#e3dbee"/>
      <path d="M0.0 -25.0L23.8 -7.7L14.7 20.2L-14.7 20.2L-23.8 -7.7z" fill="${C.deep}"/>
      ${[0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})"><path d="M0.0 -43.0L16.4 -50.4L16.5 -66.0L-16.5 -66.0L-16.4 -50.4z" fill="${C.purple}"/><path d="M0.0 -25.0L0.0 -43.0M16.4 -50.4L28.2 -38.8L42.9 -31.2" stroke="${C.deep}" stroke-width="5" stroke-linejoin="round" fill="none"/></g>`).join('')}
      <circle r="66" fill="none" stroke="${C.deep}" stroke-width="5"/>
    </g>`,

  // แบบบังคับชิ้นที่ 1 หน้าสุนัข
  dog: `
    <g transform="translate(-2 2) scale(.365)">
      <path d="M250 97L397 95 500 440 400 552 278 555 192 470z" fill="#c9771c"/><path d="M397 95L500 440 400 552 340 553 372 96z" fill="#b4660f"/>
      <path d="M250 97L18 303 180 540 236 300z" fill="#e09a45"/><path d="M250 97L18 303 104 420 243 200z" fill="#e9ab5c"/>
      <path d="M397 95L638 285 532 525 428 260z" fill="#d28a36"/><path d="M397 95L638 285 590 395 414 180z" fill="#de9a49"/>
      <ellipse cx="283" cy="296" rx="15" ry="20" fill="#2b1a10"/><ellipse cx="397" cy="296" rx="15" ry="20" fill="#2b1a10"/>
      <path d="M312 388c0-22 60-22 60 0 0 20-22 36-30 36s-30-16-30-36z" fill="#2b1a10"/><path d="M342 420v28M300 450c10 16 34 14 42-2 8 16 32 18 42 2" fill="none" stroke="#2b1a10" stroke-width="8" stroke-linecap="round"/>
    </g>`,

  // ถ้วยรางวัล
  trophy: `
    <path d="M58 44H20c0 44 18 66 50 70l-4-20c-14-4-24-14-26-32h22zM182 44h38c0 44-18 66-50 70l4-20c14-4 24-14 26-32h-22z" fill="${C.dgold}"/>
    <path d="M54 22h132v54c0 40-28 68-66 68S54 116 54 76z" fill="${C.gold}"/><path d="M130 22h56v54c0 40-28 68-66 68 22-26 24-76 10-122z" fill="${C.dgold}"/>
    <rect x="46" y="14" width="148" height="20" rx="10" fill="#ffd766"/>
    <path d="M106 142h28v34h-28z" fill="${C.dgold}"/><path d="M84 172h72l8 22H76z" fill="${C.gold}"/><rect x="62" y="190" width="116" height="32" rx="8" fill="${C.purple}"/><rect x="96" y="198" width="48" height="16" rx="4" fill="${C.gold}"/>
    <path d="M120 50l9.500 19.300 21.300 3.100-15.400 15 3.600 21.200L120 98.600l-19 10 3.600-21.200-15.400-15 21.300-3.100z" fill="#fff"/>
    <path d="M70 46v32c0 12 4 24 10 32" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/>`
};
module.exports = { art, C };

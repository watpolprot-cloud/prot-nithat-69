/**
 * อีเมลยืนยันการสมัคร พร้อมไฟล์ใบสมัคร PDF (ทำงานร่วมกับ Code.gs และ PdfData.gs)
 *
 * ส่งจากบัญชี Google ที่เป็นเจ้าของสคริปต์ ถึงครูผู้ประสานงานทุกคนที่กรอกอีเมล ทั้งตอนสมัครและทุกครั้งที่แก้ไข
 * บัญชี Gmail ทั่วไปส่งผ่านสคริปต์ได้ 100 ผู้รับต่อวัน นับรวมทุกระบบของบัญชีนั้น ใบที่เกินจะขึ้นว่า "รอส่ง" แล้วระบบส่งให้เองเมื่อมีโควตา
 */
var MAIL = {
  name: 'พรตนิทรรศ 69 โรงเรียนพรตพิทยพยัต',
  day: 60,        // ระบบนี้ส่งไม่เกินกี่ผู้รับต่อวัน
  spare: 10,      // เหลือไว้ให้ระบบอื่นของบัญชีเดียวกัน
  same: 12        // ที่อยู่เดียวกันไม่เกินกี่ฉบับใน 6 ชั่วโมง
};
var CONTEST = { name: 'พรตนิทรรศ 69', full: 'กิจกรรมการแข่งขันทักษะทางวิชาการ เปิดบ้านวิชาการพรตนิทรรศ', school: 'โรงเรียนพรตพิทยพยัต', date: '2027-01-27' };

/* ชื่อเต็มของรายการในใบสมัคร ต้องตรงกับ formal ใน assets/data.js (ฟอนต์ไม่มีอักษรญี่ปุ่น จึงไม่ใส่คำในวงเล็บของรายการพับกระดาษ) */
var FORMAL = {
  thai: 'การแข่งขันตอบปัญหาภาษาไทย',
  math: 'การแข่งขันคณิตคิดเร็ว',
  science: 'การแข่งขันตอบปัญหาวิทยาศาสตร์ (Science Quiz)',
  rocket: 'การแข่งขันจรวดขวดน้ำ ประเภทแม่นยำ',
  roblox: 'การแข่งขัน Roblox Fishing Tournament',
  social: 'การแข่งขัน Social speed quick in Thailand',
  singing: 'การแข่งขันขับร้องเพลงสากล',
  papercut: 'การแข่งขันตัดกระดาษจีน',
  origami: 'การแข่งขันพับกระดาษญี่ปุ่น Origami',
  drawing: 'การแข่งขันวาดภาพระบายสี หัวข้อ “ฮีโร่ตัวจิ๋วพิทักษ์โลก”',
  carving: 'การแข่งขันการแกะสลักผลไม้พร้อมทาน',
  futsal: 'การแข่งขันฟุตซอลชาเลนจ์'
};

/* ===================== ส่งอีเมล ===================== */
/** ส่งไม่ได้ก็ไม่ทำให้การสมัครล้ม คืน { state, to, msg }  state: sent ส่งแล้ว / wait รอส่ง / fail ไม่สำเร็จ / none ไม่มีอีเมล */
function mail_(app, again) {
  var to = app.people.map(function (p) { return p.email; }).filter(function (m, i, a) { return m && a.indexOf(m) === i; });
  if (!to.length) return { state: 'none', to: to };
  var c = CacheService.getScriptCache(), key = 'mail:' + app.no + ':' + app.rev, r = { state: 'sent', to: to };
  if (!again && c.get(key)) return r;                                    // คำขอเดิมถูกส่งซ้ำเพราะเน็ตหลุด
  c.put(key, '1', 21600);
  try {
    var n = to.map(function (m) { return Number(c.get('to:' + m)) || 0; });
    if (Math.max.apply(null, n) >= MAIL.same) {
      r.state = 'fail'; r.msg = 'ส่งไปที่อีเมลนี้หลายครั้งแล้ว กรุณาดูในกล่องจดหมายขยะ หรือรอ 6 ชั่วโมงแล้วส่งอีกครั้ง';
    } else if (mailRoom_() < to.length) r.state = 'wait';
    else {
      MailApp.sendEmail(message_(app, to));
      to.forEach(function (m, i) { c.put('to:' + m, String(n[i] + 1), 21600); });
      mailCount_(to.length);
    }
  } catch (x) {
    var why = String((x && x.message) || x);
    console.error(x && x.stack ? x.stack : why);
    r.state = /too many times|limit exceeded/i.test(why) ? 'wait' : 'fail';
    if (r.state === 'fail') { r.msg = 'ส่งอีเมลไม่สำเร็จ ตรวจที่อยู่อีเมลให้ถูกต้องแล้วส่งอีกครั้ง'; log_('ส่งอีเมลไม่สำเร็จ', app.no, why.slice(0, 200)); }
  }
  if (r.state === 'wait') r.msg = 'วันนี้ระบบส่งอีเมลครบจำนวนต่อวันแล้ว ระบบจะส่งให้อัตโนมัติในวันถัดไป';
  if (r.state !== 'sent') c.remove(key);
  mark_(app.no, { sent: 'ส่งแล้ว ' + when_(now_()), wait: 'รอส่ง', fail: 'ส่งไม่สำเร็จ' }[r.state]);
  return r;
}
function mark_(no, text) {
  try {
    var t = table_('APP'), r = t.rows.filter(function (x) { return x['เลขที่ใบสมัคร'] === no; })[0];
    if (r && t.head.indexOf('อีเมลยืนยัน') >= 0) write_(t, r, { 'อีเมลยืนยัน': "'" + text });
  } catch (x) { console.error(String(x)); }
}

/* จำนวนผู้รับที่ระบบนี้ส่งไปแล้ววันนี้ และจำนวนที่ยังส่งได้ */
function mailCount_(add) {
  var P = PropertiesService.getScriptProperties(), day = Utilities.formatDate(now_(), 'Asia/Bangkok', 'yyyy-MM-dd'), v = String(P.getProperty('mail') || '').split('|'), n = v[0] === day ? Number(v[1]) || 0 : 0;
  if (add) P.setProperty('mail', day + '|' + (n + add));
  return n;
}
function mailRoom_() { return Math.max(0, Math.min(MAIL.day - mailCount_(), MailApp.getRemainingDailyQuota() - MAIL.spare)); }

/** ใบที่รอส่งเพราะครบจำนวนต่อวัน ส่งต่อให้เองเมื่อมีคนเปิดเว็บ (ตรวจทุก 20 นาที ครั้งละไม่เกิน 3 ใบ) */
function mailQueue_() {
  var c = CacheService.getScriptCache();
  if (c.get('queue')) return;
  c.put('queue', '1', 1200);
  try {
    var t = table_('APP'), L = t.rows.filter(function (r) { return r['อีเมลยืนยัน'] === 'รอส่ง' && r['สถานะ'] !== STATUS.CANCEL; });
    if (!L.length || mailRoom_() < 2) return;
    var stu = table_('STU');
    L.slice(0, 3).forEach(function (r) { mail_(readApp_(r['เลขที่ใบสมัคร'], t, stu), true); });
  } catch (x) { console.error(String(x)); }
}

/** ผู้สมัครกดส่งเข้าอีเมลอีกครั้งจากหน้าตรวจสอบใบสมัคร */
function resend_(d) {
  var c = CacheService.getScriptCache(), key = 'again:' + clean_(d.nonce, 40), hit = c.get(key);
  if (hit) return JSON.parse(hit);                      // ส่งคำขอซ้ำเพราะเน็ตหลุด
  var a = auth_(d), app = readApp_(a.no, a.table);
  if (a.row['สถานะ'] === STATUS.CANCEL) throw no_('ใบสมัครนี้ถูกยกเลิกแล้ว กรุณาติดต่อเจ้าหน้าที่', 'closed');
  if (!app.people.some(function (p) { return p.email; })) throw no_('ใบสมัครนี้ยังไม่มีอีเมล กดแก้ไขใบสมัครแล้วเพิ่มอีเมลครูผู้ประสานงานก่อน', 'invalid');
  var out = { mail: mail_(app, true) };
  c.put(key, JSON.stringify(out), 600);
  return out;
}

/** เมนูในชีต: ดูจำนวนที่ส่งแล้ว และส่งใบที่ยังไม่ได้ส่ง */
function askMail() {
  var ui = SpreadsheetApp.getUi(), t = table_('APP'), stu = table_('STU'), S = t.rows.filter(function (r) { return r['สถานะ'] !== STATUS.CANCEL; });
  var has = S.filter(function (r) { return r['อีเมล 1'] || r['อีเมล 2']; }), wait = has.filter(function (r) { return !/^ส่งแล้ว/.test(String(r['อีเมลยืนยัน'])); });
  var head = 'ส่งแล้ว ' + (has.length - wait.length) + ' ใบ  ยังไม่ได้ส่ง ' + wait.length + ' ใบ' + (S.length > has.length ? '  ไม่ได้กรอกอีเมล ' + (S.length - has.length) + ' ใบ' : '') + '\nวันนี้ระบบนี้ส่งได้อีก ' + mailRoom_() + ' ผู้รับ';
  if (!wait.length) { ui.alert('อีเมลยืนยันการสมัคร', head, ui.ButtonSet.OK); return; }
  if (ui.alert('อีเมลยืนยันการสมัคร', head + '\n\nกดตกลงเพื่อส่งใบที่ยังไม่ได้ส่งตอนนี้', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var n = wait.filter(function (r) { return mail_(readApp_(r['เลขที่ใบสมัคร'], t, stu), true).state === 'sent'; }).length;
  ui.alert('ส่งแล้ว ' + n + ' จาก ' + wait.length + ' ใบ');
}

/* ===================== ข้อความในอีเมล ===================== */
function message_(app, to) {
  var s = settings_(), E = {}, edited = app.rev > 0, n = 0, noTrack = 0;
  EVENTS.forEach(function (e) { E[e[0]] = { name: e[2], team: e[3] === 'ทีม' }; });
  app.events.forEach(function (x) { n += x.students.length; if (x.id === 'singing') noTrack = x.students.filter(function (p) { return !p.track; }).length; });
  var m = {
    title: edited ? 'บันทึกการแก้ไขใบสมัครแล้ว' : 'ได้รับใบสมัครแล้ว',
    dear: app.people.filter(function (p) { return p.email; }).map(function (p) { return teacher_(p.name); }),
    lead: app.school + (edited ? ' แก้ไขใบสมัครแข่งขันทักษะทางวิชาการ ' : ' สมัครแข่งขันทักษะทางวิชาการ ') + CONTEST.name + ' เมื่อ ' + when_(edited ? app.updatedAt : app.sentAt) + (edited ? ' ข้อมูลล่าสุดมี ' : ' จำนวน ') + app.events.length + ' รายการ นักเรียน ' + n + ' คน',
    phones: app.people.map(function (p) { return phoneText_(p.phone); }).join(' หรือ '),
    link: SITE + '#/check/' + app.no,
    until: state_(s) === 'open' ? ['แก้ไขได้ถึง' + dayLong_(s.closeAt), 'เวลา ' + clock_(s.closeAt)] : null,
    file: 'แนบไฟล์ใบสมัคร PDF มาด้วยแล้ว เปิดดูหรือพิมพ์เก็บไว้ได้',
    day: [dayLong_(CONTEST.date), 'ณ ' + CONTEST.school],
    track: noTrack && now_() <= s.trackCloseAt ? 'ขับร้องเพลงสากล ยังไม่ได้ส่งลิงก์ไฟล์ Backing Track ' + noTrack + ' คน ส่งได้ถึง' + dayLong_(s.trackCloseAt) + ' ในหน้าตรวจสอบใบสมัคร' : '',
    sign: 'กลุ่มบริหารวิชาการ ' + CONTEST.school, phone: s.phone,
    auto: 'อีเมลนี้ส่งจากระบบรับสมัครอัตโนมัติ ถ้าไม่ได้เป็นผู้สมัครหรือพบข้อมูลไม่ถูกต้อง กรุณาโทรแจ้งตามเบอร์ข้างต้น'
  };
  return {
    to: to.join(','), name: MAIL.name,
    subject: m.title + ' เลขที่ ' + app.no + ' ' + CONTEST.name + ' ' + app.school,
    body: mailText_(app, m, E), htmlBody: mailHtml_(app, m, E),
    attachments: [Utilities.newBlob(pdf_(app), 'application/pdf', 'ใบสมัคร-' + app.no + '.pdf')]
  };
}

function mailText_(app, m, E) {
  var L = [m.title, '', 'เรียน ' + m.dear.join(' และ'), m.lead, '', 'เลขที่ใบสมัคร: ' + app.no, 'ใช้คู่กับเบอร์โทรศัพท์ผู้ประสานงาน: ' + m.phones, 'เปิดดูหรือแก้ไขใบสมัคร: ' + m.link];
  if (m.until) L.push(m.until.join(' '));
  L.push(m.file, '', 'รายการที่สมัคร');
  app.events.forEach(function (x, i) {
    var last = 0; L.push((i + 1) + '. ' + E[x.id].name);
    x.students.forEach(function (s) { if (E[x.id].team && s.team !== last) { last = s.team; L.push('   ทีมที่ ' + last); } L.push('   - ' + s.sex + s.name + ' ป.' + s.grade); });
    L.push('   ครูผู้ฝึกซ้อม: ' + x.coaches.join(', '));
  });
  if (m.track) L.push('', m.track);
  L.push('', 'วันแข่งขัน: ' + m.day.join(' '), '', m.sign, 'โทร ' + m.phone, m.auto);
  return L.join('\n');
}

/* โปรแกรมอีเมลส่วนใหญ่อ่านเฉพาะตารางและ style ในแท็ก จึงเขียนแบบนี้ทั้งฉบับ */
function mailHtml_(app, m, E) {
  var font = "font-family:'Sarabun','Noto Sans Thai','Leelawadee UI',Tahoma,sans-serif;", p = function (t, more) { return '<p style="margin:0;' + (more || '') + '">' + t + '</p>'; };
  var one = function (t) { return '<span style="display:inline-block">' + h_(t) + '</span>'; };          // ไม่ตัดบรรทัดกลางชื่อ
  var keep = function (t) { return h_(t).replace(/(\d+) ([ก-ฮเ]\S*) (25\d\d)/g, '$1&nbsp;$2&nbsp;$3').replace(/เวลา (\S+) น\./g, 'เวลา&nbsp;$1&nbsp;น.').replace(/ตามเบอร์ข้างต้น|ตรวจสอบใบสมัคร|ผู้สมัคร/g, '<span style="white-space:nowrap">$&</span>'); };   // ไม่ตัดกลางวันที่ เวลา และคำ
  var events = app.events.map(function (x) {
    var last = 0;
    return '<tr><td style="padding:14px 0;border-top:1px solid #e3dbea">' + p(h_(E[x.id].name), 'font-size:17px;font-weight:bold;color:#3a1d5c') +
      x.students.map(function (s) {
        var t = ''; if (E[x.id].team && s.team !== last) { last = s.team; t = p('ทีมที่ ' + last, 'padding-top:4px;font-weight:bold'); }
        return t + p(one(s.sex + s.name) + ' <span style="color:#5f5370">ป.' + s.grade + '</span>');
      }).join('') + p('ครูผู้ฝึกซ้อม ' + x.coaches.map(one).join(', '), 'color:#5f5370;font-size:15px') + '</td></tr>';
  }).join('');
  return '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#efe9f4">' +
    '<div style="display:none;max-height:0;overflow:hidden;color:#efe9f4">เลขที่ใบสมัคร ' + app.no + ' และไฟล์ใบสมัคร PDF อยู่ในอีเมลนี้</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efe9f4"><tr><td align="center" style="padding:16px 8px 28px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;' + font + 'font-size:16px;line-height:1.6;color:#221433">' +
    '<tr><td bgcolor="#2a1245" style="color:#ffffff;font-size:22px;font-weight:bold"><a href="' + SITE + '" style="color:#ffffff;text-decoration:none"><img src="' + SITE + 'assets/img/mail.jpg" width="600" alt="พรตนิทรรศ 69 เปิดบ้านวิชาการ โรงเรียนพรตพิทยพยัต" style="display:block;width:100%;height:auto;border:0"></a></td></tr>' +
    '<tr><td style="padding:24px 24px 0">' + '<h1 style="margin:0 0 12px;font-size:25px;line-height:1.35;color:#3a1d5c">' + m.title + '</h1>' + p('เรียน ' + m.dear.map(one).join(' และ')) + p(keep(m.lead), 'padding-top:4px') + '</td></tr>' +
    '<tr><td style="padding:18px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fff3d1"><tr><td align="center" style="padding:18px 16px 20px">' +
    p('เลขที่ใบสมัคร', 'font-size:15px;color:#5f5370') + p(app.no, 'font-size:38px;line-height:1.25;font-weight:bold;color:#3a1d5c') + p('ใช้คู่กับเบอร์โทรศัพท์ผู้ประสานงาน <b style="white-space:nowrap">' + h_(m.phones).replace(' หรือ ', '</b> หรือ <b style="white-space:nowrap">') + '</b>') +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:14px auto 0"><tr><td bgcolor="#3a1d5c" style="border-radius:8px"><a href="' + m.link + '" style="display:inline-block;padding:12px 24px;' + font + 'font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none">เปิดดูหรือแก้ไขใบสมัคร</a></td></tr></table>' +
    (m.until ? p(m.until.map(one).join(' '), 'padding-top:10px;font-size:15px;color:#5f5370') : '') + '</td></tr></table></td></tr>' +
    '<tr><td style="padding:16px 24px 0">' + p(m.file) + '</td></tr>' +
    (m.track ? '<tr><td style="padding:14px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fbe3cf"><tr><td style="padding:12px 16px">' + p(keep(m.track)) + '</td></tr></table></td></tr>' : '') +
    '<tr><td style="padding:22px 24px 0"><h2 style="margin:0 0 10px;font-size:20px;line-height:1.4;color:#3a1d5c">รายการที่สมัคร ' + app.events.length + ' รายการ</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + events + '</table></td></tr>' +
    '<tr><td style="padding:8px 24px 0"><h2 style="margin:0;font-size:20px;line-height:1.4;color:#3a1d5c">วันแข่งขัน</h2>' + p(m.day.map(one).join(' ')) + p('<a href="' + SITE + '#/schedule" style="color:#6b2bb0">ดูสถานที่และเวลาของแต่ละรายการ</a>') + '</td></tr>' +
    '<tr><td style="padding:24px 24px 0">&nbsp;</td></tr><tr><td bgcolor="#f7f4ee" style="padding:16px 24px 20px">' + p('<b>' + m.sign + '</b>') + p('โทร ' + h_(m.phone)) + p(keep(m.auto), 'padding-top:6px;font-size:14px;color:#5f5370') + '</td></tr>' +
    '</table></td></tr></table></body></html>';
}

function h_(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/* "นางสาวสมใจ รักเรียน" เป็น "คุณครูสมใจ รักเรียน" (ไม่ตัดเมื่อเป็นส่วนหนึ่งของชื่อ เช่น นางาม) */
function teacher_(name) {
  var s = name.replace(/^(นางสาว|น\.\s?ส\.?|คุณครู|(?:นาง|นาย|ครู|คุณ|อาจารย์)(?![\u0E30-\u0E3A\u0E47-\u0E4E]))\s*/, '');
  if (s.length < 4) s = name;
  return 'คุณครู' + (/^[A-Za-z]/.test(s) ? ' ' : '') + s;
}
function phoneText_(d) { return d.length === 10 ? d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6) : d.length === 9 ? d.slice(0, 1) + '-' + d.slice(1, 5) + '-' + d.slice(5) : d; }

/* วันที่ภาษาไทย เวลาไทยเสมอ */
var MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
var MONTHS_S = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function bkk_(d) { return new Date(new Date(d).getTime() + 7 * 3600e3); }
function dayLong_(d, era) { d = bkk_(d); return 'วัน' + ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'][d.getUTCDay()] + 'ที่ ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + (era || '') + (d.getUTCFullYear() + 543); }
function clock_(d) { d = bkk_(d); return ('0' + d.getUTCHours()).slice(-2) + '.' + ('0' + d.getUTCMinutes()).slice(-2) + ' น.'; }
function when_(d) { var t = bkk_(d); return t.getUTCDate() + ' ' + MONTHS_S[t.getUTCMonth()] + ' ' + (t.getUTCFullYear() + 543) + ' เวลา ' + clock_(d); }

/* ===================== ไฟล์ใบสมัคร PDF ===================== */
/**
 * แปลงข้อความเป็นรหัสรูปอักษร "รหัส" หรือ "รหัส.แบบ" (แบบ 1-3 คือสระและวรรณยุกต์ที่เลื่อนตำแหน่งแล้ว)
 * กติกาเดียวกับที่ฟอนต์ TH Sarabun PSK ใช้ในโปรแกรมพิมพ์ เช่น วรรณยุกต์ลงต่ำเมื่อไม่มีสระบน และหลบหาง ป ฝ ฟ
 */
function shape_(s) {
  var out = [], hex = function (c) { return c.charCodeAt(0).toString(16); };
  String(s).replace(/\u00A0/g, ' ').replace(/([\u0E48-\u0E4C])([\u0E31\u0E34-\u0E37\u0E47\u0E4D])/g, '$2$1').replace(/\u0E4D([\u0E48-\u0E4B]?)\u0E32/g, '$1\u0E33')
    .replace(/([\u0E01-\u0E2E])([\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*)(\u0E33?)|[\s\S]/g, function (all, c, marks, am) {
      if (!c) { out.push(hex(all)); return ''; }
      var tall = 'ปฝฟฬ'.indexOf(c) >= 0, up = /[\u0E31\u0E34-\u0E37\u0E47\u0E4D]/.test(marks), low = /[\u0E38-\u0E3A]/.test(marks);
      out.push(hex(c) + ((low && 'ญฐฎฏ'.indexOf(c) >= 0) || (c === 'ฬ' && /^[\u0E31\u0E34-\u0E37\u0E47\u0E4D\u0E33]/.test(marks + am)) ? '.1' : ''));
      marks.split('').forEach(function (k) {
        if (/[\u0E38-\u0E3A]/.test(k)) out.push(hex(k) + ('ฎฏฤฦ'.indexOf(c) >= 0 ? '.1' : ''));
        else if (/[\u0E48-\u0E4C]/.test(k)) out.push(hex(k) + (tall ? (up || am ? '.3' : '.1') : up || am ? '' : '.2'));
        else out.push(hex(k) + (tall ? '.1' : ''));
      });
      if (am) out.push('e33' + (tall ? '.1' : ''));
      return '';
    });
  return out;
}

/** ใบสมัคร A4 เนื้อหาเดียวกับที่พิมพ์จากเว็บ คืนเนื้อไฟล์ PDF เป็นข้อความล้วน */
function pdf_(app) {
  var D = PDF_DATA, G = {}, code = [], W = 595.28, H = 841.89, X = 45.4, R = W - X, END = H - 46, S = 16, LH = 1.2, pages = [], out, y;
  var font = { R: D.r, B: D.b }, wide = { R: D.r.w.split(' ').map(Number), B: D.b.w.split(' ').map(Number) }, gid = D.gid.split(' ');
  D.keys.split(' ').forEach(function (k, i) { G[k] = +gid[i]; code[+gid[i]] = k.split('.')[0]; });
  var E = {}; EVENTS.forEach(function (e) { E[e[0]] = { team: e[3] === 'ทีม', size: e[4], grades: e[6].split(',') }; });

  function ids(s) { return shape_(s).map(function (k) { return G[k] === undefined ? G['3f'] : G[k]; }); }
  function width(s, f, z) { return ids(s).reduce(function (n, g) { return n + wide[f][g]; }, 0) * z / 1000; }
  /* ตัดบรรทัดที่ช่องว่างก่อน คำเดียวที่ยาวเกินบรรทัดจึงตัดกลางคำ โดยไม่แยกสระและวรรณยุกต์ออกจากพยัญชนะ */
  function wrap(s, f, z, max) {
    var L = [], cur = '', fit = function (t) { return width(t, f, z) <= max; };
    String(s).split(' ').forEach(function (w) {
      var t = cur ? cur + ' ' + w : w, n;
      if (fit(t)) { cur = t; return; }
      if (cur) L.push(cur);
      while (!fit(w)) {
        n = w.length - 1;
        while (n > 1 && (/[\u0E30-\u0E3A\u0E45\u0E47-\u0E4E]/.test(w.charAt(n)) || /[\u0E40-\u0E44]/.test(w.charAt(n - 1)) || !fit(w.slice(0, n)))) n--;
        L.push(w.slice(0, n)); w = w.slice(n);
      }
      cur = w;
    });
    L.push(cur); return L;
  }
  function page() { out = []; pages.push(out); y = 34; }
  function text(s, x, base, f, z) { out.push('BT /' + f + ' ' + z + ' Tf ' + x.toFixed(2) + ' ' + (H - base).toFixed(2) + ' Td <' + ids(s).map(function (g) { return ('000' + g.toString(16)).slice(-4); }).join('') + '> Tj ET'); }
  function para(s, o) {
    o = o || {}; var f = o.f || 'R', z = o.z || S, x = o.x || X, w = o.w || R - x;
    wrap(s, f, z, w).forEach(function (l) { text(l, o.c ? x + (w - width(l, f, z)) / 2 : x, y + z * .9, f, z); y += z * LH; });
  }
  function pair(label, value) {                     // หัวข้อตัวหนาตามด้วยค่า
    text(label, X, y + S * .9, 'B', S); var x = X + width(label + ' ', 'B', S);
    wrap(value, 'R', S, R - x).forEach(function (l) { text(l, x, y + S * .9, 'R', S); y += S * LH; });
  }
  /* cells: [ข้อความ, กว้าง, กึ่งกลาง] */
  function row(cells, f, shade) {
    var L = cells.map(function (c) { return wrap(c[0], f, S, c[1] - 11); }), h = Math.max.apply(null, L.map(function (l) { return l.length; })) * S * LH + 2, x = X;
    cells.forEach(function (c, i) {
      out.push((shade ? '.93 g ' : '') + x.toFixed(2) + ' ' + (H - y - h).toFixed(2) + ' ' + c[1].toFixed(2) + ' ' + h.toFixed(2) + ' re ' + (shade ? 'B 0 g' : 'S'));
      L[i].forEach(function (l, j) { text(l, c[2] ? x + (c[1] - width(l, f, S)) / 2 : x + 5.5, y + 1 + S * (.9 + LH * j), f, S); });
      x += c[1];
    });
    y += h;
  }
  /* วัดความสูงก่อน ถ้าไม่พอในหน้านี้ให้ขึ้นหน้าใหม่ทั้งก้อน */
  function block(draw) { var keep = out, at = y; out = []; draw(); var h = y - at; out = keep; y = at; if (y + h > END && y > 60) page(); draw(); }

  page(); out.push('.6 w');
  var iw = 42.5, ih = iw * D.crest.h / D.crest.w;
  out.push('q ' + iw + ' 0 0 ' + ih.toFixed(2) + ' ' + ((W - iw) / 2).toFixed(2) + ' ' + (H - y - ih).toFixed(2) + ' cm /Im Do Q'); y += ih + 3;
  ['ใบสมัคร', CONTEST.full, dayLong_(CONTEST.date, 'พ.ศ. ') + ' ณ ' + CONTEST.school].forEach(function (t) { para(t, { f: 'B', z: 20, c: true }); });
  y += 8;
  var at = app.rev ? 'แก้ไขล่าสุด ' + when_(app.updatedAt) : 'ส่งเมื่อ ' + when_(app.sentAt);
  text(at, R - width(at, 'R', S), y + S * .9, 'R', S);
  pair('เลขที่ใบสมัคร', app.no); y += 3; pair('ชื่อโรงเรียน', app.school);
  para('มีความประสงค์นำนักเรียนเข้าร่วมแข่งขันทั้งสิ้นจำนวน ' + app.events.length + ' รายการ');

  app.events.forEach(function (x, i) {
    var e = E[x.id], song = x.id === 'singing', g = e.grades, all = R - X, c = [34, all - 34 - 62 - (song ? 148 : 0), 62, 148];
    block(function () {
      var last = 0, n = 0;
      y += 8; para((i + 1) + '. ' + FORMAL[x.id] + (e.team ? ' ประเภททีม (ทีมละ ' + e.size + ' คน)' : ' ประเภทเดี่ยว') + ' ระดับชั้นประถมศึกษาปีที่ ' + g[0] + '–' + g[g.length - 1], { f: 'B' }); y += 2;
      row([['ที่', c[0], 1], ['ชื่อผู้เข้าร่วมแข่งขัน', c[1]], ['ชั้น', c[2], 1]].concat(song ? [['ไฟล์ดนตรี', c[3]]] : []), 'B', true);
      x.students.forEach(function (s) {
        if (e.team && s.team !== last) { last = s.team; n = 0; row([['ทีมที่ ' + s.team, all]], 'B'); }
        row([[String(++n), c[0], 1], [s.sex + s.name, c[1]], ['ป.' + s.grade, c[2], 1]].concat(song ? [[s.track ? 'ส่งลิงก์ Backing Track แล้ว' : 'ยังไม่ได้ส่งลิงก์', c[3]]] : []), 'R');
      });
      y += 2; para('คุณครูผู้ฝึกซ้อม: ' + x.coaches.map(function (k, j) { return (x.coaches.length > 1 ? (j + 1) + '. ' : '') + k; }).join('   '));
    });
  });

  block(function () {
    y += 10; var top = y, w = 232, x = R - w, end;
    para('คุณครูผู้ติดต่อประสานงาน', { f: 'B', w: x - X - 12 });
    app.people.forEach(function (p, i) {
      para((i + 1) + '. ' + p.name, { w: x - X - 12 });
      para('โทรศัพท์ ' + phoneText_(p.phone), { x: X + 14, w: x - X - 26 });
      if (p.email) para('อีเมล ' + p.email, { x: X + 14, w: x - X - 26 });
    });
    end = Math.max(y, top + 30 + 3 * S * LH); y = end - 3 * S * LH;
    ['ลงชื่อ.......................................................', '(.......................................................)', 'คุณครูผู้ดูแลหรือผู้ติดต่อประสานงาน'].forEach(function (t) { para(t, { x: x, w: w, c: true }); });
    y = end;
  });
  pages.forEach(function (p, i) {
    out = p; var t = 'หน้า ' + (i + 1) + '/' + pages.length;
    text('ใบสมัคร ' + app.no, X, H - 24, 'R', 13); text(t, R - width(t, 'R', 13), H - 24, 'R', 13);
  });

  /* ประกอบไฟล์ */
  var obj = [], stream = function (dict, data) { return '<<' + dict + ' /Length ' + data.length + '>>\nstream\n' + data + '\nendstream'; }, u16 = function (s) { return '<FEFF' + s.split('').map(function (c) { return ('000' + c.charCodeAt(0).toString(16)).slice(-4); }).join('') + '>'; };
  var map = []; code.forEach(function (u, g) { map.push('<' + ('000' + g.toString(16)).slice(-4) + '> <' + ('000' + u).slice(-4) + '>'); });
  var cmap = '/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n';
  for (var i = 0; i < map.length; i += 100) cmap += Math.min(100, map.length - i) + ' beginbfchar\n' + map.slice(i, i + 100).join('\n') + '\nendbfchar\n';
  cmap += 'endcmap CMapName currentdict /CMap defineresource pop end end';
  obj[3] = stream('', cmap);
  ['R', 'B'].forEach(function (f, k) {
    var n = 4 + k * 4, name = '/PNTHAI+THSarabunPSK' + (k ? '-Bold' : ''), F = font[f];
    obj[n] = '<</Type /Font /Subtype /Type0 /BaseFont ' + name + ' /Encoding /Identity-H /DescendantFonts [' + (n + 1) + ' 0 R] /ToUnicode 3 0 R>>';
    obj[n + 1] = '<</Type /Font /Subtype /CIDFontType2 /BaseFont ' + name + ' /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /CIDToGIDMap /Identity /DW 0 /W [0 [' + F.w + ']] /FontDescriptor ' + (n + 2) + ' 0 R>>';
    obj[n + 2] = '<</Type /FontDescriptor /FontName ' + name + ' /Flags 4 /FontBBox [' + F.bbox.join(' ') + '] /ItalicAngle 0 /Ascent 850 /Descent -447 /CapHeight ' + F.cap + ' /StemV ' + (k ? 90 : 50) + ' /FontFile2 ' + (n + 3) + ' 0 R>>';
    obj[n + 3] = stream('/Filter [/ASCII85Decode /FlateDecode] /Length1 ' + F.len, F.z + '~>');
  });
  obj[12] = stream('/Type /XObject /Subtype /Image /Width ' + D.crest.w + ' /Height ' + D.crest.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCII85Decode /DCTDecode]', D.crest.jpg + '~>');
  obj[13] = '<</Title ' + u16('ใบสมัคร ' + app.no + ' ' + app.school) + ' /Author ' + u16('กลุ่มบริหารวิชาการ ' + CONTEST.school) + ' /CreationDate (D:' + Utilities.formatDate(now_(), 'Asia/Bangkok', 'yyyyMMddHHmmss') + "+07'00')>>";
  pages.forEach(function (p, k) {
    obj[14 + k * 2] = '<</Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources <</Font <</R 4 0 R /B 8 0 R>> /XObject <</Im 12 0 R>>>> /Contents ' + (15 + k * 2) + ' 0 R>>';
    obj[15 + k * 2] = stream('', p.join('\n'));
  });
  obj[2] = '<</Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map(function (p, k) { return (14 + k * 2) + ' 0 R'; }).join(' ') + ']>>';
  obj[1] = '<</Type /Catalog /Pages 2 0 R /Lang (th-TH) /ViewerPreferences <</DisplayDocTitle true>>>>';
  var pdf = '%PDF-1.4\n', xref = 'xref\n0 ' + obj.length + '\n0000000000 65535 f \n';
  for (var j = 1; j < obj.length; j++) { xref += ('000000000' + pdf.length).slice(-10) + ' 00000 n \n'; pdf += j + ' 0 obj\n' + obj[j] + '\nendobj\n'; }
  return pdf + xref + 'trailer\n<</Size ' + obj.length + ' /Root 1 0 R /Info 13 0 R>>\nstartxref\n' + pdf.length + '\n%%EOF\n';
}

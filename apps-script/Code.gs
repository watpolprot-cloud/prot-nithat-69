/**
 * ระบบรับสมัครแข่งขันทักษะทางวิชาการ พรตนิทรรศ 69
 * กลุ่มบริหารวิชาการ โรงเรียนพรตพิทยพยัต
 *
 * สคริปต์นี้ผูกกับ Google Sheet หนึ่งไฟล์ ทำหน้าที่เป็นที่เก็บใบสมัครของเว็บ (GitHub Pages)
 *   GET  ?api=info            ข้อมูลสาธารณะ (วันปิดรับ สถานที่ เวลา จำนวนที่รับ)
 *   POST {action, data}       quota / submit / login / update / track / find / mail / staff / review
 * อีเมลยืนยันและไฟล์ใบสมัคร PDF อยู่ใน Mail.gs ฟอนต์และตราสำหรับ PDF อยู่ใน PdfData.gs
 *
 * แก้รายชื่อ สถานที่ เวลา หรือวันปิดรับในชีตได้โดยตรง เว็บจะแสดงตามชีต
 * ห้ามเปลี่ยนชื่อแท็บและชื่อหัวคอลัมน์ (เพิ่มคอลัมน์ใหม่ หรือสลับลำดับคอลัมน์ได้ แล้วเลือกเมนู ติดตั้งหรือซ่อมแท็บ เพื่อปรับแท็บสรุป)
 *
 * @OnlyCurrentDoc
 */
var VERSION = '1.2.0';
var PREFIX = 'PN69-';
var SITE = 'https://watpolprot-cloud.github.io/prot-nithat-69/';

var TAB = { SET: 'ตั้งค่า', EVENT: 'รายการแข่งขัน', APP: 'ใบสมัคร', STU: 'ผู้แข่งขัน', SUM: 'สรุป', SCHOOL: 'โรงเรียน', LOG: 'บันทึกการใช้งาน', REVIEW: 'คำตอบหน้าตรวจ' };

var HEAD = {
  EVENT: ['รหัส', 'ลำดับ', 'กลุ่มสาระ', 'รายการ', 'ประเภท', 'คนต่อทีม', 'รับโรงเรียนละ', 'ระดับชั้น', 'คำนำหน้าที่รับ', 'สถานที่', 'เวลาแข่งขัน', 'ครูผู้ประสานงาน', 'เปิดรับ'],
  APP: ['เลขที่ใบสมัคร', 'วันเวลาที่ส่ง', 'แก้ไขล่าสุด', 'โรงเรียน', 'ผู้ประสานงาน 1', 'เบอร์โทร 1', 'อีเมล 1', 'ผู้ประสานงาน 2', 'เบอร์โทร 2', 'อีเมล 2', 'จำนวนรายการ', 'จำนวนนักเรียน', 'รายการที่สมัคร', 'สถานะ', 'อีเมลยืนยัน', 'หมายเหตุเจ้าหน้าที่', 'แก้ไขครั้งที่', 'รหัสการส่ง'],
  STU: ['เลขที่ใบสมัคร', 'โรงเรียน', 'รหัสรายการ', 'รายการ', 'ทีม', 'ลำดับ', 'คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ชั้น', 'ครูผู้ฝึกซ้อม 1', 'ครูผู้ฝึกซ้อม 2', 'ลิงก์ Backing Track', 'สถานะ'],
  SCHOOL: ['ชื่อโรงเรียน', 'หมายเหตุ'],
  LOG: ['วันเวลา', 'การทำงาน', 'เลขที่ใบสมัคร', 'รายละเอียด'],
  REVIEW: ['วันเวลา', 'ผู้ตอบ', 'ข้อ', 'เรื่อง', 'คำตอบ', 'รายละเอียดเพิ่มเติม', 'เทียบกับเว็บ'],
  SET: ['รายการ', 'ค่า', 'คำอธิบาย']
};

var STATUS = { NEW: 'ได้รับใบสมัครแล้ว', CHECKED: 'ตรวจสอบแล้ว', CANCEL: 'ยกเลิก' };

/* รหัส, กลุ่มสาระ, รายการ, ประเภท, คนต่อทีม, รับโรงเรียนละ, ระดับชั้น, คำนำหน้า, สถานที่, เวลา, ผู้ประสานงาน */
var EVENTS = [
  ['thai', 'ภาษาไทย', 'ตอบปัญหาภาษาไทย', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้องคอมพิวเตอร์ 2', '', 'ครูธนวิทย์ กวินธนเจริญ'],
  ['math', 'คณิตศาสตร์', 'คณิตคิดเร็ว', 'เดี่ยว', 1, 2, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้อง 122', '', 'ครูศรัณย์ จันทร์ศรี'],
  ['science', 'วิทยาศาสตร์และเทคโนโลยี', 'ตอบปัญหาวิทยาศาสตร์', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้องคอมพิวเตอร์ 4', '', 'ครูนุสบา ศรีเพ็ชร'],
  ['rocket', 'วิทยาศาสตร์และเทคโนโลยี', 'จรวดขวดน้ำ', 'ทีม', 3, 2, '4,5,6', 'ด.ช.,ด.ญ.', 'สนามฟุตบอล', '08.30–12.00 น.', 'ครูภัทราภรณ์ เตชะวิจิตร์'],
  ['roblox', 'วิทยาศาสตร์และเทคโนโลยี', 'Roblox Fishing Tournament', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้องคอมพิวเตอร์ 3', '', 'ครูฐาปนี จรโคกกรวด'],
  ['social', 'สังคมศึกษา', 'Social speed quick in Thailand', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้องคอมพิวเตอร์ 1', '', 'ครูปิยะนันท์ สุขสมรส'],
  ['singing', 'ภาษาต่างประเทศ', 'ขับร้องเพลงสากล', 'เดี่ยว', 1, 2, '4,5,6', 'ด.ช.,ด.ญ.', 'เวทีลานโดม', '', 'ครูณัฐนนท์ ลิ้มทองคำ'],
  ['papercut', 'ภาษาต่างประเทศ', 'ตัดกระดาษจีน', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้อง 123', '', 'ครูอุมาพร หงษ์คำเมือง'],
  ['origami', 'ภาษาต่างประเทศ', 'พับกระดาษ Origami', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.,ด.ญ.', 'ห้อง 124', '', 'ครูปุณยนุช นามโคตร'],
  ['drawing', 'ศิลปะ', 'วาดภาพระบายสี', 'เดี่ยว', 1, 3, '5,6', 'ด.ช.,ด.ญ.', 'ห้อง 125', '', 'ครูชูสกุล ซื่อแท้'],
  ['carving', 'การงานอาชีพ', 'แกะสลักผลไม้พร้อมทาน', 'ทีม', 3, 2, '4,5,6', 'ด.ช.,ด.ญ.', 'หอประชุมคุณแม่จ้อยฯ', '', 'ครูกมลวรรณ ถวายนิล'],
  ['futsal', 'พลศึกษา', 'ฟุตซอลชาเลนจ์', 'เดี่ยว', 1, 3, '4,5,6', 'ด.ช.', 'ลานโดม', '', 'ครูธนพล สุขทวี']
];

/* ===================== รับคำขอ ===================== */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.api === 'info') return json_(route_('info', {}));
  return HtmlService.createHtmlOutput('<meta charset="utf-8"><p style="font:18px sans-serif;text-align:center;margin-top:20vh"><a href="' + SITE + '" target="_top">เปิดเว็บรับสมัครพรตนิทรรศ 69</a></p>').setTitle('พรตนิทรรศ 69');
}

function doPost(e) {
  var text = (e && e.postData && e.postData.contents) || '', b = null;
  if (text.length < 120000) { try { b = JSON.parse(text); } catch (x) { b = null; } }
  return json_(route_(b && b.action, (b && b.data) || {}));
}

function route_(action, d) {
  try {
    var fn = { info: info_, quota: quota_, submit: submit_, login: login_, update: update_, track: track_, find: find_, mail: resend_, staff: staff_, review: review_ }[action];
    if (!fn) throw no_('ไม่รู้จักคำสั่งนี้', 'invalid');
    var out = fn(d); out.ok = true; return out;
  } catch (x) {
    if (x && x.user) { var r = { ok: false, error: x.message, code: x.code }; if (x.extra) for (var k in x.extra) r[k] = x.extra[k]; return r; }
    console.error(x && x.stack ? x.stack : String(x));
    return { ok: false, error: 'ระบบขัดข้องชั่วคราว กรุณาลองอีกครั้ง หากยังไม่ได้ กรุณาโทร 0-2326-4050', code: 'server' };
  }
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function no_(msg, code, extra) { var e = new Error(msg); e.user = true; e.code = code; e.extra = extra; return e; }

/* ===================== ข้อมูลสาธารณะ ===================== */
function info_() {
  var c = CacheService.getScriptCache(), hit = c.get('info');
  if (hit) return JSON.parse(hit);
  mailQueue_();
  var s = settings_(), out = {
    version: VERSION, state: state_(s), closeAt: iso_(s.closeAt), trackCloseAt: iso_(s.trackCloseAt), phone: s.phone, notice: s.notice,
    schools: table_('SCHOOL').rows.map(function (r) { return clean_(r['ชื่อโรงเรียน'], 100); }).filter(String).slice(0, 500),
    events: eventList_().map(function (e) { return { id: e.id, place: e.place, time: e.time, coord: e.coord, quota: e.quota, open: e.open }; })
  };
  c.put('info', JSON.stringify(out), 60);
  return out;
}

function settings_() {
  var m = {};
  table_('SET').rows.forEach(function (r) { m[String(r['รายการ']).trim()] = r['ค่า']; });
  return {
    state: String(m['สถานะรับสมัคร'] || '').trim(),
    closeAt: date_(m['ปิดรับสมัคร'], '2027-01-20T23:59:00+07:00'),
    trackCloseAt: date_(m['ปิดรับลิงก์ Backing Track'], '2027-01-20T23:59:00+07:00'),
    phone: String(m['โทรศัพท์ติดต่อ'] || '0-2326-4050'),
    notice: String(m['ข้อความประกาศ'] || ''),
    code: String(m['รหัสเจ้าหน้าที่'] || '').trim()
  };
}
function state_(s) {
  if (s.state === 'ยังไม่เปิด') return 'soon';
  if (s.state === 'ปิดรับ') return 'closed';
  return now_() > s.closeAt ? 'closed' : 'open';
}
function mustOpen_(s) {
  var st = state_(s);
  if (st === 'open') return;
  throw no_(st === 'soon' ? 'ยังไม่เปิดรับสมัคร' : 'ปิดรับสมัครแล้ว หากต้องการแก้ไขข้อมูล กรุณาโทร ' + s.phone, 'closed');
}
function now_() { return new Date(); }
function iso_(d) { return Utilities.formatDate(d, 'Asia/Bangkok', "yyyy-MM-dd'T'HH:mm:ss") + '+07:00'; }
/* ช่องวันที่ในชีต: รับทั้งวันที่จริงและข้อความ 15/1/2570 23:59 (ปี พ.ศ. หรือ ค.ศ.) ถ้าใส่เฉพาะวันที่ ให้นับถึงสิ้นวันนั้น */
function date_(v, fallback) {
  var d = null, m;
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v)) d = new Date(v.getTime());
  else if ((m = String(v || '').match(/^\s*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:\D+(\d{1,2})[:.](\d{2}))?/))) {
    var y = +m[3] > 2400 ? +m[3] - 543 : +m[3], p = function (n) { return ('0' + n).slice(-2); };
    return new Date(y + '-' + p(m[2]) + '-' + p(m[1]) + 'T' + (m[4] ? p(m[4]) + ':' + m[5] + ':59' : '23:59:59') + '+07:00');
  }
  if (!d) return new Date(fallback);
  var t = Utilities.formatDate(d, 'Asia/Bangkok', 'yyyy-MM-dd HH:mm').split(' '), yy = +t[0].slice(0, 4);
  if (yy > 2400) t[0] = (yy - 543) + t[0].slice(4);
  return new Date(t[0] + 'T' + (t[1] === '00:00' ? '23:59' : t[1]) + ':59+07:00');
}

function eventList_() {
  return table_('EVENT').rows.filter(function (r) { return r['รหัส']; }).map(function (r) {
    return {
      id: String(r['รหัส']).trim(), name: String(r['รายการ']), group: String(r['กลุ่มสาระ']), team: String(r['ประเภท']).trim() === 'ทีม', size: Number(r['คนต่อทีม']) || 1,
      quota: Number(r['รับโรงเรียนละ']) || 1, grades: String(r['ระดับชั้น']).match(/[1-6]/g) || [], sexes: String(r['คำนำหน้าที่รับ']).split(',').map(function (x) { return x.trim(); }).filter(String),
      place: String(r['สถานที่'] || ''), time: String(r['เวลาแข่งขัน'] || ''), coord: String(r['ครูผู้ประสานงาน'] || ''), open: yes_(r['เปิดรับ'])
    };
  });
}
function yes_(v) { return v === true || v === '' || v === undefined || /^(true|ใช่|เปิด)/i.test(String(v)); }

/* ===================== โควตาต่อโรงเรียน ===================== */
function schoolKey_(s) { return arabic_(s).toLowerCase().replace(/^\s*(โรงเรียน|ร\.\s*ร\.|รร\.?)/, '').replace(/[\s().,"'“”\-–]/g, ''); }

function used_(school, except, stu) {
  var k = schoolKey_(school), used = {}, seen = {}, apps = {}, n = 0;
  (stu || table_('STU')).rows.forEach(function (r) {
    var no = String(r['เลขที่ใบสมัคร']);
    if (!no || no === except || r['สถานะ'] === STATUS.CANCEL || schoolKey_(r['โรงเรียน']) !== k) return;
    var id = r['รหัสรายการ'], u = r['ทีม'] ? id + '|' + no + '|' + r['ทีม'] : id + '|' + (++n);
    apps[no] = 1;
    if (!seen[u]) { seen[u] = 1; used[id] = (used[id] || 0) + 1; }
  });
  return { used: used, apps: Object.keys(apps).length };
}
function quota_(d) { return used_(clean_(d.school, 120), String(d.except || '')); }

/* ===================== ตรวจข้อมูล ===================== */
function arabic_(s) { return String(s === null || s === undefined ? '' : s).replace(/[๐-๙]/g, function (c) { return String(c.charCodeAt(0) - 0x0E50); }); }
function clean_(s, max) { return arabic_(s).replace(/[\u0000-\u001F\u200B-\u200D\uFEFF<>]/g, ' ').replace(/[\s\u00A0]+/g, ' ').trim().slice(0, max || 200); }
function digits_(s) { return arabic_(s).replace(/\D/g, ''); }
function name_(s, what) {
  s = clean_(s, 90);
  if (s.split(' ')[0].length < 2 || s.indexOf(' ') < 0) throw no_('กรอกชื่อและนามสกุล' + what + 'ให้ครบ', 'invalid');
  if (/[^\u0E01-\u0E3A\u0E40-\u0E4Ea-zA-Z .'’()\-]/.test(s) || link_(s)) throw no_('ชื่อ' + what + 'มีอักขระที่ใช้ไม่ได้: ' + s, 'invalid');
  return s;
}
/* ชื่อโรงเรียนและชื่อคนถูกส่งต่อในอีเมล จึงห้ามมีลิงก์ */
function link_(s) { return /:\/\/|www\.|\.(com|net|org|info|biz|xyz|link|site|shop|online|top|app|io|co|cc|me|ly|th)(?![a-z])/i.test(s); }
function email_(s, need) {
  s = arabic_(s).replace(/[\s\u200B-\u200D\uFEFF]/g, '').toLowerCase();
  if (!s && !need) return '';
  if (!s) throw no_('กรอกอีเมลครูผู้ประสานงาน (ถ้าไม่เห็นช่องอีเมล ให้โหลดหน้านี้ใหม่)', 'invalid');
  if (s.length > 100 || !/^[a-z0-9_%+\-]+(\.[a-z0-9_%+\-]+)*@([a-z0-9]([a-z0-9\-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(s)) throw no_('อีเมลไม่ถูกต้อง: ' + s.slice(0, 60), 'invalid');
  return s;
}
function nameKey_(s) { return clean_(s, 90).replace(/\s/g, ''); }
function phone_(s) {
  var d = digits_(s);
  if (!/^0\d{8,9}$/.test(d) || (/^0[689]/.test(d) && d.length !== 10)) throw no_('เบอร์โทรศัพท์ไม่ถูกต้อง', 'invalid');
  return d;
}
function url_(s) {
  s = String(s || '').trim();
  if (!s) return '';
  if (!/^https?:\/\/[^\s<>"']+\.[^\s<>"']+$/i.test(s) || s.length > 500) throw no_('ลิงก์ไฟล์ Backing Track ไม่ถูกต้อง', 'invalid');
  return s;
}

function validate_(d) {
  var school = clean_(d.school, 100).replace(/^(โรงเรียน|ร\.\s*ร\.|รร\.?)\s*/, '');
  if (school.length < 3) throw no_('กรอกชื่อโรงเรียน', 'invalid');
  if (link_(school)) throw no_('ชื่อโรงเรียนใส่ลิงก์ไม่ได้', 'invalid');
  var people = (d.people || []).slice(0, 2).map(function (p, i) { return { name: name_(p.name, 'ผู้ประสานงาน'), phone: phone_(p.phone), email: email_(p.email, i === 0) }; });
  if (!people.length) throw no_('กรอกชื่อและเบอร์โทรศัพท์ผู้ประสานงาน', 'invalid');
  var E = {}, once = {}, one = {}, list = [];
  eventList_().forEach(function (e) { E[e.id] = e; });
  (d.events || []).forEach(function (x) {
    var e = E[x.id];
    if (!e || once[x.id]) throw no_('รายการแข่งขันไม่ถูกต้อง', 'invalid');
    once[x.id] = 1;
    var S = x.students || [], seen = {}, max = e.quota * e.size;
    if (!S.length) throw no_(e.name + ': ยังไม่มีรายชื่อนักเรียน', 'invalid');
    if (S.length > max) throw no_(e.name + ': ส่งได้ไม่เกิน ' + e.quota + (e.team ? ' ทีม' : ' คน'), 'invalid');
    if (e.team && S.length % e.size) throw no_(e.name + ': แต่ละทีมต้องมี ' + e.size + ' คน', 'invalid');
    var students = S.map(function (s, i) {
      var n = name_(s.name, 'นักเรียน'), k = nameKey_(n), g = String(Number(s.grade));
      if (seen[k]) throw no_(e.name + ': ชื่อ ' + n + ' ซ้ำกัน', 'invalid'); seen[k] = 1;
      if (one[k]) throw no_(n + ' อยู่ทั้งในรายการ' + one[k] + 'และ' + e.name + ' นักเรียนสมัครได้คนละ 1 รายการ', 'invalid'); one[k] = e.name;
      if (e.sexes.indexOf(String(s.sex)) < 0) throw no_(e.name + ': เลือกคำนำหน้าของ ' + n, 'invalid');
      if (e.grades.indexOf(g) < 0) throw no_(e.name + ': รับเฉพาะ ป.' + e.grades.join(', ป.'), 'invalid');
      return { sex: String(s.sex), name: n, grade: +g, team: e.team ? Math.floor(i / e.size) + 1 : '', track: e.id === 'singing' ? url_(s.track) : '' };
    });
    var coaches = (x.coaches || []).filter(function (c) { return clean_(c); }).slice(0, 2).map(function (c) { return name_(c, 'ครูผู้ฝึกซ้อม'); });
    if (!coaches.length) throw no_(e.name + ': กรอกชื่อครูผู้ฝึกซ้อมอย่างน้อย 1 คน', 'invalid');
    list.push({ e: e, students: students, coaches: coaches });
  });
  if (!list.length) throw no_('เลือกอย่างน้อย 1 รายการ', 'invalid');
  return { school: 'โรงเรียน' + school, people: people, list: list };
}
function checkQuota_(v, except, before, stu) {
  var u = used_(v.school, except, stu), full = [];
  v.list.forEach(function (x) {
    var n = x.students.length / x.e.size, left = Math.max(0, x.e.quota - (u.used[x.e.id] || 0));
    if (n > left) full.push(x.e.name + ' ส่งได้อีก ' + left + (x.e.team ? ' ทีม' : ' คน'));
    else if (!x.e.open && !(before && before[x.e.id])) full.push(x.e.name + ' ปิดรับแล้ว');
  });
  if (full.length) throw no_(v.school + ' ส่งเกินจำนวนที่รับ: ' + full.join(', ') + ' (นับรวมใบสมัครอื่นของโรงเรียนเดียวกัน)', 'quota', { used: u.used });
}
/* นักเรียนสมัครได้คนละ 1 รายการ นับรวมใบสมัครอื่นของโรงเรียนเดียวกันที่ไม่ได้ยกเลิก */
function checkOnce_(v, except, stu) {
  var k = schoolKey_(v.school), has = {}, L = [];
  stu.rows.forEach(function (r) {
    var no = String(r['เลขที่ใบสมัคร']);
    if (no && no !== except && r['สถานะ'] !== STATUS.CANCEL && schoolKey_(r['โรงเรียน']) === k) has[nameKey_(r['ชื่อ'] + ' ' + r['นามสกุล'])] = String(r['รายการ']);
  });
  v.list.forEach(function (x) { x.students.forEach(function (s) { var h = has[nameKey_(s.name)]; if (h) L.push(s.name + ' (' + h + ')'); }); });
  if (L.length) throw no_('นักเรียนสมัครได้คนละ 1 รายการ ชื่อนี้มีในใบสมัครอื่นของ' + v.school + 'แล้ว: ' + L.join(', ') + ' ถ้าเป็นคนละคนที่ชื่อและนามสกุลตรงกัน กรุณาโทร ' + settings_().phone, 'once');
}

/* ===================== ส่ง ดู แก้ไข ===================== */
function locked_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw no_('มีผู้ส่งใบสมัครพร้อมกันหลายคน กรุณากดส่งอีกครั้ง', 'busy');
  try { var r = fn(); SpreadsheetApp.flush(); return r; } finally { lock.releaseLock(); }
}

function submit_(d) {
  mustOpen_(settings_());
  var v = validate_(d), nonce = clean_(d.nonce, 40);
  var out = locked_(function () {
    var t = table_('APP'), stu = table_('STU');
    var dup = nonce && t.rows.filter(function (r) { return r['รหัสการส่ง'] === nonce; })[0];
    if (dup) return { app: readApp_(dup['เลขที่ใบสมัคร'], t, stu) };
    checkQuota_(v, '', null, stu);
    checkOnce_(v, '', stu);
    var P = PropertiesService.getScriptProperties(), max = Number(P.getProperty('seq')) || 0;
    t.rows.forEach(function (r) { var m = String(r['เลขที่ใบสมัคร']).match(/(\d+)$/); if (m) max = Math.max(max, +m[1]); });
    var no = PREFIX + ('00' + (max + 1)).slice(-Math.max(3, String(max + 1).length)), at = now_();
    P.setProperty('seq', String(max + 1));
    append_(t, [appRow_(no, v, { 'วันเวลาที่ส่ง': at, 'แก้ไขล่าสุด': at, 'สถานะ': STATUS.NEW, 'แก้ไขครั้งที่': 0, 'รหัสการส่ง': nonce })]);
    append_(stu, stuRows_(no, v, STATUS.NEW));
    log_('ส่งใบสมัคร', no, v.list.length + ' รายการ');
    return { app: readApp_(no, t, stu) };
  });
  out.mail = mail_(out.app);
  return out;
}

function appRow_(no, v, more) {
  var o = {
    'เลขที่ใบสมัคร': no, 'โรงเรียน': v.school, 'ผู้ประสานงาน 1': v.people[0].name, 'เบอร์โทร 1': "'" + v.people[0].phone, 'อีเมล 1': v.people[0].email,
    'ผู้ประสานงาน 2': v.people[1] ? v.people[1].name : '', 'เบอร์โทร 2': v.people[1] ? "'" + v.people[1].phone : '', 'อีเมล 2': v.people[1] ? v.people[1].email : '',
    'จำนวนรายการ': v.list.length, 'จำนวนนักเรียน': v.list.reduce(function (n, x) { return n + x.students.length; }, 0),
    'รายการที่สมัคร': v.list.map(function (x) { return x.e.name; }).join(', ')
  };
  for (var k in more) o[k] = more[k];
  return o;
}
function stuRows_(no, v, status) {
  var out = [];
  v.list.forEach(function (x) {
    x.students.forEach(function (s, i) {
      var p = s.name.indexOf(' ');
      out.push({
        'เลขที่ใบสมัคร': no, 'โรงเรียน': v.school, 'รหัสรายการ': x.e.id, 'รายการ': x.e.name, 'ทีม': s.team, 'ลำดับ': i + 1, 'คำนำหน้า': s.sex,
        'ชื่อ': s.name.slice(0, p), 'นามสกุล': s.name.slice(p + 1), 'ชั้น': 'ป.' + s.grade, 'ครูผู้ฝึกซ้อม 1': x.coaches[0], 'ครูผู้ฝึกซ้อม 2': x.coaches[1] || '',
        'ลิงก์ Backing Track': s.track, 'สถานะ': status
      });
    });
  });
  return out;
}

/** ใบสมัครอ่านจากแถวในชีตเสมอ ถ้าเจ้าหน้าที่แก้ตัวสะกดในชีต เว็บจะแสดงตามที่แก้ (ส่ง app, stu ที่อ่านไว้แล้วมาด้วยได้ จะได้ไม่ต้องอ่านซ้ำ) */
function readApp_(no, app, stu) {
  app = app || table_('APP'); stu = stu || table_('STU');
  var a = app.rows.filter(function (r) { return r['เลขที่ใบสมัคร'] === no; })[0];
  if (!a) return null;
  var order = {}, by = {};
  EVENTS.forEach(function (e, i) { order[e[0]] = i; });
  stu.rows.forEach(function (r) { if (r['เลขที่ใบสมัคร'] === no) (by[r['รหัสรายการ']] = by[r['รหัสรายการ']] || []).push(r); });
  return {
    no: no, school: String(a['โรงเรียน']), status: String(a['สถานะ'] || STATUS.NEW), rev: Number(a['แก้ไขครั้งที่']) || 0,
    sentAt: stamp_(a['วันเวลาที่ส่ง']), updatedAt: stamp_(a['แก้ไขล่าสุด']),
    people: [1, 2].map(function (i) { return { name: String(a['ผู้ประสานงาน ' + i] || ''), phone: phoneCell_(a['เบอร์โทร ' + i]), email: String(a['อีเมล ' + i] || '').trim() }; }).filter(function (p) { return p.name; }),
    events: Object.keys(by).sort(function (x, y) { return order[x] - order[y]; }).map(function (id) {
      var L = by[id].sort(function (x, y) { return x['ลำดับ'] - y['ลำดับ']; });
      return {
        id: id, coaches: [L[0]['ครูผู้ฝึกซ้อม 1'], L[0]['ครูผู้ฝึกซ้อม 2']].filter(String).map(String),
        students: L.map(function (r) {
          var s = { sex: String(r['คำนำหน้า']), name: (r['ชื่อ'] + ' ' + r['นามสกุล']).trim(), grade: Number(digits_(r['ชั้น'])), team: Number(r['ทีม']) || 0 };
          if (id === 'singing') s.track = String(r['ลิงก์ Backing Track'] || '');
          return s;
        })
      };
    })
  };
}
function stamp_(v) { return Object.prototype.toString.call(v) === '[object Date]' ? v.toISOString() : String(v || ''); }
function phoneCell_(v) { var d = digits_(v); return d.length === 9 && /^[689]/.test(d) ? '0' + d : d.length === 8 ? '0' + d : d; }   // เผื่อเลข 0 หน้าหายเพราะมีคนพิมพ์ทับในชีต

function guard_(key, max) {
  var c = CacheService.getScriptCache(), n = Number(c.get('try:' + key)) || 0;
  if (n >= max) throw no_('ลองหลายครั้งเกินไป กรุณารอ 10 นาทีแล้วลองใหม่', 'auth');
  return function () { c.put('try:' + key, String(n + 1), 600); };
}
function auth_(d) {
  var no = clean_(d.no, 20).toUpperCase(), ph = digits_(d.phone), miss = guard_(no, 8);
  var t = table_('APP'), a = t.rows.filter(function (r) { return r['เลขที่ใบสมัคร'] === no; })[0];
  if (!a || !ph || [phoneCell_(a['เบอร์โทร 1']), phoneCell_(a['เบอร์โทร 2'])].indexOf(ph) < 0) {
    miss(); throw no_('ไม่พบใบสมัครนี้ ตรวจเลขที่ใบสมัครและเบอร์โทรศัพท์อีกครั้ง', 'auth');
  }
  return { no: no, row: a, table: t };
}
function login_(d) {
  var a = auth_(d);
  return { app: readApp_(a.no, a.table), canEdit: state_(settings_()) === 'open' && a.row['สถานะ'] !== STATUS.CANCEL };
}

function update_(d) {
  mustOpen_(settings_());
  var v = validate_(d), nonce = clean_(d.nonce, 40);
  var out = locked_(function () {
    var a = auth_(d), rev = Number(a.row['แก้ไขครั้งที่']) || 0;
    if (nonce && a.row['รหัสการส่ง'] === nonce) return { app: readApp_(a.no, a.table) };          // ส่งซ้ำเพราะเน็ตหลุด
    if (a.row['สถานะ'] === STATUS.CANCEL) throw no_('ใบสมัครนี้ถูกยกเลิกแล้ว กรุณาติดต่อเจ้าหน้าที่', 'closed');
    if (Number(d.rev) !== rev) throw no_('ใบสมัครนี้ถูกแก้ไขจากเครื่องอื่นแล้ว กรุณาเปิดใบสมัครใหม่อีกครั้งก่อนแก้ไข', 'conflict');
    var stu = table_('STU'), mine = stu.rows.filter(function (r) { return r['เลขที่ใบสมัคร'] === a.no; }), before = {};
    mine.forEach(function (r) { before[r['รหัสรายการ']] = 1; });
    checkQuota_(v, a.no, before, stu);
    checkOnce_(v, a.no, stu);
    write_(a.table, a.row, appRow_(a.no, v, { 'แก้ไขล่าสุด': now_(), 'แก้ไขครั้งที่': rev + 1, 'รหัสการส่ง': nonce }));
    var next = stuRows_(a.no, v, a.row['สถานะ'] || STATUS.NEW), extra = next.slice(mine.length);
    mine.forEach(function (r, i) { if (next[i]) write_(stu, r, next[i]); });                // ทับแถวเดิม เพื่อไม่ให้คอลัมน์ที่เจ้าหน้าที่เพิ่มเองหาย
    mine.slice(next.length).sort(function (x, y) { return y._row - x._row; }).forEach(function (r) { stu.sh.deleteRow(r._row); stu.rows.splice(stu.rows.indexOf(r), 1); });
    append_(stu, extra);
    log_('แก้ไขใบสมัคร', a.no, 'ครั้งที่ ' + (rev + 1));
    return { app: readApp_(a.no, a.table, stu) };
  });
  out.mail = mail_(out.app);
  return out;
}

function track_(d) {
  var s = settings_();
  if (now_() > s.trackCloseAt) throw no_('หมดเวลาส่งลิงก์ Backing Track แล้ว กรุณาโทร ' + s.phone, 'closed');
  var url = url_(d.url);
  if (!url) throw no_('วางลิงก์ไฟล์ก่อนกดบันทึก', 'invalid');
  return locked_(function () {
    var a = auth_(d), stu = table_('STU');
    if (a.row['สถานะ'] === STATUS.CANCEL) throw no_('ใบสมัครนี้ถูกยกเลิกแล้ว กรุณาติดต่อเจ้าหน้าที่', 'closed');
    var L = stu.rows.filter(function (r) { return r['เลขที่ใบสมัคร'] === a.no && r['รหัสรายการ'] === 'singing'; }).sort(function (x, y) { return x['ลำดับ'] - y['ลำดับ']; });
    var r = L[Number(d.index)];
    if (!r) throw no_('ไม่พบผู้แข่งขันขับร้องเพลงสากลในใบสมัครนี้', 'invalid');
    write_(stu, r, { 'ลิงก์ Backing Track': url });
    log_('ส่งลิงก์ Backing Track', a.no, 'คนที่ ' + (Number(d.index) + 1));
    return { app: readApp_(a.no, a.table, stu) };
  });
}

function find_(d) {
  var ph = digits_(d.phone), k = schoolKey_(clean_(d.school, 120)), miss = guard_('find' + ph, 10);
  var L = table_('APP').rows.filter(function (r) { return ph && k && schoolKey_(r['โรงเรียน']) === k && [phoneCell_(r['เบอร์โทร 1']), phoneCell_(r['เบอร์โทร 2'])].indexOf(ph) >= 0; });
  if (!L.length) { miss(); throw no_('ไม่พบใบสมัครที่ชื่อโรงเรียนและเบอร์โทรศัพท์ตรงกัน ลองตรวจตัวสะกดชื่อโรงเรียนอีกครั้ง', 'auth'); }
  return { list: L.map(function (r) { return { no: r['เลขที่ใบสมัคร'], sentAt: stamp_(r['วันเวลาที่ส่ง']) }; }) };
}

/* ===================== หน้าเจ้าหน้าที่ ===================== */
function staff_(d) {
  var miss = guard_('staff', 20), s = settings_();
  if (!s.code || clean_(d.code, 40).toUpperCase() !== s.code.toUpperCase()) { miss(); throw no_('รหัสเจ้าหน้าที่ไม่ถูกต้อง', 'auth'); }
  var app = table_('APP'), stu = table_('STU');
  return {
    at: now_().toISOString(), state: state_(s), closeAt: iso_(s.closeAt),
    apps: app.rows.filter(function (r) { return r['เลขที่ใบสมัคร']; }).map(function (r) { var a = readApp_(r['เลขที่ใบสมัคร'], app, stu); a.note = String(r['หมายเหตุเจ้าหน้าที่'] || ''); a.mail = String(r['อีเมลยืนยัน'] || ''); return a; })
  };
}

/* ===================== คำตอบจากหน้า review.html (ช่วงตรวจเว็บก่อนเปิดรับ) ===================== */
function review_(d) {
  var c = CacheService.getScriptCache(), key = 'rv:' + clean_(d.nonce, 40), sent = c.get(key), who = clean_(d.name, 90), hit = guard_('review', 40);
  if (sent) return JSON.parse(sent);                    // ส่งซ้ำเพราะเน็ตหลุด
  var L = (Array.isArray(d.answers) ? d.answers : []).slice(0, 40).map(function (x) {
    var v = clean_(x.v, 200), more = clean_(x.c, 2000);
    return { 'ผู้ตอบ': who, 'ข้อ': Number(x.no) || '', 'เรื่อง': clean_(x.t, 150), 'คำตอบ': v, 'รายละเอียดเพิ่มเติม': more, 'เทียบกับเว็บ': !v ? 'ความเห็น' : x.same === true ? 'ตามเว็บ' : 'ต้องปรับเว็บ' };
  }).filter(function (r) { return r['เรื่อง'] && (r['คำตอบ'] || r['รายละเอียดเพิ่มเติม']); });
  if (who.length < 2) throw no_('กรอกชื่อผู้ตอบ', 'invalid');
  if (!L.length) throw no_('ยังไม่ได้เลือกคำตอบ', 'invalid');
  hit();
  return locked_(function () {
    if (!SpreadsheetApp.getActive().getSheetByName(TAB.REVIEW)) reviewTab_();
    var at = now_(), out = { n: L.length, at: at.toISOString() };
    append_(table_('REVIEW'), L.map(function (r) {
      for (var k in r) if (typeof r[k] === 'string' && r[k]) r[k] = "'" + r[k];      // ชีตภาษาไทยแปลง "ศุกร์ 15 ม.ค. 2570" เป็นวันที่ ค.ศ. 2570 เอง จึงต้องบังคับให้เป็นข้อความ
      r['วันเวลา'] = at; return r;
    }));
    c.put(key, JSON.stringify(out), 21600);
    return out;
  });
}
function reviewTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.insertSheet(TAB.REVIEW, ss.getSheets().length), n = HEAD.REVIEW.length, max = sh.getMaxRows() - 1;
  sh.getRange(1, 1, 1, n).setValues([HEAD.REVIEW]);
  head_(sh, n);
  sh.getRange(2, 1, max, n).setWrap(true).setVerticalAlignment('top');
  sh.getRange(2, 1, max, 1).setNumberFormat('d/m/yyyy hh:mm').setHorizontalAlignment('left');
  sh.getRange(2, 3, max, 1).setHorizontalAlignment('center');
  widths_(sh, [130, 190, 50, 330, 250, 350, 120]);
  sh.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('ต้องปรับเว็บ').setBackground('#ffe3b3').setBold(true).setRanges([sh.getRange(2, n, max, 1)]).build()]);
}

/* ===================== อ่านและเขียนชีต (อ้างตามชื่อหัวคอลัมน์) ===================== */
function table_(key) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB[key]);
  if (!sh) throw new Error('ไม่พบแท็บ ' + TAB[key] + ' ให้รันฟังก์ชัน setup ก่อน');
  var v = sh.getDataRange().getValues(), head = (v[0] || []).map(function (h) { return String(h).trim(); });
  return {
    sh: sh, head: head,
    rows: v.slice(1).map(function (r, i) { var o = { _row: i + 2 }; head.forEach(function (h, c) { if (h) o[h] = r[c]; }); return o; }).filter(function (o) { return head.some(function (h) { return h && o[h] !== '' && o[h] !== undefined; }); })
  };
}
function safe_(v) { return typeof v === 'string' && /^[=+@]|^-./.test(v) ? "'" + v : v; }        // กันข้อความที่ขึ้นต้นเหมือนสูตร
function append_(t, list) {
  if (!list.length) return;
  var at = t.sh.getLastRow() + 1, max = t.sh.getMaxRows(), short = at - 1 + list.length - max;
  if (short > 0) t.sh.insertRowsAfter(max, short + 200);
  t.sh.getRange(at, 1, list.length, t.head.length).setValues(list.map(function (o) { return t.head.map(function (h) { return o[h] === undefined ? '' : safe_(o[h]); }); }));
  list.forEach(function (o, i) { o._row = at + i; t.rows.push(o); });
}
/* เขียนทับเฉพาะช่วงคอลัมน์ของระบบ คอลัมน์ที่เจ้าหน้าที่เพิ่มต่อท้ายไม่ถูกแตะ */
function write_(t, row, o) {
  var at = t.head.map(function (h, i) { return h && o[h] !== undefined ? i : -1; }).filter(function (i) { return i >= 0; }), a = at[0], b = at[at.length - 1];
  var line = t.head.slice(a, b + 1).map(function (h) { var v = o[h] === undefined ? row[h] : o[h]; return v === undefined ? '' : /^เบอร์โทร/.test(h) && v !== '' && String(v).charAt(0) !== "'" ? "'" + v : safe_(v); });
  t.sh.getRange(row._row, a + 1, 1, line.length).setValues([line]);
  for (var k in o) row[k] = o[k];
}
function log_(what, no, detail) {          // บันทึกไม่ได้ต้องไม่ทำให้การส่งใบสมัครล้ม
  try { SpreadsheetApp.getActive().getSheetByName(TAB.LOG).appendRow([now_(), what, no, detail]); } catch (x) { console.error(String(x)); }
}

/* ===================== เมนูและการติดตั้ง ===================== */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('พรตนิทรรศ 69')
    .addItem('ดูลิงก์เว็บและรหัสเจ้าหน้าที่', 'showLinks')
    .addItem('อีเมลยืนยันการสมัคร', 'askMail')
    .addSeparator()
    .addItem('ลบใบสมัครทดสอบ (โรงเรียนทดสอบ)', 'askClearTests')
    .addItem('ติดตั้งหรือซ่อมแท็บ', 'setup')
    .addToUi();
}
function showLinks() {
  SpreadsheetApp.getUi().alert('ลิงก์รับสมัคร: ' + SITE + '\n\nหน้าเจ้าหน้าที่: ' + SITE + 'staff.html\nรหัสเจ้าหน้าที่: ' + settings_().code);
}

/** เปลี่ยนสถานะในแท็บใบสมัคร แล้วให้แท็บผู้แข่งขันเปลี่ยนตาม (ใบที่ยกเลิกจะไม่ถูกนับ) */
function onEdit(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet(), name = sh.getName();
  if (name === TAB.SET || name === TAB.EVENT || name === TAB.SCHOOL) { CacheService.getScriptCache().remove('info'); return; }
  if (name !== TAB.APP) return;
  var t = table_('APP'), c = t.head.indexOf('สถานะ') + 1, r1 = e.range.getRow(), r2 = r1 + e.range.getNumRows() - 1;
  if (e.range.getColumn() > c || e.range.getColumn() + e.range.getNumColumns() - 1 < c) return;
  var m = {};
  t.rows.forEach(function (r) { if (r._row >= r1 && r._row <= r2) m[r['เลขที่ใบสมัคร']] = r['สถานะ']; });
  var s = table_('STU'), sc = s.head.indexOf('สถานะ') + 1;
  s.rows.forEach(function (r) { if (m[r['เลขที่ใบสมัคร']] !== undefined) s.sh.getRange(r._row, sc).setValue(m[r['เลขที่ใบสมัคร']]); });
}

/** ลบเฉพาะใบสมัครที่ชื่อโรงเรียนขึ้นต้นด้วย "โรงเรียนทดสอบ" (เมนูจะบอกรายชื่อก่อนลบ) */
function isTest_(r) { return /^โรงเรียนทดสอบ/.test(String(r['โรงเรียน'])); }
function askClearTests() {
  var ui = SpreadsheetApp.getUi(), L = table_('APP').rows.filter(isTest_);
  if (!L.length) { ui.alert('ไม่มีใบสมัครทดสอบในชีตนี้'); return; }
  var list = L.slice(0, 15).map(function (r) { return r['เลขที่ใบสมัคร'] + '  ' + r['โรงเรียน']; }).join('\n') + (L.length > 15 ? '\nและอีก ' + (L.length - 15) + ' ใบ' : '');
  if (ui.alert('ลบใบสมัครทดสอบ ' + L.length + ' ใบ', list + '\n\nใบสมัครของโรงเรียนอื่นไม่ถูกลบ', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  ui.alert('ลบใบสมัครทดสอบแล้ว ' + clearTests() + ' ใบ');
}
function clearTests() {
  var no = {}, n = 0;
  ['APP', 'STU'].forEach(function (k) {
    var t = table_(k);
    t.rows.filter(isTest_).reverse().forEach(function (r) {
      no[r['เลขที่ใบสมัคร']] = 1; if (k === 'APP') n++;
      t.sh.deleteRow(r._row);
    });
  });
  var log = table_('LOG');
  log.rows.slice().reverse().forEach(function (r) { if (no[r['เลขที่ใบสมัคร']]) log.sh.deleteRow(r._row); });
  if (!table_('APP').rows.length) PropertiesService.getScriptProperties().deleteProperty('seq');
  return n;
}

/** ติดตั้งครั้งแรก รันซ้ำได้ ไม่ทับข้อมูลเดิม */
function setup() {
  var ss = SpreadsheetApp.getActive(), made = {};
  ss.setSpreadsheetTimeZone('Asia/Bangkok');
  ss.setSpreadsheetLocale('th_TH');          // พิมพ์วันที่แบบ วัน/เดือน/ปี ได้ถูกต้อง
  ['SET', 'EVENT', 'APP', 'STU', 'SUM', 'SCHOOL', 'LOG'].forEach(function (k) {
    var sh = ss.getSheetByName(TAB[k]);
    if (!sh) { sh = ss.insertSheet(TAB[k]); made[k] = true; }
    if (k === 'SUM') return;
    if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, HEAD[k].length).setValues([HEAD[k]]);
    else addColumns_(sh, k);
    head_(sh, HEAD[k].length);
  });

  if (made.SET) {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = '';
    for (var i = 0; i < 8; i++) code += A.charAt(Math.floor(Math.random() * A.length));
    var s = ss.getSheetByName(TAB.SET);
    s.getRange(2, 1, 7, 3).setValues([
      ['สถานะรับสมัคร', 'เปิดรับ', 'เปิดรับ / ยังไม่เปิด / ปิดรับ (เมื่อเลยวันปิดรับ ระบบปิดให้เอง)'],
      ['ปิดรับสมัคร', new Date('2027-01-20T23:59:00+07:00'), 'วัน/เดือน/ปี ค.ศ. เวลา (2027 = พ.ศ. 2570)'],
      ['ปิดรับลิงก์ Backing Track', new Date('2027-01-20T23:59:00+07:00'), 'เฉพาะรายการขับร้องเพลงสากล'],
      ['โทรศัพท์ติดต่อ', "'0-2326-4050", 'แสดงบนเว็บทุกจุดที่ให้ติดต่อ'],
      ['ข้อความประกาศ', '', 'แสดงบนหน้าแรกของเว็บ เว้นว่างได้ (ช่วงที่ยังไม่เปิดหรือปิดรับแล้ว จะแสดงแทนฟอร์มด้วย)'],
      ['รหัสเจ้าหน้าที่', code, 'ใช้เข้าหน้า staff.html เปลี่ยนได้ ห้ามเผยแพร่'],
      ['ลิงก์เว็บ', SITE, 'ลิงก์สำหรับประชาสัมพันธ์']
    ]);
    s.getRange(3, 2, 2, 1).setNumberFormat('d/m/yyyy hh:mm').setHorizontalAlignment('left');
    list_(s.getRange(2, 2), ['เปิดรับ', 'ยังไม่เปิด', 'ปิดรับ']);
    widths_(s, [230, 330, 430]);
  }
  if (made.EVENT) {
    var ev = ss.getSheetByName(TAB.EVENT);
    ev.getRange(2, 1, EVENTS.length, HEAD.EVENT.length).setNumberFormat('@').setValues(EVENTS.map(function (e, i) {
      return [e[0], i + 1, e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], true].map(function (x) { return typeof x === 'number' ? String(x) : x; });
    }));
    ev.getRange(2, 13, EVENTS.length, 1).setNumberFormat('General').insertCheckboxes().check();
    widths_(ev, [80, 60, 190, 220, 70, 80, 110, 90, 120, 180, 140, 210, 70]);
  }
  if (made.APP) {
    var ap = ss.getSheetByName(TAB.APP);
    ap.getRange(2, 2, ap.getMaxRows() - 1, 2).setNumberFormat('d/m/yyyy hh:mm');
    list_(ap.getRange(2, HEAD.APP.indexOf('สถานะ') + 1, ap.getMaxRows() - 1, 1), [STATUS.NEW, STATUS.CHECKED, STATUS.CANCEL]);
    widths_(ap, [110, 130, 130, 230, 190, 110, 220, 190, 110, 220, 90, 100, 300, 140, 190, 200, 90, 90]);
    ap.hideColumns(HEAD.APP.indexOf('รหัสการส่ง') + 1);
  }
  if (made.STU) {
    var st = ss.getSheetByName(TAB.STU);
    widths_(st, [110, 230, 90, 210, 50, 60, 80, 140, 160, 60, 190, 190, 220, 130]);
    st.hideColumns(3);
  }
  if (made.SCHOOL) { var sc = ss.getSheetByName(TAB.SCHOOL); widths_(sc, [320, 300]); sc.getRange(1, 1).setNote('ใส่ชื่อโรงเรียนในเขตพื้นที่บริการ แล้วเว็บจะแนะนำชื่อขณะพิมพ์ ช่วยให้สะกดตรงกัน'); }
  if (made.LOG) { var lg = ss.getSheetByName(TAB.LOG); lg.getRange(2, 1, lg.getMaxRows() - 1, 1).setNumberFormat('d/m/yyyy hh:mm'); widths_(lg, [130, 190, 120, 260]); }
  summary_(ss.getSheetByName(TAB.SUM));      // มีแต่สูตร เขียนใหม่ได้ทุกครั้ง
  ss.getSheets().forEach(function (sh) { if (/^(Sheet1|ชีต1|แผ่น1)$/.test(sh.getName()) && sh.getLastRow() === 0) ss.deleteSheet(sh); });
  CacheService.getScriptCache().remove('info');
}

/* แท็บเดิมที่ยังไม่มีคอลัมน์ใหม่ แทรกคอลัมน์ให้ตรงตำแหน่งโดยข้อมูลเดิมไม่ขยับข้ามหัวข้อ */
function addColumns_(sh, key) {
  HEAD[key].forEach(function (h, i) {
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (x) { return String(x).trim(); });
    if (head.indexOf(h) >= 0) return;
    var at = i ? head.indexOf(HEAD[key][i - 1]) + 1 : 0;
    if (!at) at = sh.getLastColumn();
    sh.insertColumnAfter(at);
    sh.getRange(1, at + 1, sh.getMaxRows(), 1).clearDataValidations().setNumberFormat('General');       // คอลัมน์ใหม่รับรายการให้เลือกมาจากคอลัมน์ซ้าย ต้องล้างก่อน
    sh.getRange(1, at + 1).setValue(h);
    sh.setColumnWidth(at + 1, /^อีเมล/.test(h) ? 210 : 140);
  });
}

/* COUNTUNIQUE นับ #N/A ของ FILTER ที่ไม่พบแถวเป็น 1 จึงต้องดูจำนวนนักเรียนก่อน */
function summary_(sh) {
  var ref = function (key) {                 // ตำแหน่งคอลัมน์อ่านจากหัวคอลัมน์จริง เผื่อมีการเพิ่มหรือสลับคอลัมน์
    var head = table_(key).head;
    return function (h) { var i = head.indexOf(h) + 1, c = ''; for (; i > 0; i = Math.floor((i - 1) / 26)) c = String.fromCharCode(65 + (i - 1) % 26) + c; return "'" + TAB[key] + "'!" + c + '2:' + c; };
  };
  var A = ref('APP'), S = ref('STU'), n = EVENTS.length, h = 4, on = S('สถานะ') + '<>"' + STATUS.CANCEL + '"', live = ',"<>' + STATUS.CANCEL + '")';
  sh.getRange(1, 1).setValue('สรุปการสมัครแข่งขัน พรตนิทรรศ 69').setFontSize(16).setFontWeight('bold').setFontColor('#3a1d5c');
  sh.getRange(2, 1, 1, 6).setValues([['ใบสมัคร', '=COUNTIFS(' + A('เลขที่ใบสมัคร') + ',"PN*",' + A('สถานะ') + live, 'โรงเรียน', '=IF(F2=0,0,COUNTUNIQUE(FILTER(' + S('โรงเรียน') + ',' + S('เลขที่ใบสมัคร') + '<>"",' + on + ')))', 'นักเรียน', '=COUNTIFS(' + S('เลขที่ใบสมัคร') + ',"PN*",' + S('สถานะ') + live]]);
  sh.getRange(h, 1, 1, 6).setValues([['ลำดับ', 'รายการ', 'จำนวนโรงเรียน', 'จำนวนนักเรียน', 'จำนวนทีม', 'ครูผู้ประสานงาน']]);
  head_(sh, 6, h);
  sh.getRange(h + 1, 1, n, 6).setValues(EVENTS.map(function (e, i) {
    var f = S('รหัสรายการ') + '="' + e[0] + '",' + on, some = '=IF(D' + (h + 1 + i) + '=0,0,COUNTUNIQUE(FILTER(';
    return [i + 1, e[2], some + S('โรงเรียน') + ',' + f + ')))', '=COUNTIFS(' + S('รหัสรายการ') + ',"' + e[0] + '",' + S('สถานะ') + live,
      e[3] === 'ทีม' ? some + S('เลขที่ใบสมัคร') + '&"-"&' + S('ทีม') + ',' + f + ')))' : '', "='" + TAB.EVENT + "'!L" + (i + 2)];
  }));
  widths_(sh, [90, 260, 130, 190, 200, 230]);
}
function head_(sh, n, row) {
  row = row || 1;
  sh.getRange(row, 1, 1, n).setFontWeight('bold').setBackground('#3a1d5c').setFontColor('#ffffff').setVerticalAlignment('middle');
  sh.setFrozenRows(row);
}
function list_(range, values) { range.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build()); }
function widths_(sh, w) { w.forEach(function (x, i) { sh.setColumnWidth(i + 1, x); }); }

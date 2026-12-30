/* ทดสอบโค้ดใน apps-script ด้วยข้อมูลสมมติ : node dev/run-tests.js */
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const makeGas = require('./gas-mock.js');
const code = ['Code', 'Mail', 'PdfData'].map(n => fs.readFileSync(path.join(root, 'apps-script/' + n + '.gs'), 'utf8')).join('\n');
global.window = {}; eval(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8')); const D = window.PROT_DATA;

function boot(now, state = {}) {
  const env = makeGas(state), names = Object.keys(env);
  const g = new Function(...names, '__now', 'console', code + '\nnow_ = function () { return new Date(__now.t); };\nreturn { route_, setup, doGet, doPost, onEdit, clearTests, askClearTests, EVENTS, HEAD, FORMAL, CONTEST, MAIL, date_, iso_, schoolKey_, summary_, askMail, link_, shape_, pdf_ };')(...names.map(n => env[n]), now, { error: m => { boot.err = m; } });
  g.setup();
  const tab = n => { const [h, ...r] = state.sheets[n]; return r.map(x => Object.fromEntries(h.map((k, i) => [k, x[i] === undefined ? '' : x[i]]))); };
  return { g, env, state, tab, call: (a, d) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify({ action: a, data: d }) } }).text), code: tab('ตั้งค่า').find(r => r['รายการ'] === 'รหัสเจ้าหน้าที่')['ค่า'] };
}
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('ไม่ผ่าน:', m, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
const S = (name, grade = 5, sex = 'ด.ช.', more) => Object.assign({ sex, name, grade }, more);
const app = (o = {}) => Object.assign({ nonce: 'n' + Math.random(), school: 'โรงเรียนทดสอบหนึ่ง', people: [{ name: 'นางสาวสมใจ รักเรียน', phone: '081-234-5678', email: 'somjai@example.com' }], events: [{ id: 'thai', students: [S('สมชาย ใจดี'), S('สมหญิง ดีงาม', 6, 'ด.ญ.')], coaches: ['นายครู ขยันสอน'] }] }, o);
const T0 = { t: Date.parse('2027-01-05T10:00:00+07:00') };

/* ---- ข้อมูลตั้งต้นตรงกันระหว่างเว็บกับหลังบ้าน ---- */
{
  const { g } = boot({ ...T0 }), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(html.includes('รับสมัครถึงวันพุธที่ 20 มกราคม 2570'), 'วันปิดรับในหน้าแรกก่อนโหลดสคริปต์');
  ok(g.EVENTS.length === 12 && D.events.length === 12, 'มี 12 รายการ');
  D.events.forEach((e, i) => {
    const x = g.EVENTS[i], G = D.groups.find(q => q.id === e.group).name;
    ok(JSON.stringify([e.id, G, e.name, e.type === 'team' ? 'ทีม' : 'เดี่ยว', e.size, e.quota, e.grades.join(','), e.sexes.join(','), e.place, e.time, e.coord]) === JSON.stringify(x), 'ข้อมูลรายการตรงกัน ' + e.id, x);
  });
}
/* ---- info ---- */
{
  const now = { ...T0 }, A = boot(now), r = A.call('info');
  ok(r.ok && r.state === 'open' && r.events.length === 12, 'info เปิดรับ', r);
  ok(r.closeAt === '2027-01-20T23:59:59+07:00' && r.trackCloseAt === '2027-01-20T23:59:59+07:00' && D.closeAt === r.closeAt && D.trackCloseAt === r.trackCloseAt, 'วันปิดรับ', [r.closeAt, r.trackCloseAt]);
  ok(!JSON.stringify(r).includes(A.code), 'info ไม่มีรหัสเจ้าหน้าที่');
  ok(JSON.parse(A.g.doGet({ parameter: { api: 'info' } }).text).ok, 'GET info');
  ok(A.g.doGet({}).text.includes('github.io'), 'GET เปล่าพาไปเว็บ');
  ok(A.call('zzz').code === 'invalid' && JSON.parse(A.g.doPost({ postData: { contents: '{bad' } }).text).ok === false, 'คำสั่งแปลกถูกปฏิเสธ');
  const row = A.state.sheets['รายการแข่งขัน'][1]; row[9] = 'ห้อง 999'; row[10] = '10.00 น.'; row[12] = false; A.env.clearCache();
  const e = A.call('info').events[0]; ok(e.place === 'ห้อง 999' && e.time === '10.00 น.' && e.open === false, 'แก้ชีตแล้วเว็บเปลี่ยนตาม', e);
  const d = A.g.date_, iso = A.g.iso_;
  ok(iso(d('15/1/2570')) === '2027-01-15T23:59:59+07:00', 'วันที่ พ.ศ. แบบข้อความ'); ok(iso(d('15/01/2027 16:30')) === '2027-01-15T16:30:59+07:00', 'วันที่ ค.ศ. มีเวลา');
  ok(iso(d(new Date('2570-01-15T00:00:00+07:00'))) === '2027-01-15T23:59:59+07:00', 'พิมพ์ปี พ.ศ. เป็นวันที่', iso(d(new Date('2570-01-15T00:00:00+07:00'))));
}
/* ---- ส่งใบสมัคร ---- */
{
  const now = { ...T0 }, A = boot(now), a = app(), r = A.call('submit', a);
  ok(r.ok && r.app.no === 'PN69-001', 'เลขที่ใบแรก', r);
  ok(r.app.events[0].students[1].name === 'สมหญิง ดีงาม' && r.app.people[0].phone === '0812345678', 'อ่านกลับครบ', r.app);
  const s = A.tab('ผู้แข่งขัน'); ok(s.length === 2 && s[0]['ชื่อ'] === 'สมชาย' && s[0]['นามสกุล'] === 'ใจดี' && s[0]['ชั้น'] === 'ป.5' && s[0]['ครูผู้ฝึกซ้อม 1'] === 'นายครู ขยันสอน', 'แถวผู้แข่งขัน', s[0]);
  const p = A.tab('ใบสมัคร')[0]; ok(p['เบอร์โทร 1'] === '0812345678' && p['จำนวนนักเรียน'] === 2 && p['สถานะ'] === 'ได้รับใบสมัครแล้ว', 'แถวใบสมัคร', p);
  ok(A.call('submit', a).app.no === 'PN69-001' && A.tab('ใบสมัคร').length === 1, 'กดส่งซ้ำไม่เกิดใบใหม่');
  const two = A.call('submit', app({ events: [{ id: 'thai', students: [S('ก้อง เกียรติ'), S('ขวัญ ข้าว')], coaches: ['ครู ดี'] }] }));
  ok(two.code === 'quota' && /อีก 1 คน/.test(two.error) && two.used.thai === 2, 'เกินโควตาข้ามใบ', two);
  ok(A.call('submit', app({ school: 'รร. ทดสอบ หนึ่ง', events: [{ id: 'thai', students: [S('ก้อง เกียรติ'), S('ขวัญ ข้าว')], coaches: ['ครู ดี'] }] })).code === 'quota', 'ชื่อโรงเรียนเขียนต่างกันเล็กน้อยยังนับรวม');
  ok(A.call('submit', app({ events: [{ id: 'thai', students: [S('ก้อง เกียรติ')], coaches: ['ครู ดี'] }] })).app.no === 'PN69-002', 'ส่งเพิ่มพอดีโควตา');
  const q = A.call('quota', { school: 'ทดสอบหนึ่ง' }); ok(q.used.thai === 3 && q.apps === 2, 'quota นับถูก', q);
  ok(A.call('quota', { school: 'ทดสอบหนึ่ง', except: 'PN69-002' }).used.thai === 2, 'quota ไม่นับใบที่กำลังแก้');
  ok(A.call('submit', app({ school: 'ทดสอบสอง' })).ok, 'โรงเรียนอื่นไม่กระทบ');
  const one = A.call('submit', app({ school: 'รร. ทดสอบหนึ่ง', events: [{ id: 'math', students: [S('สมชาย  ใจดี'), S('คนใหม่ มาแล้ว')], coaches: ['ครู ดี'] }] }));
  ok(one.code === 'once' && /คนละ 1 รายการ/.test(one.error) && /สมชาย ใจดี \(ตอบปัญหาภาษาไทย\)/.test(one.error) && !/คนใหม่/.test(one.error) && A.tab('ใบสมัคร').length === 3, 'นักเรียนคนเดิมสมัครอีกรายการในใบใหม่ไม่ได้', one);
  ok(A.call('submit', app({ school: 'ทดสอบอื่น', events: [{ id: 'math', students: [S('สมชาย ใจดี')], coaches: ['ครู ดี'] }] })).ok, 'ชื่อเดียวกันแต่คนละโรงเรียนสมัครได้');
  A.state.sheets['ผู้แข่งขัน'].slice(1).forEach(x => { if (x[0] === 'PN69-001') x[13] = 'ยกเลิก'; });
  ok(A.call('submit', app({ events: [{ id: 'math', students: [S('สมชาย ใจดี')], coaches: ['ครู ดี'] }] })).ok, 'ใบเดิมยกเลิกแล้ว สมัครใหม่ได้');
}
/* ---- ข้อมูลผิด ---- */
{
  const A = boot({ ...T0 }), bad = (o, re, m) => { const r = A.call('submit', app(o)); ok(!r.ok && r.code === 'invalid' && re.test(r.error), m, r); };
  const ev = (id, students, coaches = ['ครู ดี']) => ({ events: [{ id, students, coaches }] });
  bad({ school: ' ' }, /โรงเรียน/, 'ไม่มีชื่อโรงเรียน'); bad({ people: [] }, /ผู้ประสานงาน/, 'ไม่มีผู้ประสานงาน');
  bad({ people: [{ name: 'สมใจ รักเรียน', phone: '12345' }] }, /เบอร์/, 'เบอร์ผิด'); bad({ people: [{ name: 'สมใจ รักเรียน', phone: '081234567' }] }, /เบอร์/, 'มือถือ 9 หลัก');
  bad({ events: [] }, /เลือก/, 'ไม่มีรายการ'); bad(ev('xx', [S('ก้อง เกียรติ')]), /รายการ/, 'รหัสรายการผิด');
  bad(ev('thai', [S('สมชาย')]), /นามสกุล/, 'ไม่มีนามสกุล'); bad(ev('thai', [S('=IMPORTXML ("x")')]), /อักขระ/, 'สูตรในช่องชื่อ');
  bad(ev('thai', [S('สมชาย ใจดี', 3)]), /รับเฉพาะ/, 'ชั้นไม่ตรง'); bad(ev('drawing', [S('สมชาย ใจดี', 4)]), /รับเฉพาะ ป.5, ป.6/, 'วาดภาพ ป.4');
  bad(ev('futsal', [S('สมหญิง ใจดี', 5, 'ด.ญ.')]), /คำนำหน้า/, 'ฟุตซอลหญิง'); bad(ev('math', [S('ก้อง หนึ่ง'), S('ก้อง สอง'), S('ก้อง สาม')]), /ไม่เกิน 2 คน/, 'คณิตเกิน 2');
  bad(ev('rocket', [S('ก้อง หนึ่ง'), S('ก้อง สอง')]), /3 คน/, 'ทีมไม่ครบ'); bad(ev('thai', [S('ก้อง หนึ่ง'), S('ก้อง  หนึ่ง')]), /ซ้ำ/, 'ชื่อซ้ำ');
  bad(ev('thai', [S('ก้อง หนึ่ง')], []), /ครูผู้ฝึกซ้อม/, 'ไม่มีครูฝึกซ้อม'); bad(ev('singing', [S('ก้อง หนึ่ง', 5, 'ด.ช.', { track: 'javascript:alert(1)' })]), /ลิงก์/, 'ลิงก์แปลก');
  bad({ events: [app().events[0], app().events[0]] }, /ไม่ถูกต้อง/, 'รายการซ้ำ');
  bad({ events: [{ id: 'thai', students: [S('ก้อง หนึ่ง')], coaches: ['ครู ดี'] }, { id: 'math', students: [S('ก้อง สอง'), S('ก้อง  หนึ่ง')], coaches: ['ครู ดี'] }] }, /ก้อง หนึ่ง อยู่ทั้งในรายการตอบปัญหาภาษาไทยและคณิตคิดเร็ว นักเรียนสมัครได้คนละ 1 รายการ/, 'นักเรียนคนเดียวสองรายการในใบเดียว');
  ok(A.tab('ใบสมัคร').length === 0, 'ข้อมูลผิดไม่ถูกบันทึก');
  bad({ school: '=HYPERLINK("http://x")' }, /ลิงก์/, 'ลิงก์ในชื่อโรงเรียน'); bad({ school: 'ทดสอบ แจกฟรี bit.ly/abc' }, /ลิงก์/, 'ลิงก์ย่อในชื่อโรงเรียน');
  const g = A.call('submit', app({ school: '=SUM(1)+ทดสอบ', events: [{ id: 'thai', students: [S('สมชาย -')], coaches: ['ครู ดี'] }] }));
  ok(g.ok && g.app.school.indexOf('โรงเรียน=') === 0 && g.app.events[0].students[0].name === 'สมชาย -', 'ชื่อโรงเรียนไม่กลายเป็นสูตร นามสกุลขีดใช้ได้', g);
  const t = A.call('submit', app({ school: 'โรงเรียนทดสอบไทย', people: [{ name: 'สมใจ รักเรียน', phone: '๐๘๑-๒๓๔-๕๖๗๘', email: ' Somjai.R๑@Example.COM ' }] })); ok(t.app.people[0].phone === '0812345678' && t.app.people[0].email === 'somjai.r1@example.com', 'เลขไทยในเบอร์และอีเมล ตัดช่องว่าง ทำเป็นตัวพิมพ์เล็ก', t);
}
/* ---- ทีม แก้ไข และเปิดดู ---- */
{
  const now = { ...T0 }, A = boot(now), team = [1, 2, 3, 4, 5, 6].map(i => S('เด็ก' + 'กขคงจฉ'[i - 1] + 'ก ทดลอง', 6, i % 2 ? 'ด.ช.' : 'ด.ญ.'));
  const r = A.call('submit', app({ events: [{ id: 'carving', students: team, coaches: ['ครู หนึ่งใจ', 'ครู สองใจ'] }, { id: 'singing', students: [S('นักร้อง เสียงดี'), S('นักร้อง สองคน')], coaches: ['ครู ดนตรี'] }] }));
  ok(r.ok && r.app.events[0].id === 'singing' && r.app.events[1].students[5].team === 2, 'เรียงตามลำดับรายการและแบ่งทีม', r.app);
  ok(A.call('quota', { school: 'ทดสอบหนึ่ง' }).used.carving === 2, 'นับเป็นทีม');
  ok(A.call('login', { no: 'PN69-001', phone: '0899999999' }).code === 'auth', 'เบอร์ผิดเปิดไม่ได้');
  const L = A.call('login', { no: 'pn69-001', phone: '081-2345678' }); ok(L.ok && L.canEdit && L.app.rev === 0, 'เข้าดูได้', L);
  A.state.sheets['ผู้แข่งขัน'][0].push('ลำดับจับสลาก'); A.state.sheets['ผู้แข่งขัน'].slice(1).forEach((x, i) => { x[14] = 'z' + i; });
  A.state.sheets['ผู้แข่งขัน'][1][7] = 'แก้ในชีต';
  ok(A.call('login', { no: 'PN69-001', phone: '0812345678' }).app.events.some(e => e.students.some(s => s.name.startsWith('แก้ในชีต'))), 'แก้ชื่อในชีตแล้วเว็บเห็น');
  const u = app({ no: 'PN69-001', phone: '0812345678', rev: 0, nonce: 'u1', people: [{ name: 'ครูใหม่ คนดี', phone: '0899999999', email: 'new@example.com' }, { name: 'ครูสอง คนดี', phone: '021234567' }], events: [{ id: 'carving', students: team.slice(0, 3), coaches: ['ครู หนึ่งใจ'] }, { id: 'thai', students: [S('คนใหม่ มาแล้ว')], coaches: ['ครู ไทย'] }] });
  const R = A.call('update', u); ok(R.ok && R.app.rev === 1 && R.app.events.map(e => e.id).join() === 'thai,carving' && R.app.people.length === 2, 'แก้ไขสำเร็จ', R);
  ok(A.tab('ผู้แข่งขัน').length === 4 && A.tab('ผู้แข่งขัน')[0]['ลำดับจับสลาก'] === 'z0', 'แถวเกินถูกลบ คอลัมน์ที่เพิ่มเองยังอยู่', A.tab('ผู้แข่งขัน'));
  ok(A.tab('ใบสมัคร')[0]['เบอร์โทร 2'] === '021234567' && A.tab('ใบสมัคร')[0]['วันเวลาที่ส่ง'] instanceof Date, 'แถวใบสมัครหลังแก้', A.tab('ใบสมัคร')[0]);
  ok(A.call('update', Object.assign({}, u, { phone: '0899999999' })).ok && A.tab('ใบสมัคร')[0]['แก้ไขครั้งที่'] === 1, 'ส่งซ้ำรหัสเดิมไม่เพิ่มครั้ง');
  ok(A.call('update', Object.assign({}, u, { phone: '0899999999', nonce: 'u2' })).code === 'conflict', 'แก้ทับเครื่องอื่นไม่ได้');
  ok(A.call('update', Object.assign({}, u, { phone: '0812345678', nonce: 'u3', rev: 1 })).code === 'auth', 'เบอร์เดิมใช้ไม่ได้หลังเปลี่ยน');
  ok(A.call('find', { school: 'ทดสอบหนึ่ง', phone: '021234567' }).list[0].no === 'PN69-001', 'ค้นหาเลขที่'); ok(A.call('find', { school: 'อื่น', phone: '021234567' }).code === 'auth', 'ค้นหาไม่พบ');
  ok(A.call('track', { no: 'PN69-001', phone: '021234567', index: 0, url: 'https://drive.google.com/x' }).code === 'invalid', 'ไม่มีนักร้องแล้ว');
}
/* ---- Backing Track และการปิดรับ ---- */
{
  const now = { ...T0 }, A = boot(now); A.call('submit', app({ events: [{ id: 'singing', students: [S('นักร้อง เสียงดี')], coaches: ['ครู ดนตรี'] }] }));
  now.t = Date.parse('2027-01-20T23:58:00+07:00'); ok(A.call('submit', app({ school: 'ทดสอบสาม' })).ok, 'นาทีสุดท้ายยังส่งได้');
  now.t = Date.parse('2027-01-21T00:01:00+07:00'); A.state.sheets['ตั้งค่า'].forEach(r => { if (r[0] === 'ปิดรับลิงก์ Backing Track') r[1] = new Date('2027-01-23T23:59:00+07:00'); }); A.env.clearCache();
  ok(A.call('info').state === 'closed' && A.call('submit', app()).code === 'closed', 'ปิดรับอัตโนมัติ');
  ok(A.call('login', { no: 'PN69-001', phone: '0812345678' }).canEdit === false, 'ปิดแล้วแก้ไม่ได้แต่เปิดดูได้');
  ok(A.call('update', app({ no: 'PN69-001', phone: '0812345678', rev: 0 })).code === 'closed', 'update หลังปิด');
  const t = A.call('track', { no: 'PN69-001', phone: '0812345678', index: 0, url: 'https://drive.google.com/file/d/abc/view' }); ok(t.ok && t.app.events[0].students[0].track.includes('abc'), 'เติมลิงก์หลังปิดรับได้', t);
  ok(A.call('track', { no: 'PN69-001', phone: '0812345678', index: 0, url: 'abc' }).code === 'invalid', 'ลิงก์ผิด');
  now.t = Date.parse('2027-01-24T00:01:00+07:00'); ok(A.call('track', { no: 'PN69-001', phone: '0812345678', index: 0, url: 'https://a.co/x' }).code === 'closed', 'หมดเวลาส่งลิงก์');
}
/* ---- ยกเลิก เจ้าหน้าที่ กันเดา ลบทดสอบ ---- */
{
  const now = { ...T0 }, A = boot(now); A.call('submit', app()); A.call('submit', app({ school: 'วัดจริง', events: [{ id: 'math', students: [S('สมชาย ใจดี')], coaches: ['ครู ดี'] }] }));
  const at = A.g.HEAD.APP.indexOf('สถานะ'); A.state.sheets['ใบสมัคร'][1][at] = 'ยกเลิก';
  const sh = A.env.SpreadsheetApp.getActive().getSheetByName('ใบสมัคร'); A.g.onEdit({ range: sh.getRange(2, at + 1) });
  ok(A.tab('ผู้แข่งขัน').filter(r => r['สถานะ'] === 'ยกเลิก').length === 2 && A.call('quota', { school: 'ทดสอบหนึ่ง' }).apps === 0, 'ยกเลิกแล้วไม่นับโควตา');
  ok(A.call('login', { no: 'PN69-001', phone: '0812345678' }).canEdit === false, 'ใบที่ยกเลิกแก้ไม่ได้');
  ok(A.call('staff', { code: 'x' }).code === 'auth', 'รหัสผิด'); const s = A.call('staff', { code: A.code.toLowerCase() }); ok(s.ok && s.apps.length === 2 && s.apps[1].school === 'โรงเรียนวัดจริง', 'เจ้าหน้าที่เห็นทุกใบ', s);
  for (let i = 0; i < 9; i++) A.call('login', { no: 'PN69-002', phone: '0800000000' }); ok(/10 นาที/.test(A.call('login', { no: 'PN69-002', phone: '0812345678' }).error), 'เดาเบอร์หลายครั้งถูกพัก');
  ok(A.g.clearTests() === 1 && A.tab('ใบสมัคร').length === 1 && A.tab('ผู้แข่งขัน').length === 1 && A.tab('ใบสมัคร')[0]['โรงเรียน'] === 'โรงเรียนวัดจริง', 'ลบเฉพาะโรงเรียนทดสอบ');
  A.g.askClearTests(); ok(A.env._alert === 'ไม่มีใบสมัครทดสอบในชีตนี้' && A.tab('ใบสมัคร').length === 1, 'เมนูลบ: ไม่มีใบทดสอบ', A.env._alert);
  ok(A.call('submit', app()).app.no === 'PN69-003', 'เลขที่ไม่ย้อนกลับ');
  A.env._answer = 'NO'; A.env._alerts = []; A.g.askClearTests(); ok(A.env._alerts.length === 1 && /ลบใบสมัครทดสอบ 1 ใบ/.test(A.env._alert) && /PN69-003  โรงเรียนทดสอบหนึ่ง/.test(A.env._alert) && !/วัดจริง/.test(A.env._alert) && A.tab('ใบสมัคร').length === 2, 'เมนูลบ: กดยกเลิกแล้วไม่ลบ', A.env._alerts);
  A.env._answer = 'OK'; A.env._alerts = []; A.g.askClearTests(); ok(A.env._alerts[1] === 'ลบใบสมัครทดสอบแล้ว 1 ใบ' && A.tab('ใบสมัคร').length === 1 && A.tab('ใบสมัคร')[0]['โรงเรียน'] === 'โรงเรียนวัดจริง' && A.tab('บันทึกการใช้งาน').every(r => r['เลขที่ใบสมัคร'] !== 'PN69-003'), 'เมนูลบ: กดตกลงแล้วลบเฉพาะใบทดสอบ', A.env._alerts);
  A.env._busy = true; ok(A.call('submit', app()).code === 'busy', 'ระบบไม่ว่าง'); A.env._busy = false;
  const before = JSON.stringify(A.state.sheets); A.g.setup(); ok(JSON.stringify(A.state.sheets) === before, 'ติดตั้งซ้ำไม่ทับข้อมูล');
}
/* ---- อีเมลที่กรอก ---- */
{
  const A = boot({ ...T0 }), P = email => ({ people: [{ name: 'สมใจ รักเรียน', phone: '0812345678', email }] });
  [[undefined, /กรอกอีเมล/], ['', /กรอกอีเมล/], ['somjai', /ไม่ถูกต้อง/], ['somjai@gmail', /ไม่ถูกต้อง/], ['สมใจ@gmail.com', /ไม่ถูกต้อง/], ['a@b.com,c@d.com', /ไม่ถูกต้อง/], ['a..b@gmail.com', /ไม่ถูกต้อง/], ['.a@gmail.com', /ไม่ถูกต้อง/], ['a@-x.com', /ไม่ถูกต้อง/], ['a@gmail.com\r\nBcc: x@y.com', /ไม่ถูกต้อง/], ['x'.repeat(100) + '@gmail.com', /ไม่ถูกต้อง/]]
    .forEach(([v, re]) => { const r = A.call('submit', app(P(v))); ok(!r.ok && r.code === 'invalid' && re.test(r.error), 'อีเมลผิด ' + v, r); });
  ok(!A.env._mail && A.tab('ใบสมัคร').length === 0, 'อีเมลผิดไม่บันทึกและไม่ส่ง');
  const two = A.call('submit', app({ people: [{ name: 'สมใจ รักเรียน', phone: '0812345678', email: 'a.b-c_d+1@sub.example.co.th' }, { name: 'ครูสอง คนดี', phone: '021234567', email: 'bad@' }] })); ok(two.code === 'invalid', 'อีเมลคนที่ 2 ผิด', two);
  ok(['ทดสอบ', 'วัดบางโคล่ (ประชานุกูล)', 'St. Mark International', 'เซนต์โยเซฟ บางนา', 'A.B.C. School'].every(s => !A.g.link_(s)) && ['www.x', 'x.com', 'https://x', 'ไปที่ abc.co.th', 't.me/x'].every(s => A.g.link_(s)), 'แยกชื่อจริงกับลิงก์');
}
/* ---- ส่งอีเมลยืนยัน ---- */
{
  const now = { ...T0 }, A = boot(now), a = app(), r = A.call('submit', a), m = (A.env._mail || [])[0];
  ok(r.mail && r.mail.state === 'sent' && r.mail.to.join() === 'somjai@example.com' && A.env._mail.length === 1, 'สมัครแล้วส่งอีเมล', r.mail);
  ok(m.to === 'somjai@example.com' && m.subject === 'ได้รับใบสมัครแล้ว เลขที่ PN69-001 พรตนิทรรศ 69 โรงเรียนทดสอบหนึ่ง' && !m.cc && !m.bcc, 'ผู้รับและหัวเรื่อง', [m.to, m.subject]);
  ['PN69-001', '081-234-5678', 'ตอบปัญหาภาษาไทย', 'สมชาย ใจดี', 'สมหญิง ดีงาม', 'นายครู ขยันสอน', 'คุณครูสมใจ รักเรียน', 'https://watpolprot-cloud.github.io/prot-nithat-69/#/check/PN69-001', 'วันพุธที่ 20 มกราคม 2570', 'วันพุธที่ 27 มกราคม 2570'].forEach(k => ok(m.htmlBody.includes(k) && m.body.includes(k), 'ในอีเมลมี ' + k));
  const f = m.attachments[0]; ok(m.attachments.length === 1 && f.name === 'ใบสมัคร-PN69-001.pdf' && f.type === 'application/pdf' && /^%PDF-1\.4\n/.test(f.data) && /%%EOF\n$/.test(f.data) && /^[\x00-\x7f]*$/.test(f.data), 'แนบไฟล์ PDF', [f.name, f.type, f.data.length]);
  ok(/^ส่งแล้ว 5 ม\.ค\. 2570 เวลา 10\.00 น\.$/.test(A.tab('ใบสมัคร')[0]['อีเมลยืนยัน']) && A.tab('ใบสมัคร')[0]['อีเมล 1'] === 'somjai@example.com', 'ชีตบันทึกอีเมลและผลการส่ง', A.tab('ใบสมัคร')[0]);
  ok(A.call('submit', a).mail.state === 'sent' && A.env._mail.length === 1, 'กดส่งซ้ำไม่ส่งอีเมลซ้ำ');
  const u = app({ no: 'PN69-001', phone: '0812345678', rev: 0, nonce: 'e1', people: [{ name: 'นางสาวสมใจ รักเรียน', phone: '0812345678', email: 'somjai@example.com' }, { name: 'ครูสอง คนดี', phone: '021234567', email: 'two@example.com' }] }), R = A.call('update', u), n = A.env._mail[1];
  ok(R.mail.state === 'sent' && n.to === 'somjai@example.com,two@example.com' && /^บันทึกการแก้ไขใบสมัครแล้ว เลขที่ PN69-001/.test(n.subject) && n.body.includes('คุณครูสมใจ รักเรียน และคุณครูสอง คนดี'), 'แก้ไขแล้วส่งถึงทั้ง 2 คน', [R.mail, n && n.subject]);
  ok(A.call('update', Object.assign({}, u)).ok && A.env._mail.length === 2, 'แก้ไขส่งซ้ำรหัสเดิมไม่ส่งอีเมลซ้ำ');
  const g = A.call('mail', { no: 'PN69-001', phone: '021234567', nonce: 'm1' }); ok(g.ok && g.mail.state === 'sent' && A.env._mail.length === 3, 'ขอส่งอีกครั้ง', g);
  ok(A.call('mail', { no: 'PN69-001', phone: '021234567', nonce: 'm1' }).ok && A.env._mail.length === 3, 'ขอส่งซ้ำเพราะเน็ตหลุดไม่ส่งซ้ำ');
  ok(A.call('mail', { no: 'PN69-001', phone: '0811111111', nonce: 'm2' }).code === 'auth' && A.env._mail.length === 3, 'เบอร์ผิดขอส่งไม่ได้');
  A.env._mailError = 'Invalid email: somjai@example.com'; const e = A.call('mail', { no: 'PN69-001', phone: '0812345678', nonce: 'm3' }); ok(e.ok && e.mail.state === 'fail' && /ตรวจที่อยู่อีเมล/.test(e.mail.msg) && A.tab('ใบสมัคร')[0]['อีเมลยืนยัน'] === 'ส่งไม่สำเร็จ' && A.tab('บันทึกการใช้งาน').some(x => x['การทำงาน'] === 'ส่งอีเมลไม่สำเร็จ'), 'ส่งไม่ได้แจ้งให้ตรวจที่อยู่', e);
  const s = A.call('submit', app({ school: 'ทดสอบสอง' })); ok(s.ok && s.app.no === 'PN69-002' && s.mail.state === 'fail', 'อีเมลมีปัญหา ใบสมัครยังบันทึก', s); A.env._mailError = boot.err = '';
  const same = A.call('submit', app({ school: 'ทดสอบสาม', people: [{ name: 'สมใจ รักเรียน', phone: '0812345678', email: 'x@example.com' }, { name: 'ครูสอง คนดี', phone: '021234567', email: 'X@example.com' }] })); ok(same.mail.to.length === 1 && A.env._mail[3].to === 'x@example.com', 'สองคนใช้อีเมลเดียวกันส่งฉบับเดียว', same.mail);
  let last; for (let i = 0; i < 14; i++) last = A.call('mail', { no: 'PN69-003', phone: '0812345678', nonce: 'r' + i }); ok(last.mail.state === 'fail' && /กล่องจดหมายขยะ/.test(last.mail.msg) && A.env._mail.filter(x => x.to === 'x@example.com').length === A.g.MAIL.same, 'ที่อยู่เดียวกันมีเพดานจำนวนฉบับ', last);
  A.state.sheets['ใบสมัคร'][1][A.g.HEAD.APP.indexOf('สถานะ')] = 'ยกเลิก'; ok(A.call('mail', { no: 'PN69-001', phone: '0812345678', nonce: 'm9' }).code === 'closed', 'ใบที่ยกเลิกขอส่งไม่ได้');
  const st = A.call('staff', { code: A.code }).apps; ok(st[1].mail === 'ส่งไม่สำเร็จ' && st[0].people[1].email === 'two@example.com', 'เจ้าหน้าที่เห็นอีเมลและผลการส่ง', st[1]);
}
/* ---- ครบจำนวนต่อวัน แล้วส่งต่อเอง ---- */
{
  const now = { ...T0 }, A = boot(now); A.env._quota = 10; const r = A.call('submit', app());
  ok(r.ok && r.mail.state === 'wait' && /วันถัดไป/.test(r.mail.msg) && !A.env._mail && A.tab('ใบสมัคร')[0]['อีเมลยืนยัน'] === 'รอส่ง', 'เหลือไว้ให้ระบบอื่น จึงรอส่ง', r.mail);
  A.env.clearCache(); A.call('info'); ok(!A.env._mail, 'ยังไม่มีโควตา ยังไม่ส่ง');
  A.env._quota = 100; now.t += 86400e3; A.env.clearCache(); A.call('info'); ok(A.env._mail && A.env._mail.length === 1 && /PN69-001/.test(A.env._mail[0].subject) && /^ส่งแล้ว 6 ม\.ค\./.test(A.tab('ใบสมัคร')[0]['อีเมลยืนยัน']), 'มีโควตาแล้วส่งเอง', A.tab('ใบสมัคร')[0]);
  A.env.clearCache(); A.call('info'); ok(A.env._mail.length === 1, 'ส่งแล้วไม่ส่งซ้ำ');
  A.state.props.mail = '2027-01-06|60'; ok(A.call('submit', app({ school: 'ทดสอบสอง' })).mail.state === 'wait', 'ครบเพดานของระบบนี้');
  A.env._mailError = 'Service invoked too many times for one day: email.'; A.state.props.mail = ''; ok(A.call('submit', app({ school: 'ทดสอบสาม' })).mail.state === 'wait', 'Google แจ้งว่าครบโควตา'); A.env._mailError = boot.err = '';
  A.env._answer = 'NO'; A.env._alerts = []; A.g.askMail(); ok(/ส่งแล้ว 1 ใบ {2}ยังไม่ได้ส่ง 2 ใบ/.test(A.env._alert) && A.env._mail.length === 1, 'เมนูอีเมล: ดูจำนวนอย่างเดียว', A.env._alerts);
  A.env._answer = 'OK'; A.env._alerts = []; A.g.askMail(); ok(A.env._alerts[1] === 'ส่งแล้ว 2 จาก 2 ใบ' && A.env._mail.length === 3, 'เมนูอีเมล: ส่งใบที่ค้าง', A.env._alerts);
  A.env._alerts = []; A.g.askMail(); ok(A.env._alerts.length === 1 && /ยังไม่ได้ส่ง 0 ใบ/.test(A.env._alert), 'เมนูอีเมล: ไม่มีใบค้าง');
}
/* ---- ชีตเดิมที่ยังไม่มีคอลัมน์อีเมล ---- */
{
  const old = ['เลขที่ใบสมัคร', 'วันเวลาที่ส่ง', 'แก้ไขล่าสุด', 'โรงเรียน', 'ผู้ประสานงาน 1', 'เบอร์โทร 1', 'ผู้ประสานงาน 2', 'เบอร์โทร 2', 'จำนวนรายการ', 'จำนวนนักเรียน', 'รายการที่สมัคร', 'สถานะ', 'หมายเหตุเจ้าหน้าที่', 'แก้ไขครั้งที่', 'รหัสการส่ง'];
  const now = { ...T0 }, A = boot(now); A.call('submit', app({ people: [{ name: 'สมใจ รักเรียน', phone: '0812345678', email: 'a@example.com' }, { name: 'ครูสอง คนดี', phone: '021234567' }] }));
  const row = A.tab('ใบสมัคร')[0]; A.state.sheets['ใบสมัคร'] = [old.concat('คอลัมน์ที่เพิ่มเอง'), old.map(h => row[h]).concat('ของเดิม')]; A.env.clearCache(); A.env._mail = [];
  const V = A.call('login', { no: 'PN69-001', phone: '0812345678' }); ok(V.ok && V.app.people[0].email === '' && V.app.people.length === 2, 'ใบเก่าไม่มีอีเมลยังเปิดได้', V);
  ok(A.call('mail', { no: 'PN69-001', phone: '0812345678', nonce: 'q1' }).code === 'invalid', 'ใบเก่าไม่มีอีเมล ขอส่งไม่ได้'); ok(A.call('submit', app({ school: 'ทดสอบก่อนซ่อม' })).mail.state === 'sent' && A.env._mail.length === 1, 'ยังไม่ซ่อมแท็บก็สมัครและส่งอีเมลได้');
  A.g.setup(); const h = A.state.sheets['ใบสมัคร'][0], t = A.tab('ใบสมัคร')[0];
  ok(JSON.stringify(h) === JSON.stringify(A.g.HEAD.APP.concat('คอลัมน์ที่เพิ่มเอง')), 'ซ่อมแท็บแล้วหัวคอลัมน์ครบและเรียงถูก', h);
  ok(old.every(k => String(t[k]) === String(row[k])) && t['คอลัมน์ที่เพิ่มเอง'] === 'ของเดิม' && t['อีเมล 1'] === '' && t['อีเมลยืนยัน'] === '', 'ข้อมูลเดิมไม่เลื่อนช่อง', t);
  ok(A.state.sheets['สรุป'][1][1] === "=COUNTIFS('ใบสมัคร'!A2:A,\"PN*\",'ใบสมัคร'!N2:N,\"<>ยกเลิก\")", 'สูตรสรุปชี้คอลัมน์สถานะใหม่', A.state.sheets['สรุป'][1]);
  const again = JSON.stringify(A.state.sheets); A.g.setup(); ok(JSON.stringify(A.state.sheets) === again, 'ซ่อมซ้ำไม่เพิ่มคอลัมน์อีก');
  const U = A.call('update', app({ no: 'PN69-001', phone: '0812345678', rev: 0, nonce: 'q2', people: [{ name: 'สมใจ รักเรียน', phone: '0812345678', email: 'late@example.com' }] })); ok(U.ok && U.app.people[0].email === 'late@example.com' && A.env._mail.length === 2 && A.tab('ใบสมัคร')[0]['คอลัมน์ที่เพิ่มเอง'] === 'ของเดิม', 'ใบเก่าแก้ไขเพิ่มอีเมลได้', U);
}
/* ---- ไฟล์ใบสมัคร PDF ---- */
{
  const A = boot({ ...T0 }), g = A.g;
  D.events.forEach(e => ok(g.FORMAL[e.id] === e.formal.replace(/ \([^)]*[\u3040-\u9fff][^)]*\)/, ''), 'ชื่อเต็มใน Mail.gs ตรงกับเว็บ ' + e.id, [g.FORMAL[e.id], e.formal]));
  ok(g.CONTEST.full === D.fullName && g.CONTEST.school === D.school && g.CONTEST.date === D.eventDate, 'ชื่องานและวันแข่งขันตรงกับเว็บ', g.CONTEST);
  [['ที่', ['e17', 'e35', 'e48']], ['ป่า', ['e1b', 'e48.1', 'e32']], ['ก่อน', ['e01', 'e48.2', 'e2d', 'e19']], ['น้ำ', ['e19', 'e49', 'e33']], ['ญาณ', ['e0d', 'e32', 'e13']], ['ปี่', ['e1b', 'e35.1', 'e48.3']], ['ฐิ', ['e10', 'e34']], ['กฎุ', ['e01', 'e0e.1', 'e38.1']]]
    .forEach(([s, want]) => { const got = g.shape_(s); ok(got.join() === want.join(), 'จัดรูปอักษร ' + s, got); });
  const check = pdf => {                                 // โครงไฟล์ PDF: ตำแหน่งวัตถุในสารบัญต้องตรง และความยาวเนื้อหาต้องตรง
    const at = +pdf.match(/startxref\n(\d+)\n%%EOF\n$/)[1], T = pdf.slice(at).split('\n'), n = +T[1].split(' ')[1]; let good = T[0] === 'xref';
    for (let i = 1; i < n; i++) good = good && pdf.substr(+T[2 + i].slice(0, 10), String(i).length + 6) === i + ' 0 obj';
    pdf.replace(/\/Length (\d+)>>\nstream\n/g, (q, len, pos) => { good = good && pdf.substr(pos + q.length + +len, 10) === '\nendstream'; });
    return good;
  };
  const max = ev => Array.from({ length: ev.quota * ev.size }, (_, i) => S('เด็กชื่อยาวมากคนที่' + 'กขคงจฉชซฌญฎฏ'[i] + ' นามสกุลยาวพอสมควร' + 'กขคงจฉชซฌญฎฏ'[i] + ev.id.replace(/./g, 'ก'), ev.grades[ev.grades.length - 1], ev.sexes[0]));
  let k = 0; const full = D.events.map(ev => ({ id: ev.id, students: max(ev).map(s => Object.assign(s, { name: s.name + 'กขคงจฉชซฌญฎฏ'[k % 12] })), coaches: ['นางสาวชื่อครู ยาวมากกว่าปกติ', 'นายครูคนที่สอง นามสกุลยาว'], z: k++ }));
  const r = A.call('submit', app({ school: 'ทดสอบชื่อยาวมากที่สุดเท่าที่จะเป็นไปได้ในพระราชูปถัมภ์สมเด็จพระเจ้าลูกเธอ', events: full })), pdf = r.ok && A.env._mail[0].attachments[0].data;
  ok(r.ok && check(pdf) && (pdf.match(/\/Type \/Page /g) || []).length >= 4 && pdf.length < 200000, 'สมัครครบ 12 รายการ ไฟล์ PDF หลายหน้าถูกโครงสร้าง', r.ok ? pdf.length : r);
}
/* ---- คำตอบจากหน้าตรวจ ---- */
{
  const A = boot({ ...T0 }), a = [{ no: 1, t: 'วันปิดรับสมัคร', v: 'ศุกร์ 15 ม.ค. 2570', c: '', same: true }, { no: 4, t: 'ฟุตซอล', v: 'รับทั้งชายและหญิง', c: '=HYPERLINK("x")', same: false }, { no: '', t: 'ความเห็นอื่น', v: '', c: 'สวยดี' }, { no: 5, t: 'ว่าง', v: '', c: '' }];
  ok(!A.state.sheets['คำตอบหน้าตรวจ'], 'ยังไม่สร้างแท็บจนกว่าจะมีคำตอบ');
  ok(/ชื่อผู้ตอบ/.test(A.call('review', { answers: a }).error) && /ยังไม่ได้เลือก/.test(A.call('review', { name: 'ครูผู้ตรวจ', answers: [] }).error) && !A.state.sheets['คำตอบหน้าตรวจ'], 'ไม่มีชื่อหรือไม่มีคำตอบส่งไม่ได้');
  const r = A.call('review', { name: ' ครูผู้ตรวจ  สมมติ ', answers: a, nonce: 'rv1' }), L = A.tab('คำตอบหน้าตรวจ');
  ok(r.ok && r.n === 3 && L.length === 3 && L[0]['ผู้ตอบ'] === 'ครูผู้ตรวจ สมมติ' && L.map(x => x['เทียบกับเว็บ']).join() === 'ตามเว็บ,ต้องปรับเว็บ,ความเห็น', 'บันทึกคำตอบ', [r, L]);
  ok(A.env._formulas.length > 0 && A.env._formulas.indexOf('คำตอบหน้าตรวจ') < 0 && L[1]['รายละเอียดเพิ่มเติม'] === '=HYPERLINK("x")', 'ข้อความคล้ายสูตรไม่กลายเป็นสูตร', A.env._formulas);
  ok(L[0]['คำตอบ'] === 'ศุกร์ 15 ม.ค. 2570' && L[0]['วันเวลา'] instanceof Date && !isNaN(L[0]['วันเวลา']), 'คำตอบที่เป็นวันที่ต้องอยู่เป็นข้อความเดิม', L[0]);
  ok(A.call('review', { name: 'ครูผู้ตรวจ', answers: a, nonce: 'rv1' }).at === r.at && A.tab('คำตอบหน้าตรวจ').length === 3, 'ส่งซ้ำรหัสเดิมไม่บันทึกซ้ำ');
  ok(A.call('review', { name: 'ครูผู้ตรวจ', answers: a.slice(0, 1), nonce: 'rv2' }).n === 1 && A.tab('คำตอบหน้าตรวจ').length === 4, 'แก้แล้วส่งใหม่ต่อท้าย');
  const before = JSON.stringify(A.state.sheets); A.g.setup(); ok(JSON.stringify(A.state.sheets) === before, 'ซ่อมแท็บแล้วคำตอบยังอยู่'); ok(A.call('review', { name: 'x', answers: 'abc' }).ok === false, 'ข้อมูลผิดรูปแบบ');
}
console.log(`ผ่าน ${pass} ข้อ ไม่ผ่าน ${fail} ข้อ`); if (boot.err) console.log('มีข้อผิดพลาดที่ไม่คาดไว้', boot.err); process.exit(fail ? 1 : 0);

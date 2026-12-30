/*
 * ทดสอบหน้าเว็บในโหมดทดลอง (ต้องมี Playwright) ชุดนี้แทน config.js ด้วยค่าทดลองเสมอ จึงไม่ส่งข้อมูลเข้า Google Sheet จริง
 * เปิดเซิร์ฟเวอร์ในโฟลเดอร์เว็บก่อน เช่น  python3 -m http.server 8810
 * แล้วรัน  node dev/ui-tests.js http://localhost:8810/
 */
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:8810/', only = process.argv[3];
let pass = 0; const fail = [];
const ok = (c, m) => { if (c) pass++; else { fail.push(m); console.log('  ไม่ผ่าน:', m); } };
const T = {};
const conf = (p, api, review) => p.route('**/config.js', r => r.fulfill({ contentType: 'text/javascript', body: `window.PROT_CONFIG={apiUrl:'${api}',review:${review},siteUrl:''}` }));
const fits = async (p, w, m) => ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w, w + ' ล้นจอที่ ' + m);   // เทียบกับความกว้างจอจริง เพราะมือถือขยาย innerWidth ตามเนื้อหา

T['ทุกหน้าไม่ล้นจอและไม่มี error'] = async (open) => {
  const ids = ['thai', 'math', 'science', 'rocket', 'roblox', 'social', 'singing', 'papercut', 'origami', 'drawing', 'carving', 'futsal'];
  await Promise.all([[360, 740], [390, 844], [820, 1180], [1366, 768]].map(async ([w, h]) => {
    const p = await open({ width: w, height: h });
    for (const r of ['', '#/check', '#/apply/1'].concat(ids.map(i => '#/event/' + i))) {
      await p.goto(BASE + (r || '#/')); await p.waitForTimeout(120);
      await fits(p, w, r);
      if (r.indexOf('event') > 0) ok((await p.textContent('#view h1')).length > 3, w + ' ไม่มีหัวเรื่องที่ ' + r);
    }
  }));
};

const pick = async (p, ids) => { await p.goto(BASE + '#/events'); await p.waitForSelector('.card'); for (const i of ids) await p.click(`[data-card="${i}"] [data-pick]`); await p.click('#trayBtn'); await p.waitForSelector('#school'); };
const school = async (p, name, phone) => { await p.fill('#school', name); await p.fill('#pn0', 'นางสาวสมใจ รักเรียน'); await p.fill('#pp0', phone); await p.fill('#pe0', 'somjai@example.com'); await p.click('.form-nav [data-act="next"]'); await p.waitForSelector('.acc'); };
const stu = async (p, ev, i, text) => { await p.fill(`#n-${ev}-${i}`, text); await p.press(`#n-${ev}-${i}`, 'Tab'); };
const send = async (p) => { await p.click('.form-nav > [data-act="next"]'); await p.waitForSelector('.agree'); await p.click('.agree'); await p.click('[data-act="send"]'); await p.waitForSelector('.ticket'); return (await p.textContent('.ticket-r b')).trim(); };

T['สมัคร แก้ไข เติมลิงก์ และค้นหาเลขที่'] = async (open) => {
  const p = await open({ width: 360, height: 740 });
  await pick(p, ['thai', 'singing']); await fits(p, 360, 'ขั้นโรงเรียน'); await school(p, 'วัดทดลองหนึ่ง', '๐๘๑๒๓๔๕๖๗๘');
  await stu(p, 'thai', 0, 'เด็กหญิงสมหญิง  ใจดี ป.6');
  ok(await p.inputValue('#n-thai-0') === 'สมหญิง ใจดี', 'ตัดคำนำหน้าและชั้นออกจากช่องชื่อ');
  ok(await p.$eval('#s-thai-0 .on', n => n.textContent) === 'ด.ญ.' && await p.$eval('#g-thai-0 .on', n => n.textContent) === 'ป.6', 'เลือกคำนำหน้าและชั้นให้');
  await p.click('[data-coach]'); await fits(p, 360, 'ขั้นรายชื่อ'); await p.click('[data-act="nextEv"]'); await stu(p, 'singing', 0, 'ด.ช.ก้องภพ เสียงดี ป.4'); await p.click('[data-coach]');
  await p.reload(); await p.waitForSelector('.acc'); ok((await p.$$('.acc-s.ok')).length === 2, 'โหลดหน้าใหม่แล้วร่างยังอยู่');
  const no = await send(p); ok(/^PN69-\d{3}$/.test(no), 'ได้เลขที่ใบสมัคร ' + no); await fits(p, 360, 'หน้าส่งสำเร็จ');
  await p.click('[data-act="img"]'); await p.waitForSelector('.over img'); ok(await p.$eval('.over img', i => i.src.length) > 50000, 'สร้างภาพยืนยันได้'); await p.click('.over [data-act="close"]');
  await p.click('[data-act="copy"]'); await p.waitForTimeout(150); ok((await p.evaluate(() => navigator.clipboard.readText())).indexOf(no) > 0, 'คัดลอกสรุปได้');
  await p.fill('#tk0', 'drive.google.com/file/d/abc'); await p.click('[data-track] button'); await p.waitForTimeout(900);
  ok(await p.$('.trk .st:not(.w)') !== null && (await p.inputValue('#tk0')).indexOf('https://drive') === 0, 'บันทึกลิงก์ Backing Track และเติม https ให้');
  await p.goto(BASE + '#/check'); await p.waitForSelector('#ln'); await p.fill('#ln', no.toLowerCase().replace('pn69-', '')); await p.fill('#lp', '0899999999'); await p.click('#loginForm .btn-plum'); await p.waitForTimeout(900);
  ok(/ไม่/.test(await p.textContent('#view')), 'เบอร์ไม่ตรงเปิดไม่ได้');
  await p.fill('#lp', '081 234 5678'); await p.click('#loginForm .btn-plum'); await p.waitForSelector('[data-act="edit"]'); ok(true, 'เปิดใบสมัครด้วยเลขท้ายได้'); await fits(p, 360, 'หน้ารายละเอียดใบสมัคร');
  await p.click('[data-act="edit"]'); await p.waitForSelector('.acc'); if (!await p.$('#n-thai-0')) await p.click('#acc-thai .acc-h');
  await stu(p, 'thai', 0, 'สมหญิง ใจงาม'); await p.click('#acc-thai [data-act="addStu"]'); await stu(p, 'thai', 1, 'ด.ช.มานะ อดทน ป.5');
  ok(await send(p) === no, 'แก้ไขแล้วใช้เลขที่เดิม'); const body = await p.textContent('#view'); ok(/ใจงาม/.test(body) && /มานะ อดทน/.test(body), 'ข้อมูลที่แก้ขึ้นในหน้าสรุป');
  await p.goto(BASE + '#/check'); await p.waitForSelector('[data-act="mode"]'); await p.click('[data-act="mode"]'); await p.waitForTimeout(150);
  await p.fill('#fs', 'โรงเรียนวัดทดลองหนึ่ง'); await p.fill('#lp', '0812345678'); await p.click('#view form .btn-plum'); await p.waitForTimeout(900); ok((await p.textContent('#view')).indexOf(no) >= 0, 'ลืมเลขที่ ค้นหาเจอ');
};

T['โควตาต่อโรงเรียนนับรวมทุกใบ'] = async (open) => {
  const p = await open({ width: 1366, height: 768 });
  await pick(p, ['math']); await school(p, 'บ้านทดลองสอง', '0811111111'); await stu(p, 'math', 0, 'ด.ช.หนึ่ง ทดลอง ป.4'); await p.click('[data-act="addStu"]'); await stu(p, 'math', 1, 'ด.ช.สอง ทดลอง ป.4'); await p.click('[data-coach]');
  ok(await p.$('#acc-math [data-act="addStu"]') === null, 'ครบโควตาแล้วไม่มีปุ่มเพิ่ม'); await send(p);
  await pick(p, ['math']); await p.fill('#school', 'รร.บ้านทดลองสอง'); await p.fill('#pn0', 'นายสมศักดิ์ มั่นคง'); await p.fill('#pp0', '0822222222'); await p.fill('#pe0', 'somsak@example.com'); await p.click('.form-nav [data-act="next"]'); await p.waitForTimeout(500);
  ok(/ครบ 2 คน/.test(await p.textContent('#view')), 'ใบที่สองของโรงเรียนเดียวกันแจ้งว่าครบแล้ว');
};

T['ข้อมูลผิดต้องไม่ผ่าน'] = async (open) => {
  const p = await open({ width: 390, height: 844 });
  await pick(p, ['futsal']); await p.click('.form-nav [data-act="next"]'); ok((await p.$$('.er:not([hidden])')).length === 4, 'ไม่กรอกโรงเรียน ไปต่อไม่ได้');
  await p.fill('#school', 'ทดลองสาม'); await p.fill('#pn0', 'สมใจ'); await p.fill('#pp0', '12345'); await p.click('.form-nav [data-act="next"]'); ok((await p.$$('.er:not([hidden])')).length === 3, 'ชื่อไม่มีนามสกุล เบอร์ผิด และไม่มีอีเมล');
  await school(p, 'ทดลองสาม', '0833333333'); ok((await p.$$('#s-futsal-0 label')).length === 1, 'ฟุตซอลมีเฉพาะ ด.ช.');
  await stu(p, 'futsal', 0, 'ด.ญ.หญิง เก่งบอล'); await p.click('.form-nav > [data-act="next"]'); ok(await p.$('.agree') === null, 'ด.ญ. ลงฟุตซอลไม่ได้');
  await stu(p, 'futsal', 0, '<img src=x onerror=alert(1)> ทดสอบ'); await p.click('.form-nav > [data-act="next"]'); ok(await p.$('.agree') === null && await p.$('#view img[src="x"]') === null, 'ชื่อที่มีโค้ดไม่ผ่านและไม่ถูกรัน');
};

T['นักเรียนสมัครได้คนละ 1 รายการ'] = async (open) => {
  const p = await open({ width: 390, height: 844 }), next = '.form-nav > [data-act="next"]', err = (id) => p.$eval('#e-n-' + id, n => n.hidden ? '' : n.textContent);
  await pick(p, ['thai', 'social']); await school(p, 'ทดลองห้า', '0855555555'); await stu(p, 'thai', 0, 'ด.ช.ก้องภพ สมมติ ป.4'); await p.click('[data-coach]'); await p.click('[data-act="nextEv"]'); await stu(p, 'social', 0, 'ด.ช.ก้องภพ  สมมติ ป.4'); await p.click('[data-coach]');
  ok((await p.$$('.acc-s.ok')).length === 1, 'ชื่อเดียวกันสองรายการ หัวข้อที่สองยังไม่ครบ'); await p.click(next); ok(await p.$('.agree') === null && /อยู่ในรายการตอบปัญหาภาษาไทยแล้ว นักเรียนสมัครได้คนละ 1 รายการ/.test(await err('social-0')), 'บอกว่าชื่อนี้อยู่ในรายการใด'); await fits(p, 390, 'แจ้งชื่อซ้ำ');
  await stu(p, 'social', 0, 'ด.ช.ภูมิ สมมติ ป.4'); ok((await p.$$('.acc-s.ok')).length === 2, 'แก้ชื่อแล้วครบทั้งสองรายการ'); await send(p);
  await pick(p, ['math']); await school(p, 'รร.ทดลองห้า', '0855555555'); await stu(p, 'math', 0, 'ด.ช.ภูมิ สมมติ ป.4'); await p.click('[data-coach]'); await p.click(next); await p.waitForSelector('.agree'); await p.click('.agree'); await p.click('[data-act="send"]'); await p.waitForSelector('#sendErr .bad');
  ok(/คนละ 1 รายการ/.test(await p.textContent('#sendErr')) && /ภูมิ สมมติ \(Social speed quick in Thailand\)/.test(await p.textContent('#sendErr')), 'ชื่อที่อยู่ในใบสมัครอื่นของโรงเรียนเดียวกัน ระบบไม่รับ'); await fits(p, 390, 'ระบบไม่รับชื่อซ้ำ');
};

/* หลังบ้านจริงที่รันบน Node ใช้แทนลิงก์ /exec เพื่อดูหน้าจอเมื่อต่อระบบจริง */
const backend = () => {
  const fs = require('fs'), dir = __dirname + '/../apps-script/', env = require('./gas-mock.js')({}), N = Object.keys(env);
  const g = new Function(...N, 'console', ['Code', 'Mail', 'PdfData'].map(n => fs.readFileSync(dir + n + '.gs', 'utf8')).join('\n') + '\nreturn { route_, setup };')(...N.map(n => env[n]), { error() {} }); g.setup(); env._sheet = n => env.SpreadsheetApp.getActive().getSheetByName(n);
  return { env, on: (p) => p.route('https://example.invalid/**', r => { const q = r.request().method() === 'GET' ? { action: 'info', data: {} } : JSON.parse(r.request().postData()); r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(g.route_(q.action, q.data)) }); }) };
};

T['อีเมลยืนยันการสมัคร'] = async (open) => {
  await Promise.all([[360, 740], [1366, 768]].map(async ([w, h]) => {
    const p = await open({ width: w, height: h }), S = backend(), next = '.form-nav > [data-act="next"]', er = (i) => p.$eval('#e-pe' + i, n => n.hidden ? '' : n.textContent); await conf(p, 'https://example.invalid/exec', false); await S.on(p);
    await pick(p, ['thai']); await p.fill('#school', 'วัดอีเมล'); await p.fill('#pn0', 'นางสาวสมใจ รักเรียน'); await p.fill('#pp0', '0812345678');
    for (const [v, re] of [['', /กรอกอีเมล/], ['สมใจ@gmail.com', /ไทยปน/], ['somjai', /เครื่องหมาย @/], ['somjai@gmail', /ไม่ครบ/]]) { await p.fill('#pe0', v); await p.click(next); ok(re.test(await er(0)) && await p.$('.acc') === null, w + ' อีเมลผิด ' + v); }
    await fits(p, w, 'อีเมลผิด'); await p.fill('#pe0', ' Somjai.R@Gmail.con '); await p.press('#pe0', 'Tab'); ok(await p.inputValue('#pe0') === 'somjai.r@gmail.con' && /somjai\.r@gmail\.com/.test(await p.textContent('#g0')), w + ' จัดรูปและทักที่อยู่ที่น่าจะพิมพ์ผิด'); await fits(p, w, 'คำแนะนำอีเมล');
    await p.click('#g0 button'); ok(await p.inputValue('#pe0') === 'somjai.r@gmail.com' && await p.textContent('#g0') === '', w + ' กดใช้ที่อยู่ที่แนะนำ');
    await p.click('[data-act="two"]'); await p.fill('#pe1', 'two@example.com'); await p.click(next); ok(await p.$eval('#e-pn1', n => !n.hidden) && await er(1) === '', w + ' คนที่ 2 มีแต่อีเมล ต้องกรอกชื่อ'); await p.fill('#pn1', 'ครูสอง คนดี'); await p.fill('#pp1', '021234567'); await p.click(next); await p.waitForSelector('.acc');
    await stu(p, 'thai', 0, 'ด.ช.ก้องภพ สมมติ ป.4'); await p.click('[data-coach]'); await p.click(next); await p.waitForSelector('.agree'); ok(/somjai\.r@gmail\.com/.test(await p.textContent('.sum-top')) && /two@example\.com/.test(await p.textContent('.sum-top')), w + ' หน้าตรวจทานแสดงอีเมล'); await fits(p, w, 'ตรวจทานมีอีเมล');
    S.env._mailError = 'Invalid email'; await p.click('.agree'); await p.click('[data-act="send"]'); await p.waitForSelector('.ticket'); ok(/ใบสมัครส่งถึงโรงเรียนพรตพิทยพยัตแล้ว แต่ยังไม่ได้ส่งอีเมลยืนยัน/.test(await p.textContent('#mailNote')), w + ' ส่งอีเมลไม่ได้ บอกว่าใบสมัครถึงแล้ว'); await fits(p, w, 'ส่งอีเมลไม่ได้');
    S.env._mailError = ''; await p.click('#mailNote [data-act="mail"]'); await p.waitForSelector('#mailNote .ok'); ok(/somjai\.r@gmail\.com และ two@example\.com แล้ว/.test(await p.textContent('#mailNote')) && S.env._mail.length === 1, w + ' ส่งอีกครั้งสำเร็จ'); await fits(p, w, 'ส่งอีเมลแล้ว');
    const link = S.env._mail[0].body.match(/https:\S+#(\S+)/)[1]; await p.goto('about:blank'); await p.goto(BASE + '#' + link); await p.waitForSelector('#ln'); ok(await p.inputValue('#ln') === 'PN69-001' && await p.evaluate(() => location.hash) === '#/check', w + ' ลิงก์ในอีเมลเติมเลขที่ให้'); await p.fill('#lp', '0812345678'); await p.click('#loginForm .btn-plum');
    await p.waitForSelector('.acts [data-act="mail"]'); ok((await p.textContent('#mailNote')) === '', w + ' เปิดดูเฉย ๆ ไม่มีข้อความอีเมล'); await p.click('.acts [data-act="mail"]'); await p.waitForSelector('#mailNote .ok'); ok(S.env._mail.length === 2, w + ' ส่งเข้าอีเมลอีกครั้งจากหน้าตรวจสอบ'); await fits(p, w, 'รายละเอียดใบสมัคร มีปุ่มอีเมล');
    await p.evaluate(() => { window.print = () => { window.printed = 1; }; }); await p.click('[data-act="print"]'); await p.waitForFunction(() => window.printed); await p.emulateMedia({ media: 'print' });
    ok(await p.evaluate(() => /^"TH Sarabun PSK"/.test(getComputedStyle(document.querySelector('#printArea td')).fontFamily) && [...document.fonts].filter(f => /TH Sarabun PSK/.test(f.family) && f.status === 'loaded').length === 2) && /อีเมล somjai\.r@gmail\.com/.test(await p.textContent('#printArea')), w + ' ใบพิมพ์ใช้ TH Sarabun PSK และมีอีเมล'); await p.emulateMedia({ media: 'screen' });
    await p.evaluate(() => { window.UI.copy = (t) => { window.copied = t; }; }); await p.click('[data-act="copy"]'); ok(/อีเมล somjai\.r@gmail\.com/.test(await p.evaluate(() => window.copied)), w + ' ข้อความสรุปมีอีเมล');
    const sh = S.env._sheet('ใบสมัคร'), head = sh.getRange(1, 1, 1, 18).getValues()[0]; sh.getRange(2, head.indexOf('อีเมล 1') + 1).setValue(''); sh.getRange(2, head.indexOf('อีเมล 2') + 1).setValue('');      // ใบที่สมัครก่อนมีช่องอีเมล
    await p.click('[data-act="logout"]'); await p.fill('#ln', '1'); await p.fill('#lp', '0812345678'); await p.click('#loginForm .btn-plum'); await p.waitForSelector('[data-act="edit"]'); ok(await p.$('.acts [data-act="mail"]') === null, w + ' ใบเก่าไม่มีอีเมล ไม่มีปุ่มส่งอีเมล');
    await p.click('[data-act="edit"]'); await p.waitForSelector('#pe0'); ok(/กรอกอีเมล/.test(await er(0)), w + ' แก้ไขใบเก่า พาไปกรอกอีเมลก่อน'); await p.fill('#pe0', 'late@example.com'); await p.click(next); await p.waitForSelector('.acc'); await send(p); ok(S.env._mail.length === 3 && S.env._mail[2].to === 'late@example.com' && /ส่งอีเมลยืนยัน/.test(await p.textContent('#mailNote')), w + ' แก้ไขแล้วส่งอีเมลใหม่');
    S.env._quota = 5; await p.goto(BASE + '#/apply/1'); await p.waitForSelector('.opt'); await p.click('.opt:has([data-opt="math"])'); await p.click(next); await p.waitForSelector('#school'); await school(p, 'วัดโควตา', '0812345678'); await stu(p, 'math', 0, 'ด.ช.ใหม่ สมมติ ป.4'); await p.click('[data-coach]'); await send(p); ok(/วันถัดไป/.test(await p.textContent('#mailNote')) && await p.$('#mailNote [data-act="mail"]') === null, w + ' ครบจำนวนต่อวัน บอกว่าจะส่งให้เอง');
  }));
};

T['ร่างเก่าก่อนมีช่องอีเมล และโหมดทดลอง'] = async (open) => {
  const p = await open({ width: 390, height: 844 }); await p.addInitScript(() => { if (location.protocol !== 'about:' && !localStorage.getItem('prot69.draft')) localStorage.setItem('prot69.draft', JSON.stringify({ v: 1, school: 'วัดร่างเก่า', people: [{ name: 'นางสาวสมใจ รักเรียน', phone: '0812345678' }, { name: '', phone: '' }], ev: { thai: { students: [{ sex: 'ด.ช.', name: 'ก้องภพ สมมติ', grade: 5, track: '' }], coaches: ['นางสาวสมใจ รักเรียน'] } }, stash: {}, agree: false, nonce: 'old', edit: null })); });
  await p.goto(BASE + '#/apply/4'); await p.waitForSelector('#pe0'); ok(await p.inputValue('#pe0') === '' && /กรอกอีเมล/.test(await p.textContent('#e-pe0')), 'ร่างเก่าเปิดขั้นตรวจทาน พากลับมากรอกอีเมล'); await p.fill('#pe0', 'draft@example.com'); await p.click('.form-nav [data-act="next"]'); await p.waitForSelector('.acc');
  await send(p); ok(/โหมดทดลองไม่ส่งอีเมลจริง/.test(await p.textContent('#mailNote')) && /draft@example\.com/.test(await p.textContent('#mailNote')), 'โหมดทดลองบอกว่าไม่ส่งอีเมลจริง'); await fits(p, 390, 'โหมดทดลอง');
};

T['ปิดรับสมัคร'] = async (open) => {
  const p = await open({ width: 390, height: 844 }); await p.goto(BASE); await p.waitForSelector('.card'); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('prot69.demo')); s.sheets['ตั้งค่า'].forEach(r => { if (r[0] === 'สถานะรับสมัคร') r[1] = 'ปิดรับ'; if (r[0] === 'ข้อความประกาศ') r[1] = 'ประกาศทดสอบ'; }); localStorage.setItem('prot69.demo', JSON.stringify(s)); sessionStorage.clear(); });
  await p.reload(); await p.waitForTimeout(700); ok(/ปิดรับสมัคร/.test(await p.textContent('#heroClose')), 'หน้าแรกแจ้งปิดรับ'); ok(await p.textContent('#notice') === 'ประกาศทดสอบ' && await p.isVisible('#notice'), 'ข้อความประกาศจากชีตขึ้นหน้าแรก'); ok(await p.$$eval('.pick', L => L.every(b => b.disabled)), 'ปุ่มเลือกกดไม่ได้');
  await p.goto(BASE + '#/apply/1'); await p.waitForTimeout(300); ok(await p.$('.opt input:not([disabled])') === null, 'หน้าสมัครไม่ให้เลือกรายการ');
};

T['เน็ตหลุดแล้วข้อมูลไม่หาย'] = async (open) => {
  const p = await open({ width: 390, height: 844 }, true); await conf(p, 'https://example.invalid/exec', false);
  await p.route('https://example.invalid/**', r => r.abort());
  await p.goto(BASE + '#/events'); await p.waitForSelector('.card'); ok(await p.isHidden('#reviewBar'), 'ปิดโหมดตรวจแล้วไม่มีแถบเหลือง');
  await pick(p, ['drawing']); await school(p, 'ทดลองสี่', '0844444444'); await stu(p, 'drawing', 0, 'ด.ช.ภาพ สวยงาม ป.5'); await p.click('[data-coach]');
  await p.click('.form-nav > [data-act="next"]'); await p.waitForSelector('.agree'); await p.click('.agree'); await p.click('[data-act="send"]'); await p.waitForSelector('#sendErr .bad', { timeout: 9000 });
  ok(/ข้อมูลที่กรอกยังอยู่/.test(await p.textContent('#sendErr')), 'บอกว่าข้อมูลยังอยู่'); await p.reload(); await p.waitForTimeout(500); ok(/ภาพ สวยงาม/.test(await p.textContent('#view')), 'โหลดใหม่แล้วรายชื่อยังอยู่');
};

T['หน้าตรวจและส่งคำตอบ'] = async (open) => {
  await Promise.all([[360, 740], [1366, 768]].map(async ([w, h]) => {
    const p = await open({ width: w, height: h }); await p.goto(BASE + 'review.html'); await p.waitForSelector('.rv-q'); await fits(p, w, 'review.html'); ok((await p.$$('.rv-ok.new')).length === 5 && (await p.$$('.rv-ok')).length === 16 && /ยืนยันครบ 16 ข้อแล้ว/.test(await p.textContent('#count')), 'บอกข้อที่ปรับแล้ว 5 ข้อ');
    await p.click('#send'); await p.waitForTimeout(80); ok(await p.$('.over') === null && /ยังไม่ได้เลือกคำตอบ/.test(await p.textContent('#toast')), 'ยังไม่ตอบส่งไม่ได้');
    await p.click('#q1 fieldset label:nth-of-type(2)'); await p.click('#q2 fieldset label:nth-of-type(1)'); await p.fill('#c4', 'รับหญิงด้วยได้'); await p.fill('#more', 'สวยแล้ว'); await p.click('.rv-copy [data-a="copy"]'); await p.waitForTimeout(150);
    const t = await p.evaluate(() => navigator.clipboard.readText()); ok(/1\. วันปิดรับสมัคร: ศุกร์ 15 ม\.ค\. 2570/.test(t) && /4\. .*รับหญิงด้วยได้/.test(t) && /ความเห็นอื่น: สวยแล้ว/.test(t) && !/\n3\. /.test(t), 'ข้อความที่คัดลอก');
    await p.reload(); await p.waitForSelector('.rv-q'); ok(/แก้เพิ่ม 3 ข้อ/.test(await p.textContent('#count')), 'จำคำตอบไว้');
    await p.click('#send'); ok(/ส่งคำตอบข้อ 1, 2, 4 และความเห็นอื่น/.test(await p.textContent('.rv-d')), 'บอกข้อที่จะส่ง'); await fits(p, w, 'หน้าต่างส่งคำตอบ');
    await p.click('#sf .btn-plum'); ok(/กรอกชื่อผู้ตอบ/.test(await p.textContent('#sEr')), 'ต้องมีชื่อผู้ตอบ'); await p.fill('#who', 'ครูผู้ตรวจ สมมติ'); await p.click('#sf .btn-plum'); await p.waitForSelector('.rv-d h2.ok');
    const rows = () => p.evaluate(() => JSON.parse(localStorage.getItem('prot69.demo')).sheets['คำตอบหน้าตรวจ'].slice(1).map(r => r.slice(1))); const L = await rows();
    ok(L.length === 4 && L[0].join('|') === 'ครูผู้ตรวจ สมมติ|1|วันปิดรับสมัคร|ศุกร์ 15 ม.ค. 2570||ต้องปรับเว็บ' && L[1][5] === 'ตามเว็บ' && L[2][4] === 'รับหญิงด้วยได้' && L[3][5] === 'ความเห็น', 'คำตอบถึงชีตครบ ' + JSON.stringify(L));
    await p.click('.rv-d [data-a="close"]'); ok(/ส่งคำตอบแล้ว/.test(await p.textContent('#count')) && await p.textContent('#send') === 'ส่งอีกครั้ง', 'แถบล่างบอกว่าส่งแล้ว'); await fits(p, w, 'review หลังส่ง');
    await p.click('#q3 fieldset label:nth-of-type(2)'); ok(/ยังไม่ได้ส่งชุดใหม่/.test(await p.textContent('#count')), 'แก้แล้วเตือนให้ส่งใหม่');
    await p.reload(); await p.waitForSelector('.rv-q'); await p.click('#send'); ok(await p.inputValue('#who') === 'ครูผู้ตรวจ สมมติ', 'จำชื่อผู้ตอบ'); await p.click('#sf .btn-plum'); await p.waitForSelector('.rv-d h2.ok'); ok((await rows()).length === 9, 'ส่งอีกครั้งต่อท้ายชุดเดิม');
    await p.keyboard.press('Escape'); ok(await p.$('.over') === null, 'กด Esc ปิดหน้าต่าง');
  }));
};

T['หน้าตรวจ ส่งไม่ถึงแล้วคำตอบไม่หาย'] = async (open) => {
  const p = await open({ width: 390, height: 844 }, true); await conf(p, 'https://example.invalid/exec', true); let down = true, body = null, n = 0;
  await p.route('https://example.invalid/**', r => { if (down) return r.abort(); n++; body = JSON.parse(r.request().postData()); return r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, n: 1, at: '2027-01-02T03:04:00.000Z' }) }); });
  await p.goto(BASE + 'review.html'); await p.waitForSelector('.rv-q'); await p.click('#q6 fieldset label:nth-of-type(1)'); await p.click('#send'); await p.fill('#who', 'ครูผู้ตรวจ สมมติ'); await p.click('#sf .btn-plum');
  await p.waitForSelector('#sEr .er'); ok(/ยังอยู่ในเครื่องนี้/.test(await p.textContent('#sEr')) && await p.$('#sEr [data-a="copy"]') !== null, 'ส่งไม่ถึง บอกวิธีสำรอง'); await fits(p, 390, 'ส่งไม่ถึง');
  await p.click('#sEr [data-a="copy"]'); await p.waitForTimeout(150); ok(/6\. .*เฉพาะประถมศึกษา/.test(await p.evaluate(() => navigator.clipboard.readText())), 'คัดลอกแทนได้');
  down = false; await p.click('#sf .btn-plum'); await p.waitForSelector('.rv-d h2.ok'); ok(n === 1 && body.action === 'review' && body.data.answers.length === 1 && body.data.answers[0].same === true && /^[0-9a-f]{24}$/.test(body.data.nonce), 'ส่งใหม่สำเร็จ'); ok(/2 ม\.ค\. 2570 เวลา 10\.04 น\./.test(await p.textContent('#count')), 'เวลาส่งเป็นเวลาไทย');
};

T['หน้าเจ้าหน้าที่'] = async (open) => {
  await Promise.all([[360, 740], [1366, 768]].map(async ([w, h]) => {
    const p = await open({ width: w, height: h }); await p.goto(BASE + 'staff.html'); await p.waitForSelector('#code');
    await p.fill('#code', 'ผิด'); await p.click('#f button'); await p.waitForSelector('.er'); ok(await p.$('.s-sum') === null, 'รหัสผิดเข้าไม่ได้');
    await p.fill('#code', 'test69'); await p.click('#f button'); await p.waitForSelector('[data-a="sample"]'); await p.click('[data-a="sample"]'); await p.waitForFunction(() => document.querySelector('.s-sum dd').textContent === '6');
    await p.click('[data-ev="carving"]'); await fits(p, w, 'staff รายการ'); const n = +(await p.textContent('[data-ev="carving"] small')).match(/(\d+) คน/)[1];
    await p.click('[data-a="copy"]'); await p.waitForTimeout(150); ok((await p.evaluate(() => navigator.clipboard.readText())).split('\n').length === n + 1, 'คัดลอกไป Excel ครบทุกคน');
    await p.evaluate(() => { window.print = () => {}; }); await p.click('[data-a="printAll"]'); await p.waitForTimeout(400); ok((await p.$$('#printArea .pg')).length === 12, 'ใบลงทะเบียนครบ 12 รายการ');
    ok(await p.$$eval('#printArea .reg tbody tr', L => L.length) === +(await p.$$eval('.s-sum dd', L => L[2].textContent)), 'จำนวนแถวในใบลงทะเบียนเท่ากับจำนวนนักเรียน'); ok(/^\d+ จาก 12$/.test(await p.$$eval('.s-sum dd', L => L[3].textContent)), 'จำนวนรายการที่มีผู้สมัคร');
    await p.click('[data-tab="schools"]'); await p.click('.s-app-h'); await fits(p, w, 'staff โรงเรียน'); ok(/teacher\d@example\.com/.test(await p.textContent('.s-app-b')) && /อีเมลยืนยัน ส่งแล้ว/.test(await p.textContent('.s-app-b')), 'เจ้าหน้าที่เห็นอีเมลและผลการส่ง'); await p.fill('#q', 'ตัวอย่าง 3'); await p.waitForTimeout(80); ok((await p.$$('.s-app')).length === 1, 'ค้นหาโรงเรียน'); await p.fill('#q', 'teacher2@'); await p.waitForTimeout(80); ok((await p.$$('.s-app')).length === 1, 'ค้นหาด้วยอีเมล');
    await p.reload(); await p.waitForSelector('.s-sum'); await p.click('[data-a="out"]'); await p.waitForSelector('#code'); await p.reload(); await p.waitForSelector('#code'); ok(true, 'ออกแล้วต้องใส่รหัสใหม่');
  }));
};

T['ต่อระบบจริงแล้ว ช่วงตรวจ'] = async (open) => {
  const api = async (p) => { await conf(p, 'https://example.invalid/exec', true); p.calls = 0; await p.route('https://example.invalid/**', r => { p.calls++; r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: false, error: 'รหัสเจ้าหน้าที่ไม่ถูกต้อง', code: 'auth' }) }); }); };
  await Promise.all([[360, 740], [1366, 768]].map(async ([w, h]) => {
    const p = await open({ width: w, height: h }, true); await api(p);
    await pick(p, ['drawing']); ok(/ขึ้นต้นว่า “ทดสอบ”/.test(await p.textContent('#view')), 'บอกให้ใช้ชื่อทดสอบ'); await fits(p, w, 'ขั้นโรงเรียน ช่วงตรวจ');
    ok(!/ไม่ส่งถึงโรงเรียน/.test(await p.textContent('#reviewBar')), 'แถบบนไม่บอกว่าเป็นการทดลอง');
    await p.goto(BASE + 'staff.html'); await p.waitForSelector('.try a'); await p.fill('#code', 'ผิด'); await p.click('#f button'); await p.waitForSelector('.er'); ok(/รหัสเจ้าหน้าที่ไม่ถูกต้อง/.test(await p.textContent('.er')), 'รหัสผิดแจ้งข้อความจากระบบ'); await fits(p, w, 'staff เข้าใช้งาน');
    const before = p.calls; await p.click('.try a'); await p.waitForFunction(() => { const d = document.querySelector('.s-sum dd'); return d && d.textContent === '6'; }); ok(p.calls === before, 'หน้าตัวอย่างไม่เรียกระบบจริง'); await fits(p, w, 'staff หน้าตัวอย่าง');
    await p.reload(); await p.waitForSelector('.s-sum dd'); ok(await p.textContent('.s-sum dd') === '6', 'เปิดหน้าตัวอย่างซ้ำข้อมูลไม่เพิ่ม');
    await p.click('[data-a="out"]'); await p.waitForSelector('#code'); ok(await p.$('.er') === null && await p.inputValue('#code') === '', 'ออกจากหน้าตัวอย่างแล้วไม่ส่งรหัสทดลองเข้าระบบจริง');
  }));
};

(async () => {
  const b = await chromium.launch(), all = [];
  const open = (name) => async (viewport, quiet) => {
    const c = await b.newContext({ viewport, locale: 'th-TH', timezoneId: 'Asia/Bangkok', isMobile: viewport.width < 700, hasTouch: viewport.width < 700, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); all.push(c); p.setDefaultTimeout(8000);
    p.on('pageerror', e => ok(false, name + ' pageerror ' + e.message)); if (!quiet) p.on('console', m => { if (m.type() === 'error') ok(false, name + ' console ' + m.text()); }); await conf(p, '', true); return p;
  };
  await Promise.all(Object.keys(T).filter(n => !only || n.indexOf(only) >= 0).map(async n => { try { await T[n](open(n)); console.log('จบ ' + n); } catch (e) { fail.push(n + ' : ' + e.message.split('\n')[0]); console.log('  ล้มเหลว:', n, e.message.split('\n').slice(0, 3).join(' ')); } }));
  await b.close(); console.log('รวมผ่าน ' + pass + ' ไม่ผ่าน ' + fail.length); process.exit(fail.length ? 1 : 0);
})();

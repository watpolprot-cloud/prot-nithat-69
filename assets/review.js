/* รายการรอยืนยัน ใช้เฉพาะช่วงตรวจ ถอดออกได้โดยตั้ง review:false ใน config.js */
(function () {
  'use strict';
  if (!window.PROT_CONFIG.review) { location.replace('./'); return; }
  var UI = window.UI, esc = UI.esc, KEY = 'prot69.review2', OTHER = 'แก้เป็นอย่างอื่น';
  /* t หัวข้อ  w ไฟล์ Word  n เว็บใช้ตอนนี้  o ตัวเลือก (ตัวแรก = ตรงกับที่เว็บใช้)  l ลิงก์ไปดูจุดนั้น  f = ปรับเว็บแล้วตามคำตอบ 30 ธ.ค. 2569 */
  var G = [
    { h: 'เรื่องที่มีผลกับใบสมัคร', p: 'ถ้าเปิดรับแล้วค่อยเปลี่ยน โรงเรียนที่ส่งมาก่อนจะต้องแก้ใบสมัคร', q: [
      { t: 'วันปิดรับสมัคร', l: '#/schedule', f: 1, w: 'เขียนว่า วันพฤหัสบดีที่ 15 มกราคม พ.ศ. 2569 แต่ปี 2570 วันที่ 15 มกราคมตรงกับวันศุกร์', n: 'พุธ 20 ม.ค. 2570 ปิดเวลา 23.59 น.', o: ['พุธ 20 ม.ค. 2570', 'ศุกร์ 15 ม.ค. 2570'] },
      { t: 'วาดภาพระบายสี รับชั้นไหน', l: '#/event/drawing', w: 'ตารางและใบสมัครเขียน ป.5–6 แต่เกณฑ์ข้อ 1 เขียน ป.4–6', n: 'รับ ป.5–6', o: ['ป.5–6', 'ป.4–6'] },
      { t: 'Roblox Fishing Tournament ส่งได้โรงเรียนละกี่คน', l: '#/event/roblox', w: 'เกณฑ์ข้อ 1.3 เขียน 3 คน แต่ข้อ 2.1 เขียนไม่เกิน 5 คน ใบสมัครมี 3 ช่อง', n: 'ไม่เกิน 3 คน', o: ['3 คน', '5 คน'] },
      { t: 'ฟุตซอลชาเลนจ์ รับนักเรียนหญิงด้วยหรือไม่', l: '#/event/futsal', w: 'ใบสมัครมีเฉพาะช่อง ด.ช. แต่เกณฑ์ไม่ได้จำกัดเพศ', n: 'รับเฉพาะนักเรียนชาย', o: ['เฉพาะนักเรียนชาย', 'รับทั้งชายและหญิง'] },
      { t: 'ระดับชั้นของ Science Quiz และสังคมศึกษา', l: '#/event/science', w: 'Science Quiz เกณฑ์ข้อ 1.1 เขียนมัธยมศึกษาปีที่ 4–6 และใบสมัครสังคมศึกษาเขียน ป.1–6 ส่วนอื่นของทั้งสองรายการเขียน ป.4–6', n: 'ป.4–6 ทั้งสองรายการ', o: ['ป.4–6 ทั้งสองรายการ'] },
      { t: 'มีรายการสำหรับ ม.ต้น หรือไม่', l: '#/events', w: 'ทั้ง 12 รายการเป็นระดับประถมศึกษา ไม่มีรายการของ ม.ต้น สำหรับโรงเรียนขยายโอกาส', n: 'รับเฉพาะนักเรียนประถมศึกษา', o: ['เฉพาะประถมศึกษา', 'จะเพิ่มรายการ ม.ต้น'] }
    ] },
    { h: 'รายละเอียดอื่น', p: 'ปรับภายหลังได้ ไม่กระทบใบสมัครที่ส่งมาแล้ว', q: [
      { t: 'เวลาแข่งขัน', l: '#/schedule', w: 'มีเวลาเฉพาะจรวดขวดน้ำ (ลงทะเบียน 08.30 น. แข่ง 10.00–12.00 น.) อีก 11 รายการไม่ได้บอกเวลาเริ่ม', n: 'แสดงว่า รอประกาศ', o: ['คงไว้ว่ารอประกาศ', 'จะส่งเวลาให้'] },
      { t: 'คณิตคิดเร็ว จำนวนนักเรียนและครูผู้ฝึกซ้อม', l: '#/event/math', w: 'นักเรียนไม่เกิน 2 คน ส่วนครู เกณฑ์เขียน 1 คน แต่ใบสมัครมี 2 ช่อง', n: 'นักเรียนไม่เกิน 2 คน ครูไม่เกิน 2 คน', o: ['นักเรียน 2 ครู 2', 'นักเรียน 2 ครู 1', 'นักเรียน 3 ครู 2'] },
      { t: 'ฟุตซอลชาเลนจ์ การคิดคะแนน', l: '#/event/futsal', f: 1, w: 'ด่าน 1 เขียนว่าต้องเกิน 30 ครั้ง แต่ 30 ครั้งได้ 15 คะแนน และด่าน 3 คะแนนเต็ม 40 แต่ถ้าล้มหมดในครั้งแรกได้เพิ่มอีก 5', n: 'ด่าน 1 เดาะได้ 30 ครั้งขึ้นไปจึงผ่าน ส่วนด่าน 3 แสดงตามไฟล์ Word', o: ['30 ครั้งขึ้นไปผ่านด่าน 1', 'ต้อง 31 ครั้งขึ้นไป'] },
      { t: 'แกะสลักผลไม้ ใครเตรียมผลไม้', l: '#/event/carving', f: 1, w: 'เขียนว่าผู้เข้าแข่งขันเตรียมอุปกรณ์แกะสลักมาเอง ไม่ได้บอกเรื่องผลไม้', n: 'ผู้แข่งขันเตรียมอุปกรณ์มาเอง ส่วนผลไม้โรงเรียนพรตพิทยพยัตเตรียมให้', o: ['โรงเรียนพรตพิทยพยัตเตรียมให้', 'ผู้แข่งขันเตรียมมาเอง'] },
      { t: 'นักเรียน 1 คน แข่งได้หลายรายการหรือไม่', l: '#/faq', f: 1, w: 'ไม่ได้ระบุ', n: 'ส่งได้คนละ 1 รายการ ถ้าใส่ชื่อเดียวกันในสองรายการ ระบบไม่ให้ส่ง', o: ['ส่งได้คนละ 1 รายการ', 'ส่งได้หลายรายการ'] },
      { t: 'ขับร้องเพลงสากล ให้กรอกชื่อเพลงด้วยหรือไม่', l: '#/event/singing', w: 'ให้ส่งลิงก์ไฟล์ Backing Track ภายในจันทร์ 18 ม.ค. 2570 ไม่ได้ขอชื่อเพลง', n: 'มีช่องลิงก์ และเติมภายหลังได้ถึง 20 ม.ค. 2570', o: ['ไม่ต้องกรอกชื่อเพลง', 'เพิ่มช่องชื่อเพลง'] },
      { t: 'ชื่อรายการสังคมศึกษา', l: '#/event/social', w: 'ตารางใช้ Social speed quick in Thailand ใบสมัครใช้ การแข่งขันตอบปัญหาทักษะทางด้านสังคมศึกษา', f: 1, n: 'Social speed quick in Thailand', o: ['Social speed quick in Thailand', 'ตอบปัญหาสังคมศึกษา'] },
      { t: 'เบอร์โทรศัพท์ติดต่อ', l: '#/contact', w: 'ไม่มีเบอร์ติดต่อ', n: '0-2326-4050 (เบอร์กลุ่มบริหารวิชาการ)', o: ['ใช้เบอร์นี้', 'จะส่งเบอร์ผู้ประสานงานให้'] },
      { t: 'ข้อความรับรองก่อนส่งใบสมัคร', l: '#/apply', w: 'ไม่มีข้อความนี้', n: 'ข้าพเจ้ารับรองว่าข้อมูลข้างต้นถูกต้อง และได้รับความยินยอมจากนักเรียนหรือผู้ปกครองแล้ว ให้โรงเรียนพรตพิทยพยัตใช้ข้อมูลนี้เพื่อจัดการแข่งขัน ออกเกียรติบัตร และติดต่อกลับเท่านั้น', o: ['ใช้ข้อความนี้'] },
      { t: 'แบบตอบรับเปิดบ้านวิชาการ 69', l: '', w: 'หน้าสุดท้ายมีหัวข้อนี้คู่กับใบสมัคร แต่ไม่มีรายละเอียดว่าให้กรอกอะไร', n: 'ยังไม่ได้ทำ เว็บนี้รับเฉพาะใบสมัครแข่งขัน', o: ['ไม่ต้องทำในเว็บนี้', 'ต้องการ จะส่งรายละเอียดให้'] }
    ] }
  ];
  var NOTES = [
    'จรวดขวดน้ำแข่งถึง 12.00 น. และวาดภาพใช้เวลา 3 ชั่วโมง ถ้ามีพิธีมอบเกียรติบัตรช่วงสาย สองรายการนี้อาจยังไม่เสร็จ',
    'ขับร้องเพลงสากลใช้เวทีลานโดม ส่วนฟุตซอลชาเลนจ์ใช้ลานโดม เป็นพื้นที่เดียวกัน เสียงอาจรบกวนกัน',
    'กำหนดส่งลิงก์ Backing Track ในไฟล์ Word คือ 18 ม.ค. 2570 ซึ่งมาก่อนวันปิดรับสมัครใหม่ เว็บจึงให้ส่งลิงก์ได้ถึงวันปิดรับสมัคร พุธ 20 ม.ค. 2570',
    'กฎนักเรียนคนละ 1 รายการ ระบบเทียบจากชื่อและนามสกุลภายในโรงเรียนเดียวกัน ถ้าเป็นคนละคนที่ชื่อและนามสกุลตรงกัน ระบบให้โทรติดต่อกลุ่มบริหารวิชาการ',
    'ฟุตซอลชาเลนจ์ด่าน 3 คะแนนเต็ม 40 แต่ถ้าล้มหมดในครั้งแรกได้เพิ่มอีก 5 คะแนนรวมจึงอาจถึง 105 เว็บแสดงตามไฟล์ Word',
    'Roblox กำหนดคะแนนเต็ม 30 แต่นับตามชนิดปลาที่ตกได้ ถ้าตกได้หลายชนิด คะแนนรวมอาจเกิน 30',
    'เกณฑ์ Origami ห้ามวาดตกแต่งเพิ่ม แต่รูปสุนัขตัวอย่างในไฟล์ Word มีดวงตาวาดไว้',
    'รูปวิธีพับ Origami ในไฟล์ Word มาจากเว็บไซต์อื่น เว็บนี้จึงใช้ภาพที่วาดขึ้นใหม่แทน',
    'เว็บให้กรอกชื่อครูผู้ฝึกซ้อมอย่างน้อย 1 คนต่อรายการ ถ้าไม่กรอกจะส่งใบสมัครไม่ได้',
    'ครูผู้ประสานงานต้องกรอกอีเมล เพราะระบบส่งเลขที่ใบสมัคร รายการที่สมัคร และไฟล์ใบสมัคร PDF ให้ทางอีเมลทันทีหลังสมัครหรือแก้ไข',
    'ถ้ามีรายชื่อโรงเรียนในเขตพื้นที่บริการ ใส่ใน Google Sheet แท็บโรงเรียนได้ เว็บจะช่วยเติมชื่อขณะพิมพ์ ชื่อโรงเรียนจะสะกดตรงกัน',
    'เว็บแก้คำพิมพ์ผิดจากไฟล์ Word แล้ว เช่น ขวดนำ สำรองไว โอกาสยิ่ง ชาเเลนจ์ และคำว่า การแข่งขัน ที่พิมพ์ซ้ำในใบสมัคร'
  ];
  var A = UI.store.get(KEY) || {}, Q = [];
  G.forEach(function (g) { g.q.forEach(function (q) { q.no = Q.length + 1; Q.push(q); }); });
  function $(s) { return document.querySelector(s); }
  function ans(q) { var a = A[q.no] || {}; return a.v || (a.c ? OTHER : ''); }

  document.getElementById('list').innerHTML = G.map(function (g) {
    return '<section><h2>' + g.h + '</h2><p class="rv-p">' + g.p + '</p>' + g.q.map(function (q) {
      var a = A[q.no] || {}, o = q.o.concat(OTHER);
      return '<div class="rv-q" id="q' + q.no + '"><div class="rv-t"><b>' + q.no + '</b><h3>' + q.t + '</h3>' + (q.l ? '<a href="./' + q.l + '" target="_blank" rel="noopener">ดูในเว็บ</a>' : '') + '</div><dl><dt>ไฟล์ Word</dt><dd>' + q.w + '</dd><dt>เว็บใช้ตอนนี้</dt><dd class="now">' + q.n + ' <span class="rv-ok' + (q.f ? ' new' : '') + '">' + (q.f ? 'ปรับแล้ว' : 'ยืนยันแล้ว') + '</span></dd></dl>' +
        '<fieldset><legend class="vh">คำตอบข้อ ' + q.no + '</legend>' + o.map(function (v, i) { return '<label><input type="radio" name="r' + q.no + '" value="' + esc(v) + '"' + (a.v === v ? ' checked' : '') + '><span>' + v + (i === 0 ? ' <small>ตามเว็บ</small>' : '') + '</span></label>'; }).join('') + '</fieldset>' +
        '<label class="vh" for="c' + q.no + '">ความเห็นข้อ ' + q.no + '</label><input type="text" id="c' + q.no + '" data-c="' + q.no + '" value="' + esc(a.c || '') + '" placeholder="รายละเอียดหรือความเห็นเพิ่ม (ถ้ามี)" autocomplete="off" maxlength="400"></div>';
    }).join('') + '</section>';
  }).join('') + '<section><h2>ข้อสังเกต</h2><p class="rv-p">แจ้งให้ทราบ ไม่ต้องตอบ</p><ul class="rv-n">' + NOTES.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul></section>' +
    '<section><h2>ความเห็นอื่น</h2><label class="rv-p" for="more">หน้าตา ข้อความ หรือสิ่งที่อยากให้เพิ่ม</label><textarea id="more" rows="4" maxlength="2000">' + esc(A.more || '') + '</textarea>' +
    '<p class="rv-copy"><button type="button" class="btn-text" data-a="copy">' + UI.icon('copy') + 'คัดลอกคำตอบเป็นข้อความ</button></p></section>';

  function text() {
    var L = ['ผลตรวจเว็บรับสมัครแข่งขัน พรตนิทรรศ 69'];
    Q.forEach(function (q) { var a = A[q.no] || {}, v = ans(q); if (v) L.push(q.no + '. ' + q.t + ': ' + v + (a.c ? ' (' + a.c + ')' : '')); });
    if (A.more) L.push('', 'ความเห็นอื่น: ' + A.more);
    return L.join('\n');
  }
  function chosen() { return Q.filter(ans).map(function (q) { return q.no; }); }
  function count() {
    var n = chosen().length, sent = A.sent && !A.edited;
    $('#count').innerHTML = sent ? 'ส่งคำตอบแล้ว <small>' + UI.dateTime(A.sent) + '</small>' : A.sent ? 'แก้คำตอบแล้ว <small>ยังไม่ได้ส่งชุดใหม่</small>' : n || A.more ? 'แก้เพิ่ม ' + (n ? n + ' ข้อ' : 'ความเห็น') + ' <small>ยังไม่ได้ส่ง</small>' : 'ยืนยันครบ ' + Q.length + ' ข้อแล้ว <small>ถ้าจะแก้เพิ่ม เลือกเฉพาะข้อนั้น</small>';
    $('#send').textContent = sent ? 'ส่งอีกครั้ง' : 'ส่งคำตอบ';
    Q.forEach(function (q) { $('#q' + q.no).classList.toggle('done', !!ans(q)); });
  }
  function keep() { if (A.sent) A.edited = true; UI.store.set(KEY, A); count(); }

  /* ---------- ส่งคำตอบเข้า Google Sheet แท็บ คำตอบหน้าตรวจ ---------- */
  var nonce = '';
  function dialog(html) {
    close(); var o = document.createElement('div'); o.className = 'over';
    o.innerHTML = '<div class="over-in rv-d" role="dialog" aria-modal="true" aria-labelledby="dh">' + html + '</div>'; document.body.appendChild(o);
    var f = o.querySelector('input'); (f && !f.value ? f : o.querySelector('.btn-plum')).focus();
  }
  function close() { var o = $('.over'); if (o) { o.parentNode.removeChild(o); $('#send').focus(); } }
  function ask() {
    var no = chosen(), n = no.length;
    if (!n && !A.more) { UI.toast('ยังไม่ได้เลือกคำตอบ'); return; }
    nonce = UI.uid();
    dialog('<h2 id="dh">ส่งคำตอบ</h2><p>' + (n ? 'ส่งคำตอบข้อ ' + no.join(', ') + (A.more ? ' และความเห็นอื่น' : '') : 'ส่งความเห็นอื่น') + ' ข้อที่ไม่ได้เลือกจะใช้ตามที่ยืนยันไว้แล้ว</p>' +
      '<form id="sf" novalidate><div class="fld"><label for="who">ชื่อผู้ตอบ</label><input type="text" id="who" autocomplete="name" maxlength="90" value="' + esc(A.who || '') + '"></div><div id="sEr" role="alert"></div>' +
      '<div class="acts"><button type="submit" class="btn btn-plum">ส่งคำตอบ</button><button type="button" class="btn btn-line" data-a="close">กลับไปแก้</button></div></form>');
  }
  function fail(m, copy) { $('#sEr').innerHTML = '<p class="er">' + UI.icon('alert') + '<span>' + esc(m) + '</span></p>' + (copy ? '<button type="button" class="btn-text" data-a="copy">' + UI.icon('copy') + 'คัดลอกคำตอบไปส่งทาง LINE แทน</button>' : ''); }
  function rows() {
    var L = Q.filter(ans).map(function (q) { var a = A[q.no], v = ans(q); return { no: q.no, t: q.t, v: v, c: a.c || '', same: v === q.o[0] }; });
    return A.more ? L.concat({ t: 'ความเห็นอื่น', v: '', c: A.more }) : L;
  }
  function send() {
    var who = UI.clean($('#who').value), b = $('#sf .btn-plum');
    if (who.length < 2) { fail('กรอกชื่อผู้ตอบ'); $('#who').focus(); return; }
    A.who = who; UI.store.set(KEY, A); b.classList.add('busy'); $('#sEr').innerHTML = '<p class="help">กำลังส่งคำตอบ</p>';
    var L = rows(), was = JSON.stringify(L);
    UI.api('review', { name: who, answers: L, nonce: nonce }).then(function (r) {
      A.sent = r.at; A.edited = JSON.stringify(rows()) !== was; UI.store.set(KEY, A); count();
      if (!$('#sf')) { UI.toast('ส่งคำตอบแล้ว'); return; }
      dialog('<h2 id="dh" class="ok">ส่งคำตอบแล้ว</h2><p>ผู้ดูแลเว็บจะปรับเว็บตามคำตอบชุดนี้ ถ้าต้องการเปลี่ยนคำตอบ แก้ในหน้านี้แล้วกดส่งอีกครั้งได้</p><div class="acts"><button type="button" class="btn btn-plum" data-a="close">ปิด</button><a class="btn btn-line" href="./">ดูหน้าเว็บ</a></div>');
    }, function (e) { if (!$('#sf')) { UI.toast(e.message); return; } b.classList.remove('busy'); fail(e.message, true); });
  }

  document.addEventListener('change', function (ev) { var m = /^r(\d+)$/.exec(ev.target.name || ''); if (!m) return; (A[m[1]] = A[m[1]] || {}).v = ev.target.value; if (ev.target.value === OTHER) document.getElementById('c' + m[1]).focus(); keep(); });
  document.addEventListener('input', function (ev) { var c = ev.target.getAttribute('data-c'); if (c) (A[c] = A[c] || {}).c = UI.clean(ev.target.value); else if (ev.target.id === 'more') A.more = ev.target.value.trim(); else return; keep(); });
  document.addEventListener('submit', function (ev) { if (ev.target.id === 'sf') { ev.preventDefault(); send(); } });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'), a = b && b.getAttribute('data-a');
    if (a === 'copy') UI.copy(text(), 'คัดลอกแล้ว นำไปวางใน LINE ได้เลย'); else if (a === 'close') close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  $('#send').addEventListener('click', ask);
  count();
})();

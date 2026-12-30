/* เว็บรับสมัครพรตนิทรรศ 69 : หน้าแรก รายละเอียดรายการ ฟอร์มสมัคร ตรวจสอบใบสมัคร */
(function () {
  'use strict';
  var CFG = window.PROT_CONFIG, D = window.PROT_DATA, UI = window.UI, esc = UI.esc, ic = UI.icon;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var EV = {}, GR = {};
  D.groups.forEach(function (g) { GR[g.id] = g; });
  D.events.forEach(function (e) { EV[e.id] = e; e.g = GR[e.group]; });

  /* ค่าที่เจ้าหน้าที่ปรับได้จาก Google Sheet (เริ่มจากค่าในไฟล์ข้อมูล แล้วทับด้วยค่าจากระบบ) */
  var INFO = { state: 'open', closeAt: D.closeAt, trackCloseAt: D.trackCloseAt, phone: D.contactPhone, notice: '', schools: [] };

  /* ---------- ข้อความที่ใช้ซ้ำ ---------- */
  function gradeText(e) { var g = e.grades; return 'ป.' + g[0] + (g.length > 1 ? '–' + g[g.length - 1] : ''); }
  function typeText(e) { return e.type === 'team' ? 'ทีมละ ' + e.size + ' คน' : 'เดี่ยว'; }
  function quotaText(e) { return e.type === 'team' ? 'ไม่เกิน ' + e.quota + ' ทีม' : 'ไม่เกิน ' + e.quota + ' คน'; }
  function sexText(e) { return e.sexes.length === 1 ? (e.sexes[0] === 'ด.ช.' ? 'เฉพาะนักเรียนชาย' : 'เฉพาะนักเรียนหญิง') : ''; }
  function vars(e) { return '--c:' + e.g.color + ';--tint:' + e.g.tint + ';--deep:' + e.g.deep; }
  function img(n, w, extra) { return '<img src="assets/img/' + n + '.webp" width="' + w + '" height="' + w + '" alt=""' + (extra || '') + '>'; }
  function timeHtml(e) { return e.time ? esc(e.time) : '<span class="wait">รอประกาศ</span>'; }
  function isOpen() { return INFO.state === 'open' && Date.now() <= new Date(INFO.closeAt).getTime(); }
  function trackOpen() { return Date.now() <= new Date(INFO.trackCloseAt).getTime(); }
  function unit(e) { return e.type === 'team' ? 'ทีม' : 'คน'; }

  /* ---------- ข้อมูลที่กำลังกรอก ---------- */
  var KEY = 'prot69.draft', KEY_EDIT = 'prot69.edit';
  function nobody() { return { name: '', phone: '', email: '' }; }
  function blank() { return { v: 1, school: '', people: [nobody(), nobody()], ev: {}, stash: {}, agree: false, nonce: UI.uid(), edit: null }; }
  function load(k) { var x = UI.store.get(k); return x && x.v === 1 && x.ev && x.people ? x : null; }
  var F = load(KEY_EDIT) || load(KEY) || blank();
  Object.keys(F.ev).forEach(function (id) { if (!EV[id]) delete F.ev[id]; });
  var saveTimer;
  function save(now) {
    clearTimeout(saveTimer);
    var go = function () { UI.store.set(F.edit ? KEY_EDIT : KEY, F); };
    if (now) go(); else saveTimer = setTimeout(go, 250);
  }
  window.addEventListener('pagehide', function () { save(true); });

  function person() { return { sex: '', name: '', grade: '', track: '' }; }
  function newEntry(e) {
    var s = [], n = e.type === 'team' ? e.size : 1;
    for (var i = 0; i < n; i++) { var p = person(); if (e.sexes.length === 1) p.sex = e.sexes[0]; s.push(p); }
    return { students: s, coaches: [''] };
  }
  function picked() { return D.events.filter(function (e) { return F.ev[e.id]; }); }
  function toggle(id, on) {
    var e = EV[id];
    if (on === undefined) on = !F.ev[id];
    if (on && !F.ev[id]) { F.ev[id] = F.stash[id] || newEntry(e); delete F.stash[id]; }
    if (!on && F.ev[id]) { F.stash[id] = F.ev[id]; delete F.ev[id]; }
    F.nonce = UI.uid();
    save(true);
    return on;
  }

  /* ==================================================================
     หน้าแรก
     ================================================================== */
  var filter = 'all';

  function renderStatic() {
    $('#menuIcon').innerHTML = ic('menu');
    $('#reviewBar').hidden = !CFG.review;
    if (UI.isDemo) $('#reviewText').textContent = 'ข้อมูลที่ลองกรอกยังไม่ส่งถึงโรงเรียน';
    $('#podium').innerHTML = [1, 0, 2].map(function (i) {
      var p = D.prizes[i];
      return '<li class="p' + (i + 1) + '"><span>' + p.rank.replace('อันดับ', '<br>อันดับ') + '</span><b>' + p.amount + '</b><small>บาท</small></li>';
    }).join('');
    $('#prizeNotes').innerHTML = D.prizeNotes.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    $('#mapBtn').innerHTML = ic('pin') + 'เปิดแผนที่';
  }

  function renderHome() {
    var left = UI.daysLeft(INFO.closeAt), close = $('#heroClose');
    if (!isOpen()) close.innerHTML = INFO.state === 'soon' ? 'ยังไม่เปิดรับสมัคร' : '<b>ปิดรับสมัครแล้ว</b>';
    else close.innerHTML = 'รับสมัครถึง' + UI.dateLong(INFO.closeAt) + (left === 0 ? ' <b>วันนี้วันสุดท้าย</b>' : left > 0 ? ' <b>เหลืออีก ' + left + ' วัน</b>' : '');

    var note = $('#notice'); note.textContent = INFO.notice; note.hidden = !INFO.notice;
    $('#facts').innerHTML =
      '<div><dt>' + ic('calendar') + 'วันแข่งขัน</dt><dd>' + UI.dateMid(D.eventDate) + '<small>โรงเรียนพรตพิทยพยัต</small></dd></div>' +
      '<div><dt>' + ic('clock') + 'ปิดรับสมัคร</dt><dd class="hot">' + UI.dateMid(INFO.closeAt) + '<small>ส่งและแก้ไขใบสมัครผ่านเว็บนี้</small></dd></div>' +
      '<div><dt>' + ic('users') + 'รับสมัคร</dt><dd>ประถมศึกษาปีที่ 4–6<small>' + D.events.length + ' รายการ ทั้งเดี่ยวและทีม</small></dd></div>' +
      '<div><dt>' + ic('trophy') + 'รางวัลชนะเลิศ</dt><dd>500 บาททุกรายการ<small>เกียรติบัตรแก่ผู้เข้าร่วมทุกคน</small></dd></div>';

    var d = function (iso, h, p, main) {
      var x = UI.dateParts(iso);
      return '<li' + (main ? ' class="main"' : '') + '><p class="d"><b>' + x.d + '</b><span>' + x.ms + ' ' + x.y + '</span></p><div><h3>' + h + '</h3><p>' + p + '</p></div></li>';
    };
    $('#dates').innerHTML =
      d(INFO.closeAt, 'วันสุดท้ายของการรับสมัคร', 'วัน' + UI.dateParts(INFO.closeAt).day + ' ส่งและแก้ไขได้ถึง ' + UI.clock(INFO.closeAt)) +
      d(INFO.trackCloseAt, 'ส่งลิงก์ Backing Track', 'วัน' + UI.dateParts(INFO.trackCloseAt).day + ' เฉพาะขับร้องเพลงสากล') +
      d(D.eventDate, 'วันแข่งขัน', 'วัน' + UI.dateParts(D.eventDate).day + ' ณ โรงเรียนพรตพิทยพยัต', true);

    $('#placeTable tbody').innerHTML = D.events.map(function (e) {
      return '<tr><td class="t-n"><a href="#/event/' + e.id + '">' + esc(e.name) + '</a></td><td class="t-g">' + esc(e.g.name) + '</td>' +
        '<td class="t-t"><span class="on-m">เวลา </span>' + timeHtml(e) + '</td><td class="t-p">' + esc(e.place) + '</td><td class="t-c">' + esc(e.coord) + '</td></tr>';
    }).join('');

    renderFaq();
    var tel = $('#telBtn'); tel.innerHTML = ic('phone') + 'โทร ' + esc(INFO.phone); tel.href = 'tel:' + UI.digits(INFO.phone);
    renderFilters(); renderCards();
  }

  function renderFaq() {
    var bring = D.events.filter(function (e) { return e.bring; }).map(function (e) {
      return '<li><b>' + esc(e.name) + '</b> ' + e.bring.map(esc).join(', ') + '</li>';
    }).join('');
    var q = [
      ['โรงเรียนหนึ่งส่งนักเรียนได้กี่คน', 'ประเภทเดี่ยวส่งได้ไม่เกิน 2 หรือ 3 คนต่อรายการ ประเภททีมส่งได้ไม่เกิน 2 ทีม ทีมละ 3 คน จำนวนของแต่ละรายการแสดงไว้ในหน้ารายละเอียด ถ้าโรงเรียนเดียวกันส่งหลายใบสมัคร ระบบจะนับจำนวนรวมกัน'],
      ['นักเรียน 1 คนสมัครได้หลายรายการหรือไม่', 'ไม่ได้ นักเรียนสมัครได้คนละ 1 รายการ ถ้าใส่ชื่อเดียวกันในสองรายการ ระบบจะแจ้งให้แก้ก่อนส่ง'],
      ['ส่งใบสมัครแล้วแก้ไขรายชื่อได้หรือไม่', 'แก้ไขได้จนถึง' + UI.dateLong(INFO.closeAt) + ' เปิดหน้า <a href="#/check">ตรวจสอบใบสมัคร</a> แล้วกรอกเลขที่ใบสมัครกับเบอร์โทรศัพท์ผู้ประสานงานที่ให้ไว้ตอนสมัคร'],
      ['ลืมเลขที่ใบสมัครต้องทำอย่างไร', 'ดูในอีเมลยืนยันที่ระบบส่งให้หลังสมัคร หรือเปิดหน้า <a href="#/check">ตรวจสอบใบสมัคร</a> แล้วกด “ลืมเลขที่ใบสมัคร” ระบบค้นให้จากชื่อโรงเรียนกับเบอร์โทรศัพท์ผู้ประสานงาน'],
      ['ไม่ได้รับอีเมลยืนยันต้องทำอย่างไร', 'ดูในกล่องจดหมายขยะ (Spam) ก่อน ถ้าไม่พบ เปิดหน้า <a href="#/check">ตรวจสอบใบสมัคร</a> แล้วกด “ส่งเข้าอีเมลอีกครั้ง” ถ้ากรอกอีเมลผิด ให้กดแก้ไขใบสมัครแล้วเปลี่ยนอีเมล'],
      ['ยังไม่มีไฟล์ Backing Track สมัครขับร้องเพลงสากลก่อนได้หรือไม่', 'ได้ ส่งรายชื่อก่อน แล้วกลับมาเติมลิงก์ในหน้าตรวจสอบใบสมัครภายใน' + UI.dateLong(INFO.trackCloseAt)],
      ['แต่ละรายการต้องเตรียมอะไรมาบ้าง', '<ul class="dots">' + bring + '</ul><p style="margin-top:10px">รายการที่ไม่ได้ระบุไว้ข้างต้น ในเกณฑ์การแข่งขันไม่ได้กำหนดให้เตรียมอุปกรณ์</p>']
    ];
    $('#faqList').innerHTML = q.map(function (x) {
      return '<details><summary>' + x[0] + ic('down') + '</summary><div>' + x[1] + '</div></details>';
    }).join('');
  }

  function renderFilters() {
    var n = { all: D.events.length };
    D.events.forEach(function (e) { n[e.group] = (n[e.group] || 0) + 1; });
    $('#filters').innerHTML = [{ id: 'all', name: 'ทั้งหมด' }].concat(D.groups).map(function (g) {
      return '<button type="button" class="chip" data-f="' + g.id + '" aria-pressed="' + (filter === g.id) + '">' + g.name + (n[g.id] > 1 ? ' <small>' + n[g.id] + '</small>' : '') + '</button>';
    }).join('');
  }

  function pickBtn(e) {
    var on = !!F.ev[e.id], closed = e.open === false || !isOpen();
    if (closed) return '<button type="button" class="pick" disabled>' + (INFO.state === 'soon' ? 'ยังไม่เปิดรับ' : 'ปิดรับสมัคร') + '</button>';
    return '<button type="button" class="pick" data-pick="' + e.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'ยกเลิกการเลือก ' : 'เลือก ') + esc(e.name) + '">' + (on ? ic('check') + 'เลือกแล้ว' : ic('plus') + 'เลือก') + '</button>';
  }

  function renderCards() {
    var list = D.events.filter(function (e) { return filter === 'all' || e.group === filter; });
    $('#filterNote').textContent = filter === 'all' ? '' : 'กลุ่มสาระฯ ' + GR[filter].name + ' มี ' + list.length + ' รายการ';
    $('#cards').innerHTML = list.map(function (e) {
      return '<li class="card' + (F.ev[e.id] ? ' on' : '') + '" style="' + vars(e) + '" data-card="' + e.id + '">' +
        '<div class="card-pic">' + img(e.img, 158, ' loading="lazy"') + '</div>' +
        '<div class="card-in"><p class="card-g">' + esc(e.g.name) + '</p>' +
        '<h3><a href="#/event/' + e.id + '">' + esc(e.name) + (e.sub ? '<small>' + esc(e.sub) + '</small>' : '') + '</a></h3>' +
        '<p class="card-meta"><span>' + gradeText(e) + ' ' + typeText(e) + '</span><span>โรงเรียนละ' + quotaText(e) + '</span></p></div>' +
        '<div class="card-act">' + pickBtn(e) + '<a class="more" href="#/event/' + e.id + '" tabindex="-1" aria-hidden="true">ดูเกณฑ์</a></div></li>';
    }).join('');
  }

  function renderTray() {
    var p = picked(), show = p.length > 0 && !/^(apply|done|check)/.test(route.name) && isOpen();
    $('#tray').hidden = !show;
    document.body.classList.toggle('has-tray', show);
    if (!show) return;
    $('#trayCount').textContent = (F.edit ? 'กำลังแก้ไข ' + F.edit.no + ' : ' : '') + 'เลือกแล้ว ' + p.length + ' รายการ';
    $('#trayNames').textContent = p.map(function (e) { return e.name; }).join(', ');
  }

  /* ==================================================================
     หน้ารายละเอียดรายการ
     ================================================================== */
  function widget(name, e) {
    if (name === 'math') {
      return '<div class="mx"><div class="mx-q" role="img" aria-label="โจทย์ที่สุ่มได้ 4 9 5 7 ผลลัพธ์ 88"><b>4</b><b>9</b><b>5</b><b>7</b><i>ผลลัพธ์</i><b class="r">88</b></div>' +
        '<div class="mx-a"><span>9 × 7 = 63</span><span>√<span class="root">4</span> = 2</span><span>5<sup>2</sup> = 25</span><span>63 + 25 = 88</span></div>' +
        '<p>หรือเขียนเป็นสมการเดียวก็ได้ คือ (9 × 7) + 5<sup>√4</sup> = 88</p></div>' +
        '<div class="sheet" role="img" aria-label="แบบกระดาษคำตอบ"><p>ชื่อ-สกุล................................โรงเรียน................................เลขที่............ข้อ........</p><div><span><u>วิธีการและคำตอบ</u></span><span><u>พื้นที่สำหรับทดเลข</u></span></div></div><p class="cap">แบบกระดาษคำตอบที่ใช้ในการแข่งขัน</p>';
    }
    if (name === 'rocket') {
      return '<svg class="field" viewBox="0 0 440 226" style="background:' + e.g.tint + '" role="img" aria-label="ผังสนาม จุดยิงห่างจากเป้าหมาย 50 เมตร เป้าหมายอยู่กลางวงกลมรัศมี 3 เมตร">' +
        '<g font-family="Kanit,Anuphan,sans-serif" font-weight="700" fill="' + e.g.deep + '" text-anchor="middle">' +
        '<circle cx="342" cy="124" r="84" fill="#fff" stroke="' + e.g.color + '" stroke-width="2.500"/>' +
        '<rect x="16" y="104" width="40" height="40" rx="7" fill="' + e.g.color + '"/><path d="M36 96l7 11v19H29v-19z" fill="#ffd23f"/>' +
        '<path d="M74 124H328" stroke="#c44a06" stroke-width="3" stroke-dasharray="9 7"/><path d="M64 124l12-6v12zM338 124l-12-6v12z" fill="#c44a06"/>' +
        '<text x="160" y="110" font-size="23">50 เมตร</text><text x="36" y="167" font-size="17">จุดยิง</text>' +
        '<path d="M342 124V76" stroke="#221433" stroke-width="3"/><path d="M343 76l27 9-27 10z" fill="#e87700"/>' +
        '<path d="M343 125l58 58" stroke="#221433" stroke-width="2.500"/><text x="322" y="174" font-size="17">รัศมี 3 เมตร</text><text x="342" y="28" font-size="17">เป้าหมาย</text>' +
        '</g></svg><p class="cap">ถ้าจรวดตกนอกวงกลม บันทึกสถิติครั้งนั้นที่ระยะ 3.00 เมตร</p>';
    }
    if (name === 'origami') {
      return '<ul class="ori">' +
        '<li>' + img('dog', 150) + '<b>ชิ้นที่ 1 หน้าสุนัข</b><span>แบบบังคับ</span><span class="t">5 นาที</span></li>' +
        '<li>' + img('origami', 150) + '<b>ชิ้นที่ 2 นกกระเรียน</b><span>แบบบังคับ</span><span class="t">15 นาที</span></li>' +
        '<li><svg viewBox="0 0 150 150" aria-hidden="true"><g fill="none" stroke="' + e.g.color + '" stroke-width="3" stroke-dasharray="7 6"><rect x="20" y="34" width="66" height="66" rx="4" fill="#fff" transform="rotate(-8 53 67)"/><rect x="62" y="52" width="66" height="66" rx="4" fill="#fff" transform="rotate(7 95 85)"/></g><g fill="' + e.g.deep + '" font-family="Kanit" font-weight="700" font-size="34" text-anchor="middle"><text x="50" y="78">3</text><text x="98" y="99">4</text></g></svg><b>ชิ้นที่ 3 และ 4 เลือกเอง</b><span>สัตว์ 2 ชนิด ไม่ซ้ำกับชิ้นที่ 1 และ 2</span><span class="t">30 นาที</span></li></ul>' +
        '<p class="cap">ภาพวาดประกอบแสดงรูปทรงของแบบบังคับ รูปต้นแบบอยู่ในเอกสารเกณฑ์การแข่งขันของโรงเรียน</p>';
    }
    if (name === 'futsal') {
      var L = [['30–35 ครั้ง', 15], ['36–40 ครั้ง', 16], ['41–45 ครั้ง', 17], ['46–50 ครั้ง', 18], ['51–55 ครั้ง', 19], ['56 ครั้งขึ้นไป', 20]];
      return '<ol class="stage"><li><b>ด่าน 1</b><div><h3>เดาะลูกฟุตซอล</h3><p>จับเวลา 1 นาที ต้องเดาะได้ 30 ครั้งขึ้นไป จึงจะมีสิทธิ์เข้าร่วมในด่านถัดไป คะแนนเต็ม 20 คะแนน</p>' +
        '<ul class="ladder">' + L.map(function (x) { return '<li>' + x[0] + '<b>' + x[1] + '</b>คะแนน</li>'; }).join('') + '</ul></div></li>' +
        '<li><b>ด่าน 2</b><div><h3>ยิงประตูโกลหนู</h3><p>ยิงให้เข้าเป้าที่กำหนดจากจุดที่กำหนดไว้ จำนวน 4 ลูก มีระยะ 5, 8 และ 10 คะแนน คะแนนเต็ม 40 คะแนน</p></div></li>' +
        '<li><b>ด่าน 3</b><div><h3>ฟุตซอลลิ่ง</h3><p>ยิงฟุตซอลให้โดนพินโบว์ลิ่ง 10 อันให้ล้ม คนหนึ่งมีโอกาสยิง 2 รอบ รอบละ 2 ครั้ง พินละ 2 คะแนน หากยิงล้มทั้งหมดภายในครั้งแรกจะได้เพิ่ม 5 คะแนน คะแนนเต็ม 40 คะแนน</p></div></li></ol>';
    }
    return '';
  }

  function renderEvent(id) {
    var e = EV[id], i = D.events.indexOf(e), prev = D.events[(i + 11) % 12], next = D.events[(i + 1) % 12];
    var on = !!F.ev[id], can = isOpen() && e.open !== false;
    var kv = function (icon, k, v) { return '<div>' + ic(icon) + '<dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    var sc = e.scores || [], max = e.scoreScale || e.total || (Math.max.apply(null, sc.map(function (s) { return s.pts; })));
    var bars = '<ul class="bars">' + sc.map(function (s) {
      return '<li><span>' + esc(s.label) + (s.note ? '<small>' + esc(s.note) + '</small>' : '') + '</span><b>' + s.pts + ' <small>คะแนน</small></b><i style="--v:' + Math.round(s.pts / max * 100) + '%"></i></li>';
    }).join('') + '</ul>' + (e.total && sc.length > 1 ? '<p class="bars-total"><span>รวม</span><span>' + e.total + ' คะแนน</span></p>' : '');
    var need = (e.bring ? '<h3>ต้องเตรียมมาเอง</h3><ul class="dots">' + e.bring.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      (e.provided ? '<h3>โรงเรียนเตรียมให้</h3><ul class="dots">' + e.provided.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
    var nav = function (x, t, a, b) { return '<a href="#/event/' + x.id + '">' + a + '<span><small>' + t + '</small>' + esc(x.name) + '</span>' + b + '</a>'; };

    $('#view').innerHTML = '<div class="page wrap" style="' + vars(e) + '">' +
      '<a class="crumb" href="#/events">' + ic('left') + 'รายการแข่งขันทั้งหมด</a>' +
      '<header class="ev-hero"><div><p class="ev-g">กลุ่มสาระการเรียนรู้' + esc(e.g.name) + '</p><h1 tabindex="-1">' + esc(e.name) + (e.sub ? '<small>' + esc(e.sub) + '</small>' : '') + '</h1>' +
      '<p class="ev-blurb">' + esc(e.blurb) + '</p>' +
      '<div class="ev-act">' + (can ? '<button type="button" class="btn btn-plum" data-go="' + id + '">' + (on ? 'กรอกรายชื่อรายการนี้' : 'สมัครรายการนี้') + '</button><button type="button" class="btn btn-line" data-keep="' + id + '">' + (on ? ic('check') + 'เลือกแล้ว กดเพื่อยกเลิก' : 'เลือกไว้ แล้วดูรายการอื่นต่อ') + '</button>' : '<button class="btn" disabled>ปิดรับสมัคร</button>') + '</div></div>' + img(e.img, 300) + '</header>' +
      '<div class="ev-grid"><article class="rules">' +
      e.sections.map(function (s) {
        var body = s.widget ? widget(s.widget, e) : s.table ? '<table class="mini"><tbody>' + s.table.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>'
          : '<ol class="num' + (s.items.length === 1 ? ' one' : '') + '">' + s.items.map(function (t) { return '<li>' + esc(t.replace('{trackClose}', UI.dateLong(INFO.trackCloseAt))) + '</li>'; }).join('') + '</ol>';
        return '<section><h2>' + esc(s.h) + '</h2>' + body + '</section>';
      }).join('') +
      (sc.length ? '<section><h2>' + (e.scoreHead || 'เกณฑ์การให้คะแนน') + '</h2>' + bars + (e.scoreNote ? '<p class="hint">' + esc(e.scoreNote) + '</p>' : '') + '</section>' : '') +
      (e.levels ? '<section><h2>' + e.levels.h + '</h2><table class="mini"><tbody>' + e.levels.rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></section>' : '') +
      '<section><h2>รางวัล</h2><ul class="ev-prize">' + D.prizes.map(function (p) { return '<li><span>' + p.rank + '</span><b>' + p.amount + ' บาท</b></li>'; }).join('') + '</ul>' +
      '<p class="hint">' + (e.prizeWord ? 'รางวัลมอบเป็น' + e.prizeWord + ' ' : '') + D.prizeNotes.join(' ') + '</p></section>' +
      '</article><aside class="ev-side"><div class="box"><h2>ข้อมูลการสมัคร</h2><dl class="kv">' +
      kv('user', 'ระดับชั้น', 'ประถมศึกษาปีที่ ' + e.grades[0] + '–' + e.grades[e.grades.length - 1] + (sexText(e) ? '<br>' + sexText(e) : '')) +
      kv('users', 'ประเภทและจำนวน', typeText(e) + '<br>โรงเรียนละ' + quotaText(e) + '<br>นักเรียนสมัครได้คนละ 1 รายการ') +
      kv('clock', 'เวลาที่ใช้แข่งขัน', esc(e.duration)) +
      kv('calendar', 'วันและเวลา', UI.dateMid(D.eventDate) + '<br>' + (e.time ? esc(e.time) : 'เวลา <span class="wait">รอประกาศ</span>')) +
      kv('pin', 'สถานที่', esc(e.place)) +
      kv('phone', 'ครูผู้ประสานงาน', esc(e.coord) + '<br><a class="nb" href="tel:' + UI.digits(INFO.phone) + '">โทร ' + esc(INFO.phone) + '</a>') +
      '</dl></div>' + (need ? '<div class="box need">' + need + '</div>' : '') + '</aside></div>' +
      '<nav class="pager" aria-label="รายการอื่น">' + nav(prev, 'รายการก่อนหน้า', img(prev.img, 64), '') + nav(next, 'รายการถัดไป', '', img(next.img, 64)) + '</nav></div>';
  }

  /* ==================================================================
     ฟอร์มสมัคร
     ================================================================== */
  var STEP = ['เลือกรายการ', 'โรงเรียน', 'รายชื่อ', 'ตรวจทาน'];
  var used = { key: '', map: {}, apps: 0 };      // จำนวนที่โรงเรียนนี้สมัครไว้แล้วในใบอื่น
  var openAcc = '';                             // รายการที่กางอยู่ในขั้นรายชื่อ

  function errBox(id) { return '<p class="er" id="e-' + id + '" hidden></p>'; }
  function setErr(id, msg) {
    var b = document.getElementById('e-' + id), f = document.getElementById(id);
    if (b) { b.hidden = !msg; b.innerHTML = msg ? ic('alert') + '<span>' + esc(msg) + '</span>' : ''; }
    if (f) { if (msg) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'e-' + id); } else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); } }
  }
  function showErrs(list) {
    $$('.er').forEach(function (n) { n.hidden = true; });
    $$('[aria-invalid]').forEach(function (n) { n.removeAttribute('aria-invalid'); });
    list.forEach(function (x) { setErr(x.id, x.msg); });
    if (!list.length) return true;
    var f = document.getElementById(list[0].id) || document.getElementById('e-' + list[0].id);
    if (f) {
      var t = f.matches('input,select,button') ? f : $('input,button', f) || f;
      t.focus({ preventScroll: true });
      var y = f.getBoundingClientRect().top + window.pageYOffset - 150; window.scrollTo(0, Math.max(0, y));
    }
    UI.toast(list.length === 1 ? 'ยังมี 1 จุดที่ต้องแก้' : 'ยังมี ' + list.length + ' จุดที่ต้องแก้');
    return false;
  }

  /* ---------- ชื่อบุคคล ---------- */
  var MARK = '(?![\\u0E30-\\u0E3A\\u0E47-\\u0E4E])';
  var RE_BOY = new RegExp('^(เด็กชาย|ด\\s?\\.\\s?ช\\s?\\.?|นาย' + MARK + ')\\s*');
  var RE_GIRL = new RegExp('^(เด็กหญิง|ด\\s?\\.\\s?ญ\\s?\\.?|นางสาว|น\\s?\\.\\s?ส\\s?\\.?)\\s*');
  var RE_GRADE = /\s*(?:ชั้น)?\s*(?:ประถมศึกษาปีที่|ประถม|ป\s?\.?)\s*([1-6])(?:\s*\/\s*\d+)?\s*$/;
  function parseStudent(text) {
    var s = UI.clean(String(text).replace(/\t/g, ' ')).replace(/^\d+\s*[.)]?\s+|^\d+[.)]\s*/, ''), r = { sex: '', grade: '', name: '' }, m;
    if ((m = s.match(RE_GRADE))) { r.grade = +m[1]; s = s.slice(0, m.index).trim(); }
    if (RE_BOY.test(s)) { r.sex = 'ด.ช.'; s = s.replace(RE_BOY, ''); } else if (RE_GIRL.test(s)) { r.sex = 'ด.ญ.'; s = s.replace(RE_GIRL, ''); }
    r.name = s.trim();
    return r;
  }
  function nameProblem(s, who) {
    s = UI.clean(s);
    if (!s) return 'กรอกชื่อและนามสกุล' + (who || '');
    var bad = s.replace(/[\u0E01-\u0E3A\u0E40-\u0E4Ea-zA-Z .'’()\-]/g, '');
    if (bad) return 'ชื่อมีอักขระที่ใช้ไม่ได้ (' + bad.slice(0, 5) + ')';
    if (s.split(' ')[0].length < 2) return 'ชื่อสั้นเกินไป';
    if (s.indexOf(' ') < 0) return 'ยังไม่มีนามสกุล เว้นวรรคหลังชื่อแล้วพิมพ์นามสกุล ถ้าไม่มีนามสกุลให้ใส่ขีด (-)';
    return '';
  }
  function linkFix(v) { v = UI.clean(v).replace(/\s/g, ''); return v && !/^[a-z][a-z\d+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+/.test(v) ? 'https://' + v : v; }
  function linkBad(v) { return !/^https?:\/\/[^\s\/]+\.\S+/i.test(v); }
  function nkey(s) { return UI.clean(s).replace(/\s/g, ''); }
  function filled(p) { return !!(UI.clean(p.name)); }
  function limit(e) {                              // จำนวนคนสูงสุดที่กรอกได้ในใบนี้
    var u = used.map[e.id] || 0;
    return Math.max(0, e.quota - u) * e.size;
  }

  function stepProblems(n) {
    var L = [], p = picked();
    if (n === 1 && !p.length) L.push({ id: 'pickErr', msg: 'เลือกอย่างน้อย 1 รายการก่อนไปขั้นถัดไป' });
    if (n === 2) {
      var sc = UI.schoolText(F.school);
      if (!sc) L.push({ id: 'school', msg: 'กรอกชื่อโรงเรียน' }); else if (sc.length < 11) L.push({ id: 'school', msg: 'ชื่อโรงเรียนสั้นเกินไป' });
      F.people.forEach(function (x, i) {
        var has = UI.clean(x.name) || UI.clean(x.phone) || UI.email(x.email);
        if (i > 0 && !has) return;
        var a = nameProblem(x.name), b = UI.phoneProblem(x.phone), c = i && !UI.email(x.email) ? '' : UI.emailProblem(x.email);
        if (a) L.push({ id: 'pn' + i, msg: a }); if (b) L.push({ id: 'pp' + i, msg: b }); if (c) L.push({ id: 'pe' + i, msg: c });
      });
    }
    if (n === 3) p.forEach(function (e) { L = L.concat(eventProblems(e)); });
    if (n === 4 && !F.agree) L.push({ id: 'agree', msg: 'ทำเครื่องหมายรับรองข้อมูลก่อนส่งใบสมัคร' });
    return L;
  }
  function eventProblems(e) {
    var L = [], x = F.ev[e.id], seen = {}, max = limit(e), other = {}, all = picked();
    all.slice(0, all.indexOf(e)).forEach(function (o) { F.ev[o.id].students.forEach(function (s) { if (filled(s)) other[nkey(s.name)] = o.name; }); });   // นักเรียนสมัครได้คนละ 1 รายการ
    if (max === 0) return [{ id: 'q-' + e.id, ev: e.id, msg: 'โรงเรียนนี้สมัครรายการนี้ครบจำนวนแล้ว กรุณานำรายการนี้ออก' }];
    if (x.students.length > max) L.push({ id: 'q-' + e.id, ev: e.id, msg: 'รายการนี้กรอกได้อีกไม่เกิน ' + max / e.size + ' ' + unit(e) });
    x.students.forEach(function (s, i) {
      var k = e.id + '-' + i, m = nameProblem(s.name);
      if (m) L.push({ id: 'n-' + k, ev: e.id, msg: m });
      else { var kk = nkey(s.name); if (seen[kk]) L.push({ id: 'n-' + k, ev: e.id, msg: 'ชื่อนี้ซ้ำกับนักเรียนคนก่อนหน้าในรายการนี้' }); else if (other[kk]) L.push({ id: 'n-' + k, ev: e.id, msg: 'ชื่อนี้อยู่ในรายการ' + other[kk] + 'แล้ว นักเรียนสมัครได้คนละ 1 รายการ' }); seen[kk] = 1; }
      if (e.sexes.indexOf(s.sex) < 0) L.push({ id: 's-' + k, ev: e.id, msg: 'เลือกคำนำหน้า' });
      if (e.grades.indexOf(+s.grade) < 0) L.push({ id: 'g-' + k, ev: e.id, msg: 'เลือกชั้น' });
      if (e.track && UI.clean(s.track) && linkBad(linkFix(s.track))) L.push({ id: 't-' + k, ev: e.id, msg: 'ลิงก์ไม่ถูกต้อง คัดลอกลิงก์แชร์ของไฟล์มาวางทั้งบรรทัด' });
    });
    x.coaches.forEach(function (c, i) { if (i > 0 && !UI.clean(c)) return; var m = nameProblem(c, 'ครูผู้ฝึกซ้อม'); if (m) L.push({ id: 'c-' + e.id + '-' + i, ev: e.id, msg: m }); });
    return L;
  }

  function progHtml(n) {
    return '<ol class="prog">' + STEP.map(function (t, i) {
      var k = i + 1;
      return '<li' + (k === n ? ' aria-current="step"' : k < n ? ' class="done"' : '') + '>' + (k < n ? '<button type="button" data-step="' + k + '">' + t + '</button>' : t) + '</li>';
    }).join('') + '</ol>';
  }
  function editNote() {
    return F.edit ? '<div class="note">' + ic('edit') + '<div><p>กำลังแก้ไขใบสมัคร <b>' + esc(F.edit.no) + '</b> ข้อมูลเดิมยังไม่เปลี่ยนจนกว่าจะกดบันทึกในขั้นสุดท้าย</p><p><button type="button" class="btn-text" data-act="cancelEdit" style="padding-left:0">ยกเลิกการแก้ไข</button></p></div></div>' : '';
  }
  function frame(n, body, nav) {
    $('#view').innerHTML = '<div class="page wrap form-page"><h1 tabindex="-1">' + (F.edit ? 'แก้ไขใบสมัคร' : 'สมัครแข่งขัน') + '</h1>' + progHtml(n) + editNote() + body + '<div class="form-nav">' + nav + '</div></div>';
  }

  function renderApply(n) {
    if (!isOpen()) {
      $('#view').innerHTML = '<div class="page wrap form-page"><div class="panel empty"><h1 tabindex="-1">' + (INFO.state === 'soon' ? 'ยังไม่เปิดรับสมัคร' : 'ปิดรับสมัครแล้ว') + '</h1><p>' + esc(INFO.notice || 'หากมีข้อสงสัย กรุณาติดต่อกลุ่มบริหารวิชาการ โทร ' + INFO.phone) + '</p><a class="btn btn-plum" href="#/check">ตรวจสอบใบสมัครที่ส่งแล้ว</a></div></div>';
      return;
    }
    if (n === 1) renderPick(); else if (n === 2) renderSchool(); else if (n === 3) renderNames(); else renderReview();
  }

  /* ขั้น 1 เลือกรายการ */
  function renderPick() {
    var h = D.groups.map(function (g) {
      var L = D.events.filter(function (e) { return e.group === g.id; });
      return '<fieldset class="opt-g" style="--c:' + g.color + ';border:0;padding:0;margin-inline:0"><legend style="padding:0"><h3>' + g.name + '</h3></legend><div class="opts">' + L.map(function (e) {
        var on = !!F.ev[e.id], full = !on && limit(e) === 0, off = full || e.open === false;
        return '<label class="opt' + (on ? ' on' : '') + (off ? ' off' : '') + '"><input type="checkbox" data-opt="' + e.id + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + '><span class="tick">' + ic('check') + '</span>' + img(e.img, 60) +
          '<span><b>' + esc(e.name) + '</b><small>' + gradeText(e) + ' ' + typeText(e) + ' ' + quotaText(e) + (sexText(e) ? ' ' + sexText(e) : '') + '</small>' +
          (e.open === false ? '<small class="left">ปิดรับรายการนี้แล้ว</small>' : full ? '<small class="left">โรงเรียนนี้สมัครครบแล้ว</small>' : '') + '</span></label>';
      }).join('') + '</div></fieldset>';
    }).join('');
    var has = !F.edit && (F.school || picked().length);
    frame(1, '<div class="panel"><h2>เลือกรายการที่จะส่งแข่งขัน</h2><p>เลือกได้หลายรายการในใบสมัครเดียว ขั้นต่อไปจะให้กรอกรายชื่อทีละรายการ</p>' + h + '<div id="pickErr" tabindex="-1"></div>' + errBox('pickErr') + '</div>',
      (has ? '<button type="button" class="btn-text" data-act="reset">' + ic('trash') + 'ล้างข้อมูลที่กรอกไว้</button>' : '') + '<span class="sp"></span><button type="button" class="btn btn-plum" data-act="next">ถัดไป' + (picked().length ? ' (' + picked().length + ' รายการ)' : '') + ic('right') + '</button>');
  }

  /* ขั้น 2 โรงเรียนและผู้ประสานงาน */
  function renderSchool() {
    var two = UI.clean(F.people[1].name) || UI.clean(F.people[1].phone) || UI.email(F.people[1].email) || F.two;
    var P = function (i) {
      return '<div class="person"><p class="lab" style="margin-top:20px">' + (i ? 'ผู้ประสานงานคนที่ 2 <small>(ถ้ามี)</small>' : 'ครูผู้ประสานงาน') + '</p><div class="two">' +
        '<div class="fld" style="margin-top:0"><label for="pn' + i + '">ชื่อ–นามสกุล</label><input type="text" id="pn' + i + '" data-p="' + i + '.name" value="' + esc(F.people[i].name) + '" placeholder="เช่น นางสาวสมใจ รักเรียน" autocomplete="off" maxlength="80">' + errBox('pn' + i) + '</div>' +
        '<div class="fld phone-f"><label for="pp' + i + '">เบอร์โทรศัพท์</label><input type="tel" id="pp' + i + '" data-p="' + i + '.phone" value="' + esc(F.people[i].phone) + '" placeholder="08x-xxx-xxxx" inputmode="tel" autocomplete="off" maxlength="20">' + errBox('pp' + i) + '</div></div>' + (i ? '' : '<p class="help">เบอร์โทรศัพท์ใช้คู่กับเลขที่ใบสมัคร เมื่อต้องการเปิดดูหรือแก้ไขภายหลัง</p>') +
        '<div class="fld"><label for="pe' + i + '">อีเมล' + (i ? ' <small>(ถ้ามี)</small>' : '') + '</label><input type="text" id="pe' + i + '" data-p="' + i + '.email" value="' + esc(F.people[i].email) + '" placeholder="somjai@gmail.com" inputmode="email" autocomplete="' + (i ? 'off' : 'email') + '" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="100">' + errBox('pe' + i) + '<div class="guess" id="g' + i + '" role="status">' + guessHtml(i) + '</div><p class="help">' + (i ? 'ถ้ากรอก ระบบจะส่งอีเมลยืนยันให้ท่านนี้ด้วย' : 'หลังส่งใบสมัคร ระบบส่งเลขที่ใบสมัคร รายการที่สมัคร และไฟล์ใบสมัคร PDF ไปที่อีเมลนี้') + '</p></div></div>';
    };
    frame(2, '<div class="panel"><h2>โรงเรียนและผู้ประสานงาน</h2><p>โรงเรียนพรตพิทยพยัตจะติดต่อกลับทางเบอร์โทรศัพท์และอีเมลที่กรอกไว้ในหน้านี้</p>' +
      '<div class="fld"><label for="school">ชื่อโรงเรียน</label><input type="text" id="school" value="' + esc(F.school) + '" list="schoolList" placeholder="เช่น วัดลาดกระบัง" autocomplete="off" maxlength="100"><datalist id="schoolList">' + INFO.schools.map(function (s) { return '<option value="' + esc(s) + '">'; }).join('') + '</datalist><p class="help">พิมพ์ชื่อเต็ม ระบบใส่คำว่า “โรงเรียน” ให้เอง ชื่อนี้ใช้ออกเกียรติบัตร</p>' + errBox('school') + '</div><div id="quotaNote">' + quotaNote() + '</div>' +
      (CFG.review && !UI.isDemo && !F.edit ? '<div class="note">' + ic('info') + '<p>ช่วงตรวจเว็บ ถ้าจะลองส่งใบสมัคร ให้ใช้ชื่อโรงเรียนขึ้นต้นว่า “ทดสอบ” เช่น ทดสอบวิชาการ ใบทดสอบจะถูกลบก่อนเปิดรับสมัครจริง</p></div>' : '') +
      P(0) +
      (two ? P(1) : '<button type="button" class="add" data-act="two" style="margin-top:20px">' + ic('plus') + 'เพิ่มผู้ประสานงานคนที่ 2</button>') + '</div>',
      '<button type="button" class="btn btn-line" data-step="1">' + ic('left') + 'ย้อนกลับ</button><button type="button" class="btn btn-plum" data-act="next">ถัดไป' + ic('right') + '</button>');
  }
  function guessHtml(i) { var g = UI.emailGuess(F.people[i].email); return g ? '<p class="help">หมายถึง <b>' + esc(g) + '</b> <span class="nb">หรือไม่</span> <button type="button" class="btn-text" data-act="guess" data-i="' + i + '">ใช้อีเมลนี้</button></p>' : ''; }
  function quotaNote() {
    if (!used.apps) return '';
    var full = picked().filter(function (e) { return limit(e) === 0; });
    return '<div class="note">' + ic('info') + '<div><p>' + esc(UI.schoolText(F.school)) + ' มีใบสมัครในระบบแล้ว ' + used.apps + ' ใบ จำนวนที่ส่งได้จะนับรวมกัน</p>' +
      (full.length ? '<p>รายการที่ครบจำนวนแล้ว: ' + full.map(function (e) { return esc(e.name); }).join(', ') + '</p>' : '') +
      '<p>ถ้าต้องการแก้ไขรายชื่อเดิม ให้ใช้หน้า <a href="#/check">ตรวจสอบใบสมัคร</a></p></div></div>';
  }
  function fetchQuota() {
    var s = UI.schoolText(F.school);
    if (!s || s.length < 11) return Promise.resolve();
    var key = s + '|' + (F.edit ? F.edit.no : '');
    if (used.key === key) return Promise.resolve();
    return UI.api('quota', { school: s, except: F.edit ? F.edit.no : '' }).then(function (r) {
      used = { key: key, map: r.used || {}, apps: r.apps || 0 };
      var n = $('#quotaNote'); if (n) n.innerHTML = quotaNote();
    }, function () { /* ตรวจซ้ำอีกครั้งตอนส่ง */ });
  }

  /* ขั้น 3 รายชื่อ */
  function accStatus(e) {
    var bad = eventProblems(e), x = F.ev[e.id], n = x.students.filter(filled).length;
    if (!bad.length) return '<span class="acc-s ok">' + ic('check') + (e.type === 'team' ? 'ครบ ' + x.students.length / e.size + ' ทีม' : 'ครบ ' + n + ' คน') + '</span>';
    return '<span class="acc-s">' + (n ? 'กรอกแล้ว ' + n + ' คน ยังไม่ครบ' : 'ยังไม่ได้กรอก') + '</span>';
  }
  function stuHtml(e, s, i) {
    var k = e.id + '-' + i, team = e.type === 'team', no = team ? i % e.size + 1 : i + 1;
    var canDel = !team && F.ev[e.id].students.length > 1;
    var seg = function (name, list, cur, label) {
      return '<div><span class="seg-l">' + label + '</span><div class="seg" role="radiogroup" aria-label="' + label + '" id="' + name + '-' + k + '">' + list.map(function (v) {
        var on = String(cur) === String(v[0]);
        return '<label' + (on ? ' class="on"' : '') + '><input type="radio" name="' + name + '-' + k + '" value="' + v[0] + '"' + (on ? ' checked' : '') + '>' + v[1] + '</label>';
      }).join('') + '</div></div>';
    };
    return '<div class="stu" data-ev="' + e.id + '" data-i="' + i + '"><div class="stu-h"><span>นักเรียนคนที่ ' + no + '</span>' + (canDel ? '<button type="button" class="x" data-act="delStu">' + ic('trash') + 'ลบ</button>' : '') + '</div><div class="stu-g">' +
      seg('s', e.sexes.map(function (x) { return [x, x]; }), s.sex, 'คำนำหน้า') +
      '<div class="stu-n"><label class="seg-l" for="n-' + k + '">ชื่อ นามสกุล</label><input type="text" id="n-' + k + '" value="' + esc(s.name) + '" placeholder="ชื่อ เว้นวรรค นามสกุล" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="90"></div>' +
      seg('g', e.grades.map(function (x) { return [x, 'ป.' + x]; }), s.grade, 'ชั้น') + '</div>' +
      errBox('n-' + k) + errBox('s-' + k) + errBox('g-' + k) +
      (e.track ? '<div class="fld" style="margin-top:12px"><label for="t-' + k + '">ลิงก์ไฟล์ Backing Track <small>(ใส่ภายหลังได้ ถึง' + UI.dateMid(INFO.trackCloseAt) + ')</small></label><input type="url" id="t-' + k + '" value="' + esc(s.track) + '" placeholder="https://" autocomplete="off" inputmode="url" maxlength="500"><p class="help">ลิงก์ Google Drive หรือที่ฝากไฟล์อื่น ตั้งค่าให้ผู้ที่มีลิงก์เปิดได้</p>' + errBox('t-' + k) + '</div>' : '') + '</div>';
  }
  function namesOf(e) {
    var seen = {}, L = [], cur = F.ev[e.id].coaches.map(nkey);
    var add = function (n) { n = UI.clean(n); var k = nkey(n); if (n && !seen[k] && cur.indexOf(k) < 0 && !nameProblem(n)) { seen[k] = 1; L.push(n); } };
    F.people.forEach(function (p) { add(p.name); });
    picked().forEach(function (o) { if (o !== e) F.ev[o.id].coaches.forEach(add); });
    return L.slice(0, 6);
  }
  function quickHtml(e) {
    var L = namesOf(e), room = F.ev[e.id].coaches.length < 2 || F.ev[e.id].coaches.some(function (c) { return !UI.clean(c); });
    return L.length && room ? L.map(function (n) { return '<button type="button" data-coach="' + esc(n) + '">ใช้ชื่อ ' + esc(n) + '</button>'; }).join('') : '';
  }
  function bodyHtml(e) {
    var x = F.ev[e.id], max = limit(e), h = '', team = e.type === 'team', i;
    if (max === 0) return '<div class="acc-b"><div class="note bad" id="q-' + e.id + '" tabindex="-1">' + ic('alert') + '<div><p>' + esc(UI.schoolText(F.school)) + ' สมัครรายการนี้ครบ ' + e.quota + ' ' + unit(e) + 'แล้วในใบสมัครอื่น</p><p><button type="button" class="btn btn-line btn-sm" data-act="dropEv" style="margin-top:8px">นำรายการนี้ออก</button></p></div></div></div>';
    if (max < e.quota * e.size) h += '<div class="note">' + ic('info') + '<p>โรงเรียนนี้สมัครไว้แล้ว ' + used.map[e.id] + ' ' + unit(e) + ' เพิ่มได้อีก ' + max / e.size + ' ' + unit(e) + '</p></div>';
    h += '<div id="q-' + e.id + '"></div>' + errBox('q-' + e.id);
    for (i = 0; i < x.students.length; i++) {
      if (team && i % e.size === 0) h += '<div class="team-h"><h4>ทีมที่ ' + (i / e.size + 1) + '</h4>' + (x.students.length > e.size ? '<button type="button" class="x" data-act="delTeam" data-t="' + i / e.size + '">' + ic('trash') + 'ลบทีมนี้</button>' : '') + '</div>';
      h += stuHtml(e, x.students[i], i);
    }
    if (x.students.length < max) h += '<button type="button" class="add" data-act="addStu">' + ic('plus') + (team ? 'เพิ่มทีมที่ ' + (x.students.length / e.size + 1) : 'เพิ่มนักเรียนคนที่ ' + (x.students.length + 1)) + '</button>';
    h += '<h4 class="sub-h">ครูผู้ฝึกซ้อม</h4>' + x.coaches.map(function (c, j) {
      return '<div class="coach"><div><label class="vh" for="c-' + e.id + '-' + j + '">ชื่อ–นามสกุลครูผู้ฝึกซ้อมคนที่ ' + (j + 1) + '</label><input type="text" id="c-' + e.id + '-' + j + '" data-c="' + j + '" value="' + esc(c) + '" placeholder="' + (j ? 'ครูผู้ฝึกซ้อมคนที่ 2' : 'ชื่อ–นามสกุลครูผู้ฝึกซ้อม') + '" autocomplete="off" maxlength="80">' + errBox('c-' + e.id + '-' + j) + '</div>' + (j ? '<button type="button" class="x" data-act="delCoach" aria-label="ลบครูผู้ฝึกซ้อมคนที่ 2">' + ic('trash') + 'ลบ</button>' : '') + '</div>';
    }).join('') + '<div class="quick" data-quick>' + quickHtml(e) + '</div>' +
      (x.coaches.length < 2 ? '<button type="button" class="btn-text" data-act="addCoach" style="padding-left:0">' + ic('plus') + 'เพิ่มครูผู้ฝึกซ้อมคนที่ 2</button>' : '');
    var L = picked(), nx = L[L.indexOf(e) + 1];
    h += '<div class="form-nav" style="margin-top:14px">' + '<button type="button" class="btn-text x" data-act="dropEv">' + ic('close') + 'ไม่ส่งรายการนี้</button>' + (nx ? '<button type="button" class="btn btn-line" data-act="nextEv" data-n="' + nx.id + '">รายการต่อไป: ' + esc(nx.name) + '</button>' : '') + '</div>';
    return '<div class="acc-b">' + h + '</div>';
  }
  function accHtml(e) {
    var op = openAcc === e.id;
    return '<section class="acc' + (op ? ' open' : '') + '" id="acc-' + e.id + '" data-acc="' + e.id + '" style="' + vars(e) + '"><h3 style="margin:0;font:inherit"><button type="button" class="acc-h" data-act="acc" aria-expanded="' + op + '">' + img(e.img, 58) +
      '<span><b>' + esc(e.name) + '</b><small>' + [gradeText(e), typeText(e), quotaText(e), sexText(e)].filter(Boolean).map(function (t) { return '<span class="nb">' + t + '</span>'; }).join(' ') + '</small></span><span data-st>' + accStatus(e) + '</span></button></h3>' + (op ? bodyHtml(e) : '') + '</section>';
  }
  function renderNames() {
    var L = picked();
    if (!L.length) { go('apply/1'); return; }
    if (!openAcc || !F.ev[openAcc]) { var f = L.filter(function (e) { return eventProblems(e).length; })[0]; openAcc = f ? f.id : ''; }
    frame(3, '<div class="panel"><h2>รายชื่อนักเรียนและครูผู้ฝึกซ้อม</h2><p>นักเรียนสมัครได้คนละ 1 รายการ ถ้ามีรายชื่อใน Excel หรือ Word ให้คัดลอกหลายบรรทัดมาวางในช่องชื่อคนแรกได้</p></div>' + L.map(accHtml).join(''),
      '<button type="button" class="btn btn-line" data-step="2">' + ic('left') + 'ย้อนกลับ</button><button type="button" class="btn btn-plum" data-act="next">ตรวจทาน' + ic('right') + '</button>');
  }
  var drawing = false;                              // ช่องที่ถูกถอดออกจากหน้าขณะวาดใหม่จะส่ง focusout ตามมา ต้องไม่นำค่าเก่ามาทับ
  function redrawAcc(id, focusId) {
    var n = document.getElementById('acc-' + id), d = document.createElement('div');
    d.innerHTML = accHtml(EV[id]); drawing = true; n.parentNode.replaceChild(d.firstChild, n); drawing = false;
    if (focusId) { var f = document.getElementById(focusId); if (f) f.focus(); }
  }
  function openEvent(id, scroll) {
    var old = openAcc; openAcc = id;
    if (old && F.ev[old] && document.getElementById('acc-' + old)) redrawAcc(old);
    if (id) { redrawAcc(id); if (scroll) { var y = document.getElementById('acc-' + id).getBoundingClientRect().top + window.pageYOffset - 88; window.scrollTo(0, y); } }
  }
  function refreshStatus() {                       // ชื่อที่แก้ในรายการหนึ่งอาจทำให้อีกรายการครบหรือไม่ครบ จึงปรับทุกหัวข้อ
    picked().forEach(function (e) {
      var n = document.getElementById('acc-' + e.id); if (!n) return;
      $('[data-st]', n).innerHTML = accStatus(e);
      if (!eventProblems(e).length) n.classList.remove('err');
    });
  }

  /* ขั้น 4 ตรวจทาน */
  function toApp() {                               // แปลงข้อมูลที่กรอกเป็นรูปแบบเดียวกับที่ระบบเก็บ
    return {
      school: UI.schoolText(F.school),
      people: F.people.map(function (p) { return { name: UI.clean(p.name), phone: UI.digits(p.phone), email: UI.email(p.email) }; }).filter(function (p) { return p.name; }),
      events: picked().map(function (e) {
        var x = F.ev[e.id];
        return {
          id: e.id, coaches: x.coaches.map(UI.clean).filter(Boolean),
          students: x.students.map(function (s, i) { var o = { sex: s.sex, name: UI.clean(s.name), grade: +s.grade, team: e.type === 'team' ? Math.floor(i / e.size) + 1 : 0 }; if (e.track) o.track = linkFix(s.track); return o; })
        };
      })
    };
  }
  function countStudents(a) { return a.events.reduce(function (n, e) { return n + e.students.length; }, 0); }
  function eventsHtml(a, edit) {
    return '<div class="sum">' + a.events.map(function (x) {
      var e = EV[x.id], teams = {}, body;
      var li = function (s) { return '<li>' + esc(s.sex + s.name) + ' <span class="cl">ป.' + s.grade + '</span>' + (e.track ? '<br><span class="cl">Backing Track: ' + (s.track ? esc(s.track.length > 46 ? s.track.slice(0, 46) + '…' : s.track) : 'ยังไม่ได้ส่งลิงก์') + '</span>' : '') + '</li>'; };
      if (e.type === 'team') {
        x.students.forEach(function (s) { (teams[s.team] = teams[s.team] || []).push(s); });
        body = Object.keys(teams).map(function (t) { return '<p>ทีมที่ ' + t + '</p><ol>' + teams[t].map(li).join('') + '</ol>'; }).join('');
      } else body = '<ol>' + x.students.map(li).join('') + '</ol>';
      return '<div class="sum-e">' + img(e.img, 52) + '<div><h3>' + esc(e.name) + '</h3>' + body + '<p>ครูผู้ฝึกซ้อม: ' + x.coaches.map(esc).join(', ') + '</p></div>' + (edit ? '<button type="button" class="btn-text" data-fix="' + e.id + '">' + ic('edit') + 'แก้ไข</button>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function peopleHtml(a) {
    return '<dl class="sum-top"><dt>โรงเรียน</dt><dd>' + esc(a.school) + '</dd>' + a.people.map(function (p, i) {
      return '<dt>ผู้ประสานงาน' + (a.people.length > 1 ? 'คนที่ ' + (i + 1) : '') + '</dt><dd>' + esc(p.name) + ' <span class="nb">โทร ' + esc(UI.phoneText(p.phone)) + '</span>' + (p.email ? ' <span class="eml">' + esc(p.email) + '</span>' : '') + '</dd>';
    }).join('') + '</dl>';
  }
  function renderReview() {
    for (var k = 1; k < 4; k++) if (stepProblems(k).length) { tell = k; go('apply/' + k); return; }
    var a = toApp();
    frame(4, '<div class="panel"><div class="sum-h"><h2>โรงเรียนและผู้ประสานงาน</h2><button type="button" class="btn-text" data-step="2">' + ic('edit') + 'แก้ไข</button></div>' + peopleHtml(a) + '</div>' +
      '<div class="panel"><h2>รายการที่ส่งแข่งขัน ' + a.events.length + ' รายการ</h2><p>นักเรียนรวม ' + countStudents(a) + ' คน กรุณาตรวจตัวสะกด เพราะใช้ออกเกียรติบัตร</p>' +
      eventsHtml(a, true) + '</div>' +
      '<div class="panel"><label class="agree" id="agree"><input type="checkbox" data-agree' + (F.agree ? ' checked' : '') + '><span class="tick">' + ic('check') + '</span><span>ข้าพเจ้ารับรองว่าข้อมูลข้างต้นถูกต้อง และได้รับความยินยอมจากนักเรียนหรือผู้ปกครองแล้ว ให้โรงเรียนพรตพิทยพยัตใช้ข้อมูลนี้เพื่อจัดการแข่งขัน ออกเกียรติบัตร และติดต่อกลับเท่านั้น</span></label>' + errBox('agree') + '<div id="sendErr"></div></div>',
      '<button type="button" class="btn btn-line" data-step="3">' + ic('left') + 'ย้อนกลับ</button><button type="button" class="btn btn-gold btn-lg" data-act="send">' + (F.edit ? 'บันทึกการแก้ไข' : 'ส่งใบสมัคร') + '</button>');
  }

  function send(btn) {
    if (!showErrs(stepProblems(4))) return;
    var a = toApp(), act = F.edit ? 'update' : 'submit';
    a.nonce = F.nonce;
    if (F.edit) { a.no = F.edit.no; a.rev = F.edit.rev; a.phone = F.edit.phone; }
    btn.classList.add('busy'); btn.disabled = true; $('#sendErr').innerHTML = '<p class="help" role="status">กำลังส่งข้อมูลและอีเมลยืนยัน ใช้เวลาประมาณ 10 วินาที กรุณาอย่าปิดหน้านี้</p>';
    UI.api(act, a).then(function (r) {
      var editing = !!F.edit;
      LAST = { app: r.app, phone: a.people[0].phone, edited: editing, mail: r.mail };
      if (editing) { UI.store.del(KEY_EDIT); F = load(KEY) || blank(); }
      else { UI.store.del(KEY); F = blank(); }
      used = { key: '', map: {}, apps: 0 }; openAcc = '';
      remember(r.app); UI.toast('');
      go('done');
    }, function (e) {
      btn.classList.remove('busy'); btn.disabled = false;
      if (e.code === 'quota' && e.data && e.data.used) { used.map = e.data.used; used.key = ''; }
      $('#sendErr').innerHTML = '<div class="note bad" role="alert">' + ic('alert') + '<div><p><b>ยังส่งไม่สำเร็จ</b></p><p>' + esc(e.message) + '</p></div></div>';
      $('#sendErr').scrollIntoView({ block: 'center' });
    });
  }

  /* ==================================================================
     ส่งสำเร็จ และตรวจสอบใบสมัคร
     ================================================================== */
  var LAST = null, MY = 'prot69.my';
  function remember(a) {
    var L = (UI.store.get(MY) || []).filter(function (x) { return x.no !== a.no; });
    L.unshift({ no: a.no, school: a.school }); UI.store.set(MY, L.slice(0, 5));
  }
  /* ผลการส่งอีเมลยืนยัน */
  function mailHtml() {
    var m = LAST.mail, to = m && (m.to || []).map(function (x) { return '<b class="eml">' + esc(x) + '</b>'; }).join(' และ ');
    if (!m || m.state === 'none') return '';
    if (UI.isDemo) return '<div class="note" role="status">' + ic('mail') + '<p>โหมดทดลองไม่ส่งอีเมลจริง เมื่อใช้งานจริงระบบจะส่งไปที่ ' + to + '</p></div>';
    if (m.state === 'sent') return '<div class="note ok" role="status">' + ic('mail') + '<div><p>ส่งอีเมลยืนยันพร้อมไฟล์ใบสมัคร PDF ไปที่ ' + to + ' แล้ว</p><p>ถ้าไม่พบภายใน 5 นาที ให้ดูในกล่องจดหมายขยะ (Spam)</p></div></div>';
    return '<div class="note" role="status">' + ic('mail') + '<div><p><b>ใบสมัครส่งถึงโรงเรียนพรตพิทยพยัตแล้ว แต่ยังไม่ได้ส่งอีเมลยืนยัน</b></p><p>' + esc(m.msg || '') + '</p>' + (m.state === 'fail' ? '<p><button type="button" class="btn-text" data-act="mail" style="padding-left:0">' + ic('refresh') + 'ส่งอีเมลอีกครั้ง</button></p>' : '') + '</div></div>';
  }
  function sendMail(b) {
    busy(b, true);
    UI.api('mail', { no: LAST.app.no, phone: LAST.phone, nonce: UI.uid() }).then(function (r) {
      LAST.mail = r.mail; UI.toast(UI.isDemo ? 'โหมดทดลองไม่ส่งอีเมลจริง' : r.mail.state === 'sent' ? 'ส่งอีเมลแล้ว' : 'ยังส่งอีเมลไม่ได้');
      if (route.name === 'done') renderDone(); else renderDetail();
      var n = $('#mailNote'); if (n) n.scrollIntoView({ block: 'center' });
    }, function (e) { busy(b, false); UI.toast(e.message); });
  }
  function actionsHtml(a, canEdit) {
    return '<div class="acts">' + (canEdit ? '<button type="button" class="btn btn-plum" data-act="edit">' + ic('edit') + 'แก้ไขใบสมัคร</button>' : '') +
      '<button type="button" class="btn btn-line" data-act="img">' + ic('image') + 'บันทึกเป็นภาพ</button>' +
      '<button type="button" class="btn btn-line" data-act="print">' + ic('print') + 'พิมพ์ใบสมัคร</button>' +
      '<button type="button" class="btn btn-line" data-act="copy">' + ic('copy') + 'คัดลอกสรุป</button>' +
      (LAST && LAST.view && a.status !== 'ยกเลิก' && a.people.some(function (p) { return p.email; }) ? '<button type="button" class="btn btn-line" data-act="mail">' + ic('mail') + 'ส่งเข้าอีเมลอีกครั้ง</button>' : '') + '</div>';
  }
  function trackHtml(a) {
    var x = a.events.filter(function (e) { return e.id === 'singing'; })[0];
    if (!x || !trackOpen()) return '';
    return '<div class="panel"><h2>ลิงก์ไฟล์ Backing Track</h2><p>ขับร้องเพลงสากล ส่งได้ถึง' + UI.dateLong(INFO.trackCloseAt) + '</p>' + x.students.map(function (s, i) {
      return '<div class="trk"><label for="tk' + i + '"><b>' + esc(s.sex + s.name) + '</b>' + (s.track ? ' <span class="st">ส่งแล้ว</span>' : ' <span class="st w">ยังไม่ได้ส่ง</span>') + '</label><form novalidate data-track="' + i + '"><input type="url" id="tk' + i + '" value="' + esc(s.track || '') + '" placeholder="https://" autocomplete="off" maxlength="500"><button class="btn btn-plum btn-sm">บันทึกลิงก์</button></form>' + errBox('tk' + i) + '</div>';
    }).join('') + '<p class="help">ใช้ลิงก์ Google Drive หรือที่ฝากไฟล์อื่น ตั้งค่าให้ผู้ที่มีลิงก์เปิดได้ เพื่อให้กรรมการตรวจไฟล์เสียงก่อนวันแข่งขัน</p></div>';
  }
  function renderDone() {
    if (!LAST) { go('check'); return; }
    var a = LAST.app;
    $('#view').innerHTML = '<div class="page wrap form-page"><div class="ticket"><div class="ticket-l"><h1 tabindex="-1">' + (LAST.edited ? 'บันทึกการแก้ไขแล้ว' : 'ส่งใบสมัครเรียบร้อยแล้ว') + '</h1><p style="margin-top:6px">' + esc(a.school) + ' ส่งแข่งขัน ' + a.events.length + ' รายการ นักเรียน ' + countStudents(a) + ' คน</p>' +
      '<p style="margin-top:10px">เก็บเลขที่ใบสมัครไว้ ใช้คู่กับเบอร์ <b class="nb">' + esc(UI.phoneText(a.people[0].phone)) + '</b> เพื่อเปิดดู แก้ไข <span class="nb">หรือพิมพ์ใบสมัคร</span>' + (isOpen() ? ' แก้ไขได้ถึง' + UI.dateLong(INFO.closeAt) : '') + '</p>' + actionsHtml(a, false) + '</div>' +
      '<div class="ticket-r"><small>เลขที่ใบสมัคร</small><b>' + esc(a.no) + '</b><small>พรตนิทรรศ 69<br>' + UI.dateLong(D.eventDate) + '</small></div></div>' +
      '<div id="mailNote">' + mailHtml() + '</div>' +
      (UI.isDemo ? '<div class="note">' + ic('info') + '<p>นี่คือการทดลอง ข้อมูลอยู่ในเครื่องนี้เท่านั้น ยังไม่ได้ส่งถึงโรงเรียนพรตพิทยพยัต</p></div>' : '') +
      '<div style="margin-top:16px">' + trackHtml(a) + '</div><div class="panel" style="margin-top:16px"><h2>รายการที่สมัคร</h2>' + eventsHtml(a) + '</div>' +
      '<div class="form-nav"><a class="btn btn-line" href="#/">กลับหน้าแรก</a><a class="btn-text" href="#/apply/1">ส่งใบสมัครอีกใบ</a></div></div>';
  }

  var CHECK = { mode: 'login', no: '', phone: '', school: '' };
  function renderCheck() {
    if (LAST && LAST.view) { renderDetail(); return; }
    var my = UI.store.get(MY) || [];
    var find = CHECK.mode === 'find';
    $('#view').innerHTML = '<div class="page wrap form-page"><h1 tabindex="-1">ตรวจสอบใบสมัคร</h1><div class="panel login" style="margin-top:18px">' +
      (find
        ? '<h2>ค้นหาเลขที่ใบสมัคร</h2><p>ใช้ชื่อโรงเรียนกับเบอร์โทรศัพท์ผู้ประสานงานที่ให้ไว้ตอนสมัคร</p><form novalidate id="findForm" novalidate><div class="fld"><label for="fs">ชื่อโรงเรียน</label><input type="text" id="fs" value="' + esc(CHECK.school) + '" autocomplete="off">' + errBox('fs') + '</div>'
        : '<h2>เปิดดูใบสมัคร</h2><p>ใช้เลขที่ใบสมัครกับเบอร์โทรศัพท์ผู้ประสานงาน</p><form novalidate id="loginForm" novalidate><div class="fld"><label for="ln">เลขที่ใบสมัคร</label><input type="text" id="ln" value="' + esc(CHECK.no) + '" placeholder="PN69-001" autocomplete="off" autocapitalize="characters">' + errBox('ln') + '</div>') +
      '<div class="fld"><label for="lp">เบอร์โทรศัพท์ผู้ประสานงาน</label><input type="tel" id="lp" value="' + esc(CHECK.phone) + '" placeholder="08x-xxx-xxxx" inputmode="tel" autocomplete="off">' + errBox('lp') + '</div><div id="loginMsg"></div>' +
      '<div class="acts"><button class="btn btn-plum">' + (find ? 'ค้นหา' : 'เปิดใบสมัคร') + '</button><button type="button" class="btn-text" data-act="mode">' + (find ? 'มีเลขที่ใบสมัครแล้ว' : 'ลืมเลขที่ใบสมัคร') + '</button></div></form></div>' +
      (my.length && !find ? '<div class="panel login"><h2 style="font-size:20px">ใบสมัครที่ส่งจากเครื่องนี้</h2><div class="quick">' + my.map(function (x) { return '<button type="button" data-no="' + esc(x.no) + '">' + esc(x.no) + ' ' + esc(x.school) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
  }
  function normNo(s) {
    s = UI.arabic(s).toUpperCase().replace(/[\s–—_]/g, '');
    var m = s.match(/^(?:PN)?69-?(\d{1,4})$/) || s.match(/^(\d{1,4})$/);
    return m ? 'PN69-' + ('000' + m[1]).slice(-Math.max(3, m[1].replace(/^0+/, '').length)) : '';
  }
  function login(btn) {
    CHECK.no = $('#ln').value; CHECK.phone = $('#lp').value;
    var no = normNo(CHECK.no), L = [];
    if (!no) L.push({ id: 'ln', msg: CHECK.no ? 'เลขที่ใบสมัครเป็นรูปแบบ PN69 ตามด้วยตัวเลข เช่น PN69-001' : 'กรอกเลขที่ใบสมัคร' });
    var p = UI.phoneProblem(CHECK.phone); if (p) L.push({ id: 'lp', msg: p });
    if (!showErrs(L)) return;
    busy(btn, true);
    UI.api('login', { no: no, phone: UI.digits(CHECK.phone) }).then(function (r) {
      LAST = { app: r.app, phone: UI.digits(CHECK.phone), view: true, canEdit: r.canEdit }; remember(r.app); renderDetail(); top();
    }, function (e) { busy(btn, false); $('#loginMsg').innerHTML = '<div class="note bad" role="alert">' + ic('alert') + '<p>' + esc(e.message) + '</p></div>'; });
  }
  function find(btn) {
    CHECK.school = $('#fs').value; CHECK.phone = $('#lp').value;
    var L = []; if (!UI.schoolText(CHECK.school)) L.push({ id: 'fs', msg: 'กรอกชื่อโรงเรียน' });
    var p = UI.phoneProblem(CHECK.phone); if (p) L.push({ id: 'lp', msg: p });
    if (!showErrs(L)) return;
    busy(btn, true);
    UI.api('find', { school: UI.schoolText(CHECK.school), phone: UI.digits(CHECK.phone) }).then(function (r) {
      busy(btn, false);
      $('#loginMsg').innerHTML = '<div class="note ok">' + ic('check') + '<div><p>พบใบสมัคร ' + r.list.length + ' ใบ กดเลขที่เพื่อเปิด</p><div class="quick">' + r.list.map(function (x) { return '<button type="button" data-open="' + esc(x.no) + '">' + esc(x.no) + ' ส่งเมื่อ ' + esc(UI.dateTime(x.sentAt)) + '</button>'; }).join('') + '</div></div></div>';
    }, function (e) { busy(btn, false); $('#loginMsg').innerHTML = '<div class="note bad" role="alert">' + ic('alert') + '<p>' + esc(e.message) + '</p></div>'; });
  }
  function busy(b, on) { b.classList.toggle('busy', on); b.disabled = on; }

  function renderDetail() {
    var a = LAST.app;
    $('#view').innerHTML = '<div class="page wrap form-page"><button type="button" class="crumb btn-text" data-act="logout" style="padding-left:0">' + ic('left') + 'ค้นหาใบสมัครอื่น</button>' +
      '<div class="panel"><div class="sum-h"><h1 tabindex="-1" style="font-size:30px">ใบสมัคร ' + esc(a.no) + '</h1><span class="st">' + esc(a.status || 'ได้รับใบสมัครแล้ว') + '</span></div>' + peopleHtml(a) +
      '<p class="help">ส่งเมื่อ ' + esc(UI.dateTime(a.sentAt)) + (a.updatedAt && a.updatedAt !== a.sentAt ? ' แก้ไขล่าสุด ' + esc(UI.dateTime(a.updatedAt)) : '') + '</p>' + actionsHtml(a, LAST.canEdit && isOpen()) + '<div id="mailNote">' + mailHtml() + '</div>' +
      (isOpen() ? '' : '<div class="note">' + ic('info') + '<p>ปิดรับสมัครแล้ว หากต้องการเปลี่ยนรายชื่อ กรุณาโทร ' + esc(INFO.phone) + '</p></div>') + '</div>' +
      trackHtml(a) + '<div class="panel" style="margin-top:16px"><h2>รายการที่สมัคร ' + a.events.length + ' รายการ</h2><p>นักเรียนรวม ' + countStudents(a) + ' คน</p>' + eventsHtml(a) + '</div></div>';
  }
  function startEdit() {
    var a = LAST.app, f = blank();
    f.school = a.school.replace(/^โรงเรียน/, ''); f.people = [0, 1].map(function (i) { var p = a.people[i]; return p ? { name: p.name, phone: UI.phoneText(p.phone), email: p.email || '' } : nobody(); });
    a.events.forEach(function (x) { if (EV[x.id]) f.ev[x.id] = { students: x.students.map(function (s) { return { sex: s.sex, name: s.name, grade: s.grade, track: s.track || '' }; }), coaches: x.coaches.length ? x.coaches.slice() : [''] }; });
    f.edit = { no: a.no, rev: a.rev, phone: LAST.phone };
    save(true); F = f; save(true); used = { key: '', map: {}, apps: 0 }; openAcc = '';
    fetchQuota(); if (stepProblems(2).length) { tell = 2; go('apply/2'); } else go('apply/3');
  }
  function cancelEdit() { UI.store.del(KEY_EDIT); F = load(KEY) || blank(); used = { key: '', map: {}, apps: 0 }; openAcc = ''; go('check'); }

  function saveTrack(i, form) {
    var v = linkFix($('input', form).value), a = LAST.app;
    if (linkBad(v)) { setErr('tk' + i, v ? 'ลิงก์ไม่ถูกต้อง คัดลอกลิงก์แชร์ของไฟล์มาวางทั้งบรรทัด' : 'วางลิงก์ไฟล์ก่อนกดบันทึก'); return; }
    setErr('tk' + i, ''); var b = $('button', form); busy(b, true);
    UI.api('track', { no: a.no, phone: LAST.phone, index: i, url: v }).then(function (r) {
      LAST.app = r.app; UI.toast('บันทึกลิงก์แล้ว'); if (route.name === 'done') renderDone(); else renderDetail();
    }, function (e) { busy(b, false); setErr('tk' + i, e.message); });
  }

  /* ==================================================================
     เส้นทางหน้า
     ================================================================== */
  var tell = 0;                                     // ขั้นที่ต้องแสดงจุดที่ยังไม่ครบทันทีที่เปิด
  var route = { name: 'home' }, homeY = 0, SECTIONS = ['events', 'steps', 'schedule', 'prize', 'faq', 'contact'];
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function go(p) { var h = '#/' + p; if (location.hash === h) render(); else location.hash = h; }
  function top() { window.scrollTo(0, 0); var h = $('#view h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var p = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'), was = route.name, name = p[0] || 'home', arg = p[1] || '';
    if (name === 'event' && !EV[arg]) name = 'events';
    if (name === 'apply' && !/^[1-4]$/.test(arg)) {
      arg = !picked().length ? 1 : stepProblems(2).length ? 2 : 3;
      history.replaceState(null, '', '#/apply/' + arg);
    }
    if (['home', 'event', 'apply', 'done', 'check'].indexOf(name) < 0 && SECTIONS.indexOf(name) < 0) name = 'home';
    if (name !== 'check' && LAST && LAST.view && name !== 'done') LAST.view = name === 'apply' ? LAST.view : false;
    if (name === 'check' && normNo(arg)) {           // ลิงก์จากอีเมล เติมเลขที่ให้
      CHECK = { mode: 'login', no: normNo(arg), phone: '', school: '' }; if (LAST && LAST.app.no !== CHECK.no) LAST = null;
      history.replaceState(null, '', '#/check');
    }
    route = { name: name, arg: arg };
    closeMenu();
    var home = name === 'home' || SECTIONS.indexOf(name) >= 0;
    $('#home').hidden = !home; $('#view').hidden = home;
    $$('.nav a').forEach(function (a) { if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (home) {
      document.title = 'พรตนิทรรศ 69 สมัครแข่งขันทักษะทางวิชาการ โรงเรียนพรตพิทยพยัต';
      renderCards(); renderTray();
      if (name === 'home') window.scrollTo(0, 0);
      else if (name === 'events' && was === 'event' && homeY) window.scrollTo(0, homeY);
      else document.getElementById(name).scrollIntoView();
      return;
    }
    if (name === 'event') renderEvent(arg);
    else if (name === 'apply') renderApply(+arg);
    else if (name === 'done') renderDone();
    else renderCheck();
    document.title = ({ event: EV[arg] ? EV[arg].name : '', apply: STEP[+arg - 1], done: 'ส่งใบสมัครแล้ว', check: 'ตรวจสอบใบสมัคร' })[name] + ' | พรตนิทรรศ 69';
    renderTray();
    if (route.name === name) top();
    if (name === 'apply' && tell === +arg) { tell = 0; if (+arg === 2) showErrs(stepProblems(2)); }
  }
  window.addEventListener('scroll', function () { if (!$('#home').hidden) homeY = window.pageYOffset; }, { passive: true });
  window.addEventListener('hashchange', render);

  function closeMenu() { $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }

  /* ---------- เหตุการณ์ ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('#menuBtn'))) { var o = $('#nav').classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); return; }
    if ((b = t.closest('a[href^="#/"]'))) { if (b.getAttribute('href') === location.hash) { ev.preventDefault(); render(); } return; }
    if ((b = t.closest('[data-f]'))) { filter = b.getAttribute('data-f'); $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); renderCards(); return; }
    if ((b = t.closest('[data-pick]'))) {
      var id = b.getAttribute('data-pick'), on = toggle(id), card = b.closest('.card'), d = document.createElement('div');
      d.innerHTML = pickBtn(EV[id]); var nb = d.firstChild; b.parentNode.replaceChild(nb, b); nb.focus({ preventScroll: true });
      if (card) card.classList.toggle('on', on);
      renderTray(); return;
    }
    if ((b = t.closest('[data-keep]'))) { var kid = b.getAttribute('data-keep'); if (toggle(kid)) { UI.toast('เลือก' + EV[kid].name + 'แล้ว'); go('events'); } else { renderEvent(kid); renderTray(); } return; }
    if ((b = t.closest('[data-go]'))) { var gid = b.getAttribute('data-go'); toggle(gid, true); openAcc = gid; go('apply/' + (stepProblems(2).length ? 2 : 3)); return; }
    if ((b = t.closest('[data-step]'))) { go('apply/' + b.getAttribute('data-step')); return; }
    if ((b = t.closest('[data-fix]'))) { openAcc = b.getAttribute('data-fix'); go('apply/3'); return; }
    if ((b = t.closest('[data-no]'))) { $('#ln').value = b.getAttribute('data-no'); $('#lp').focus(); return; }
    if ((b = t.closest('[data-open]'))) { CHECK.mode = 'login'; CHECK.no = b.getAttribute('data-open'); renderCheck(); login($('#loginForm .btn-plum')); return; }
    if ((b = t.closest('[data-coach]'))) {
      var ce = b.closest('[data-acc]').getAttribute('data-acc'), cs = F.ev[ce].coaches, slot = -1;
      cs.forEach(function (c, i) { if (slot < 0 && !UI.clean(c)) slot = i; });
      if (slot < 0) { cs.push(''); slot = cs.length - 1; }
      cs[slot] = b.getAttribute('data-coach'); save(); redrawAcc(ce, 'c-' + ce + '-' + slot); return;
    }
    if ((b = t.closest('[data-act]'))) act(b.getAttribute('data-act'), b);
  });

  function act(a, b) {
    var acc = b.closest('[data-acc]'), id = acc && acc.getAttribute('data-acc'), x = id && F.ev[id], e = id && EV[id], i;
    if (a === 'next') {
      var n = +route.arg, P = stepProblems(n);
      if (n === 3 && P.length) {
        var bad = {}; P.forEach(function (p) { bad[p.ev] = 1; });
        if (!bad[openAcc]) openEvent(P[0].ev);
        $$('.acc').forEach(function (s) { s.classList.toggle('err', !!bad[s.getAttribute('data-acc')]); });
        var cur = P.filter(function (p) { return p.ev === openAcc; }); showErrs(cur);
        if (Object.keys(bad).length > 1) UI.toast('ยังกรอกไม่ครบ ' + Object.keys(bad).length + ' รายการ');
        return;
      }
      if (!showErrs(P)) return;
      UI.toast('');
      if (n === 2) { busy(b, true); fetchQuota().then(function () { busy(b, false); go('apply/3'); }); return; }
      go('apply/' + (n === 1 && F.edit ? 3 : n + 1)); return;
    }
    if (a === 'two') { F.two = true; renderSchool(); $('#pn1').focus(); return; }
    if (a === 'acc') { openEvent(openAcc === id ? '' : id); var h = $('#acc-' + id + ' .acc-h'); if (h) h.focus({ preventScroll: true }); return; }
    if (a === 'nextEv') { openEvent(b.getAttribute('data-n'), true); var nh = $('#acc-' + openAcc + ' .acc-h'); if (nh) nh.focus({ preventScroll: true }); return; }
    if (a === 'addStu') {
      var at = x.students.length;
      for (i = 0; i < e.size; i++) { var p = person(); if (e.sexes.length === 1) p.sex = e.sexes[0]; x.students.push(p); }
      save(); redrawAcc(id, 'n-' + id + '-' + at); return;
    }
    if (a === 'delStu') { i = +b.closest('.stu').getAttribute('data-i'); x.students.splice(i, 1); save(); redrawAcc(id); UI.toast('ลบแล้ว'); return; }
    if (a === 'delTeam') { i = +b.getAttribute('data-t'); x.students.splice(i * e.size, e.size); save(); redrawAcc(id); UI.toast('ลบทีมแล้ว'); return; }
    if (a === 'addCoach') { x.coaches.push(''); save(); redrawAcc(id, 'c-' + id + '-1'); return; }
    if (a === 'delCoach') { x.coaches.splice(1, 1); save(); redrawAcc(id, 'c-' + id + '-0'); return; }
    if (a === 'dropEv') { toggle(id, false); openAcc = ''; UI.toast('นำ' + e.name + 'ออกแล้ว'); if (picked().length) renderNames(); else go('apply/1'); return; }
    if (a === 'reset') {
      if (!b.classList.contains('sure')) { b.classList.add('sure', 'x'); b.innerHTML = ic('trash') + 'กดอีกครั้งเพื่อล้างทั้งหมด'; return; }
      F = blank(); UI.store.del(KEY); used = { key: '', map: {}, apps: 0 }; openAcc = ''; renderPick(); UI.toast('ล้างข้อมูลแล้ว'); return;
    }
    if (a === 'send') { send(b); return; }
    if (a === 'cancelEdit') { cancelEdit(); return; }
    if (a === 'edit') { startEdit(); return; }
    if (a === 'mail') { sendMail(b); return; }
    if (a === 'guess') { i = +b.getAttribute('data-i'); F.people[i].email = UI.emailGuess(F.people[i].email); save(); $('#pe' + i).value = F.people[i].email; $('#g' + i).innerHTML = ''; setErr('pe' + i, ''); $('#pe' + i).focus(); return; }
    if (a === 'mode') { CHECK.mode = CHECK.mode === 'find' ? 'login' : 'find'; CHECK.phone = $('#lp').value; renderCheck(); return; }
    if (a === 'logout') { LAST = null; CHECK = { mode: 'login', no: '', phone: '', school: '' }; renderCheck(); top(); return; }
    if (a === 'copy') { UI.copy(window.PROT_PRINT.text(LAST.app), 'คัดลอกสรุปใบสมัครแล้ว'); return; }
    if (a === 'print') { window.PROT_PRINT.print(LAST.app); return; }
    if (a === 'img') { busy(b, true); window.PROT_PRINT.image(LAST.app).then(function () { busy(b, false); }, function () { busy(b, false); UI.toast('สร้างภาพไม่ได้ในเบราว์เซอร์นี้ ลองใช้ปุ่มคัดลอกสรุป'); }); return; }
    if (a === 'close') { var ov = b.closest('.over'); ov.parentNode.removeChild(ov); }
  }

  /* การพิมพ์ในช่อง: เก็บลงร่างทันที ไม่วาดหน้าใหม่ */
  document.addEventListener('input', function (ev) {
    var t = ev.target, id = t.id || '', m;
    if (id === 'school') { F.school = t.value; setErr(id, ''); save(); return; }
    if ((m = t.getAttribute('data-p'))) { m = m.split('.'); F.people[+m[0]][m[1]] = t.value; setErr(id, ''); save(); return; }
    var s = t.closest('.stu');
    if (s) {
      var e = s.getAttribute('data-ev'), st = F.ev[e].students[+s.getAttribute('data-i')];
      if (id.slice(0, 2) === 'n-') st.name = t.value; else if (id.slice(0, 2) === 't-') st.track = t.value; else return;
      setErr(id, ''); save(); refreshStatus(); return;
    }
    if ((m = t.getAttribute('data-c')) !== null && t.closest('[data-acc]')) { var ce = t.closest('[data-acc]').getAttribute('data-acc'); F.ev[ce].coaches[+m] = t.value; setErr(id, ''); save(); refreshStatus(); }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target, id;
    if ((id = t.getAttribute('data-opt'))) {
      toggle(id, t.checked); t.closest('.opt').classList.toggle('on', t.checked); setErr('pickErr', '');
      var n = picked().length, nb = $('[data-act="next"]'); nb.innerHTML = 'ถัดไป' + (n ? ' (' + n + ' รายการ)' : '') + ic('right'); return;
    }
    if (t.hasAttribute('data-agree')) { F.agree = t.checked; setErr('agree', ''); save(); return; }
    var s = t.closest('.stu');
    if (s && t.type === 'radio') {
      var e = s.getAttribute('data-ev'), st = F.ev[e].students[+s.getAttribute('data-i')], k = t.name.charAt(0);
      if (k === 's') st.sex = t.value; else st.grade = +t.value;
      $$('label', t.closest('.seg')).forEach(function (l) { l.classList.toggle('on', $('input', l).checked); });
      setErr(t.name, ''); save(); refreshStatus();
    }
  });

  /* ออกจากช่อง: จัดรูปข้อมูลให้ และแยกคำนำหน้ากับชั้นออกจากชื่อ */
  document.addEventListener('focusout', function (ev) {
    if (drawing || !document.contains(ev.target)) return;
    var t = ev.target, id = t.id || '', v, m;
    if (id === 'school') { v = UI.clean(t.value).replace(/^(โรงเรียน|ร\.\s?ร\.|รร\.?)\s*/, ''); if (v !== t.value) { t.value = v; F.school = v; save(); } fetchQuota(); return; }
    if ((m = t.getAttribute && t.getAttribute('data-p'))) {
      m = m.split('.'); v = m[1] === 'phone' ? (UI.phoneProblem(t.value) ? UI.clean(t.value) : UI.phoneText(t.value)) : m[1] === 'email' ? UI.email(t.value) : UI.clean(t.value);
      if (v !== t.value) { t.value = v; F.people[+m[0]][m[1]] = v; save(); }
      if (m[1] === 'email') $('#g' + m[0]).innerHTML = guessHtml(+m[0]);
      return;
    }
    if (id.slice(0, 2) === 'n-' && t.closest('.stu')) { applyStudents(t, [t.value]); return; }
    if (t.getAttribute && t.getAttribute('data-c') !== null && t.closest('[data-acc]')) {
      var a = t.closest('[data-acc]'), e = a.getAttribute('data-acc'); v = UI.clean(t.value);
      if (v !== t.value) { t.value = v; F.ev[e].coaches[+t.getAttribute('data-c')] = v; save(); }
      setTimeout(function () { var q = $('[data-quick]', a); if (q && a.isConnected) q.innerHTML = quickHtml(EV[e]); }, 180);
    }
  });

  /* วางรายชื่อหลายบรรทัดจาก Excel หรือ Word */
  document.addEventListener('paste', function (ev) {
    var t = ev.target;
    if (!t.closest || !t.closest('.stu') || String(t.id).slice(0, 2) !== 'n-') return;
    var text = (ev.clipboardData || window.clipboardData).getData('text') || '', L = text.split(/\r?\n/).map(UI.clean).filter(Boolean);
    if (L.length < 2 && !/\t/.test(text)) return;
    ev.preventDefault(); applyStudents(t, text.split(/\r?\n/).filter(function (x) { return UI.clean(x); }));
  });
  function applyStudents(input, lines) {
    var box = input.closest('.stu'), id = box.getAttribute('data-ev'), i = +box.getAttribute('data-i'), e = EV[id], L = F.ev[id].students, max = limit(e), changed = false, over = 0;
    lines.forEach(function (line, k) {
      var j = i + k;
      if (j >= max) { over++; return; }
      while (L.length <= j) { for (var z = 0; z < e.size; z++) { var np = person(); if (e.sexes.length === 1) np.sex = e.sexes[0]; L.push(np); } changed = true; }
      var r = parseStudent(line), s = L[j];
      if (s.name !== r.name) { s.name = r.name; changed = true; }
      if (r.sex && e.sexes.indexOf(r.sex) >= 0 && s.sex !== r.sex) { s.sex = r.sex; changed = true; }
      if (r.grade && e.grades.indexOf(r.grade) >= 0 && s.grade !== r.grade) { s.grade = r.grade; changed = true; }
    });
    if (lines.length > 1) { save(); input.value = L[i].name; redrawAcc(id, 'n-' + id + '-' + (Math.min(i + lines.length, L.length) - 1)); UI.toast(over ? 'รายการนี้รับได้ ' + max + ' คน จึงใส่ให้เท่าที่รับได้' : 'ใส่รายชื่อ ' + lines.length + ' คนแล้ว กรุณาตรวจชั้นและคำนำหน้า'); return; }
    if (!changed) { if (input.value !== L[i].name) input.value = L[i].name; return; }
    save(); input.value = L[i].name;
    [['s', L[i].sex], ['g', L[i].grade]].forEach(function (p) {
      $$('input[name="' + p[0] + '-' + id + '-' + i + '"]').forEach(function (r) { r.checked = String(r.value) === String(p[1]); r.parentNode.classList.toggle('on', r.checked); });
    });
    refreshStatus();
  }

  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, b = $('button:not([type=button])', f);
    if (f.id === 'loginForm') login(b); else if (f.id === 'findForm') find(b); else if (f.hasAttribute('data-track')) saveTrack(+f.getAttribute('data-track'), f);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { var o = $('.over'); if (o) o.parentNode.removeChild(o); closeMenu(); }
    if (ev.key === 'Enter' && ev.target.matches('.stu input[type=text], .coach input')) { ev.preventDefault(); ev.target.blur(); }
  });

  /* ---------- เริ่มทำงาน ---------- */
  function applyInfo(r) {
    ['state', 'closeAt', 'trackCloseAt', 'phone', 'notice', 'schools'].forEach(function (k) { if (r[k] !== undefined && (r[k] !== '' || k === 'notice')) INFO[k] = r[k]; });
    (r.events || []).forEach(function (x) { var e = EV[x.id]; if (!e) return; ['place', 'coord', 'time', 'open'].forEach(function (k) { if (x[k] !== undefined) e[k] = x[k]; }); if (x.quota > 0) e.quota = x.quota; });
  }
  renderStatic();
  var cached = null; try { cached = JSON.parse(sessionStorage.getItem('prot69.info')); } catch (e) { cached = null; }
  if (cached) applyInfo(cached);
  renderHome(); render();
  UI.api('info').then(function (r) {
    try { sessionStorage.setItem('prot69.info', JSON.stringify(r)); } catch (e) { /* ไม่มีผล */ }
    applyInfo(r); renderHome(); renderTray();
    if (route.name === 'event') { var y = window.pageYOffset; renderEvent(route.arg); window.scrollTo(0, y); }
    else if (route.name === 'apply' && (!isOpen() || route.arg === '1')) renderApply(+route.arg);
    if (route.name === 'apply' && F.school) fetchQuota();
  }, function () { /* ใช้ค่าในไฟล์ข้อมูลไปก่อน */ });
})();

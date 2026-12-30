/* หน้าเจ้าหน้าที่: รายชื่อแยกรายการแข่งขัน / แยกโรงเรียน ใบลงทะเบียน และไฟล์ Excel */
(function () {
  'use strict';
  var D = window.PROT_DATA, UI = window.UI, esc = UI.esc, ic = UI.icon, EV = {}, KEY = 'prot69.staff';
  D.events.forEach(function (e) { EV[e.id] = e; });
  var main = document.getElementById('main'), DATA = null, code = '', tab = 'events', pick = D.events[0].id, open = '', q = '';
  function $(s) { return document.querySelector(s); }
  function ses(v) { try { if (v === undefined) return sessionStorage.getItem(KEY) || ''; if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* บางเบราว์เซอร์ปิดไว้ */ } return ''; }

  /* ---------- ข้อมูล ---------- */
  function live() { return DATA.apps.filter(function (a) { return a.status !== 'ยกเลิก'; }); }
  function entries(id) {                                         // หนึ่งแถว = โรงเรียน x ใบสมัครของรายการนั้น
    var L = [];
    live().forEach(function (a) { a.events.forEach(function (x) { if (x.id === id) L.push({ no: a.no, school: a.school, coaches: x.coaches, students: x.students }); }); });
    return L.sort(function (a, b) { return a.school.localeCompare(b.school, 'th') || a.no.localeCompare(b.no); });
  }
  function uniq(L) { var s = {}; L.forEach(function (x) { s[x] = 1; }); return Object.keys(s).length; }
  function count(id) {
    var L = entries(id), e = EV[id], n = 0; L.forEach(function (x) { n += x.students.length; });
    return { schools: uniq(L.map(function (x) { return x.school; })), n: n, teams: e.type === 'team' ? n / e.size : 0 };
  }
  function countText(id) { var c = count(id); return c.n ? c.schools + ' โรงเรียน ' + (c.teams ? c.teams + ' ทีม ' : '') + c.n + ' คน' : 'ยังไม่มีผู้สมัคร'; }

  /* ---------- เข้าใช้งาน ---------- */
  function login(msg) {
    main.innerHTML = '<div class="panel login"><h1 class="h1">สำหรับเจ้าหน้าที่</h1><p>ดูรายชื่อผู้สมัคร พิมพ์ใบลงทะเบียน และนำข้อมูลไปใช้ใน Excel</p>' +
      '<form id="f"><div class="fld"><label for="code">รหัสเจ้าหน้าที่</label><input type="password" id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40"><p class="help">' +
      (UI.isDemo ? 'หน้านี้อยู่ในโหมดทดลอง ใช้รหัส TEST69' : 'ดูรหัสได้ที่แท็บ "ตั้งค่า" ใน Google Sheet รับสมัคร') + '</p><div id="er" role="alert">' + (msg ? '<p class="er">' + ic('alert') + esc(msg) + '</p>' : '') + '</div></div>' +
      '<div class="acts"><button class="btn btn-plum" type="submit">เปิดข้อมูล</button></div></form>' + (UI.isDemo ? '' : '<p class="try">อยากดูก่อนว่าหน้านี้ใช้ทำอะไรได้ <a href="staff.html?demo">เปิดหน้าตัวอย่าง</a></p>') + '</div>';
    $('#code').focus();
    $('#f').addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = UI.clean($('#code').value), b = $('#f button');
      if (!v) { $('#er').innerHTML = '<p class="er">' + ic('alert') + 'กรอกรหัสเจ้าหน้าที่</p>'; return; }
      code = v; b.classList.add('busy'); load().catch(function (e) { b.classList.remove('busy'); $('#er').innerHTML = '<p class="er">' + ic('alert') + esc(e.message) + '</p>'; });
    });
  }
  function load() {
    return UI.api('staff', { code: code }).then(function (r) { DATA = r; if (!UI.isSample) ses(code); render(); });
  }

  /* ---------- หน้าหลัก ---------- */
  function render() {
    var L = live(), people = 0, ids = [];
    L.forEach(function (a) { a.events.forEach(function (x) { people += x.students.length; ids.push(x.id); }); });
    main.innerHTML = '<div class="s-head"><div><h1 class="h1">ใบสมัครแข่งขัน</h1><p>ข้อมูลเมื่อ ' + esc(UI.dateTime(DATA.at)) + '</p></div><div class="s-tools"><button type="button" class="btn btn-line btn-sm" data-a="reload">' + ic('refresh') + 'โหลดข้อมูลใหม่</button><button type="button" class="btn-text" data-a="out">ออกจากหน้านี้</button></div></div>' +
      (UI.isSample ? '<div class="note">' + ic('info') + '<p>หน้าตัวอย่าง รายชื่อทั้งหมดเป็นชื่อสมมติ ลองกดได้ทุกปุ่ม ไม่กระทบใบสมัครจริง</p></div>' : UI.isDemo ? '<div class="note">' + ic('info') + '<div><p>โหมดทดลอง เห็นเฉพาะใบสมัครที่ลองกรอกในเครื่องนี้</p>' + (L.length < 3 ? '<p><button type="button" class="btn btn-line btn-sm" data-a="sample" style="margin-top:6px">ใส่ข้อมูลตัวอย่าง 6 โรงเรียน</button></p>' : '') + '</div></div>' : '') +
      '<dl class="s-sum"><div><dt>โรงเรียน</dt><dd>' + uniq(L.map(function (a) { return a.school; })) + '</dd></div><div><dt>ใบสมัคร</dt><dd>' + L.length + '</dd></div><div><dt>นักเรียน</dt><dd>' + people + '</dd></div><div><dt>รายการที่มีผู้สมัคร</dt><dd>' + uniq(ids) + ' <small>จาก ' + D.events.length + '</small></dd></div></dl>' +
      '<div class="s-tabs" role="tablist"><button type="button" role="tab" data-tab="events" aria-selected="' + (tab === 'events') + '">แยกตามรายการแข่งขัน</button><button type="button" role="tab" data-tab="schools" aria-selected="' + (tab === 'schools') + '">แยกตามโรงเรียน</button></div><div id="body"></div>';
    body();
  }
  function body() { $('#body').innerHTML = tab === 'events' ? eventsHtml() : schoolsHtml(); if (tab === 'schools') rows(); }

  function eventsHtml() {
    var e = EV[pick];
    return '<div class="s-grid"><div class="s-list"><ul>' + D.events.map(function (x) {
      return '<li><button type="button" data-ev="' + x.id + '"' + (x.id === pick ? ' aria-current="true"' : '') + '><img src="assets/img/' + x.img + '.webp" width="44" height="44" alt=""><span><b>' + esc(x.name) + '</b><small>' + countText(x.id) + '</small></span></button></li>';
    }).join('') + '</ul><button type="button" class="btn btn-line btn-sm" data-a="printAll">' + ic('print') + 'พิมพ์ใบลงทะเบียนทุกรายการ</button></div>' +
      '<section class="s-main" id="roster"><h2>' + esc(e.name) + '</h2><p class="s-meta">' + countText(e.id) + '<br>' + esc(e.place) + ' ผู้ประสานงาน ' + esc(e.coord) + '</p>' + rosterHtml(e) + '</section></div>';
  }
  function rosterHtml(e) {
    var L = entries(e.id); if (!L.length) return '<div class="empty"><p>ยังไม่มีโรงเรียนสมัครรายการนี้</p></div>';
    var n = 0, team = e.type === 'team';
    return '<div class="acts" style="margin:14px 0 16px"><button type="button" class="btn btn-plum btn-sm" data-a="print">' + ic('print') + 'พิมพ์ใบลงทะเบียน</button><button type="button" class="btn btn-line btn-sm" data-a="copy">' + ic('copy') + 'คัดลอกไปวางใน Excel</button><button type="button" class="btn btn-line btn-sm" data-a="csv">' + ic('download') + 'ดาวน์โหลด CSV</button></div>' +
      '<div class="s-box"><table class="s-t"><thead><tr><th class="c">ที่</th><th>ชื่อ นามสกุล</th><th>ชั้น</th>' + (e.track ? '<th>Backing Track</th>' : '') + '</tr></thead>' + L.map(function (x) {
        var last = 0;
        return '<tbody><tr class="g"><th colspan="' + (e.track ? 4 : 3) + '"><b>' + esc(x.school) + '</b><small>' + esc(x.no) + ' ครูผู้ฝึกซ้อม ' + esc(x.coaches.join(', ')) + '</small></th></tr>' + x.students.map(function (s) {
          var h = ''; if (team && s.team !== last) { last = s.team; h = '<tr class="tm"><td></td><td colspan="2">ทีมที่ ' + s.team + '</td></tr>'; }
          n++; return h + '<tr><td class="c">' + n + '</td><td>' + esc(s.sex + s.name) + '</td><td>ป.' + s.grade + '</td>' + (e.track ? '<td>' + trackHtml(s.track) + '</td>' : '') + '</tr>';
        }).join('') + '</tbody>';
      }).join('') + '</table></div>';
  }
  function trackHtml(u) { return u ? (/^https?:\/\//i.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">เปิดไฟล์</a>' : esc(u)) : '<span class="st w">ยังไม่ได้ส่ง</span>'; }

  function schoolsHtml() {
    return '<div class="s-bar"><label class="vh" for="q">ค้นหาโรงเรียน เลขที่ใบสมัคร หรือชื่อนักเรียน</label><input type="text" id="q" value="' + esc(q) + '" placeholder="ค้นหาโรงเรียน เลขที่ หรือชื่อนักเรียน" autocomplete="off"><button type="button" class="btn btn-line btn-sm" data-a="copyAll">' + ic('copy') + 'คัดลอกทั้งหมดไปวางใน Excel</button><button type="button" class="btn btn-line btn-sm" data-a="csvAll">' + ic('download') + 'ดาวน์โหลด CSV</button></div><div id="rows"></div>';
  }
  function rows() {
    var k = UI.clean(q).toLowerCase(), L = DATA.apps.filter(function (a) {
      return !k || [a.no, a.school].concat(a.people.map(function (p) { return p.name + ' ' + UI.digits(p.phone) + ' ' + (p.email || ''); }), a.events.map(function (x) { return x.students.map(function (s) { return s.name; }).join(' '); })).join(' ').toLowerCase().indexOf(k) >= 0;
    }).sort(function (a, b) { return a.no < b.no ? 1 : -1; });
    $('#rows').innerHTML = !L.length ? '<div class="empty"><p>' + (k ? 'ไม่พบใบสมัครที่ตรงกับคำค้น' : 'ยังไม่มีใบสมัคร') + '</p></div>' : L.map(function (a) {
      var on = open === a.no, n = 0; a.events.forEach(function (x) { n += x.students.length; });
      return '<section class="s-app' + (on ? ' on' : '') + '" id="a-' + esc(a.no) + '"><button type="button" class="s-app-h" data-open="' + esc(a.no) + '" aria-expanded="' + on + '"><span><b>' + esc(a.school) + '</b><small>' + esc(a.no) + ' ส่ง ' + esc(UI.dateTime(a.sentAt)) + '</small></span><span class="s-n">' + a.events.length + ' รายการ ' + n + ' คน</span><span class="st' + (a.status === 'ยกเลิก' ? ' b' : a.status === 'ตรวจสอบแล้ว' ? '' : ' w') + '">' + esc(a.status) + '</span>' + ic('down') + '</button>' + (on ? appHtml(a) : '') + '</section>';
    }).join('');
  }
  function appHtml(a) {
    return '<div class="s-app-b"><p>' + a.people.map(function (p) { return '<span class="nb">' + esc(p.name) + '</span> <a class="nb" href="tel:' + UI.digits(p.phone) + '">' + esc(UI.phoneText(p.phone)) + '</a>' + (p.email ? ' <a class="eml" href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a>' : ''); }).join('<br>') + '</p>' + (a.mail ? '<p>อีเมลยืนยัน ' + esc(a.mail) + '</p>' : '') + (a.note ? '<p><b>หมายเหตุ</b> ' + esc(a.note) + '</p>' : '') +
      '<div class="s-cols">' + a.events.map(function (x) {
        var e = EV[x.id], last = 0;
        return '<div><h3>' + esc(e.name) + '</h3><ul>' + x.students.map(function (s) { var h = ''; if (e.type === 'team' && s.team !== last) { last = s.team; h = '<li class="tm">ทีมที่ ' + last + '</li>'; } return h + '<li>' + esc(s.sex + s.name) + ' ป.' + s.grade + '</li>'; }).join('') + '</ul><p>ครูผู้ฝึกซ้อม ' + esc(x.coaches.join(', ')) + '</p></div>';
      }).join('') + '</div><button type="button" class="btn btn-line btn-sm" data-a="printApp" data-no="' + esc(a.no) + '">' + ic('print') + 'พิมพ์ใบสมัคร</button></div>';
  }

  /* ---------- ใบลงทะเบียน A4 ---------- */
  function sheet(e) {
    var L = entries(e.id), team = e.type === 'team', n = 0, h = '';
    L.forEach(function (x) {
      var groups = team ? {} : { 0: x.students }; if (team) x.students.forEach(function (s) { (groups[s.team] = groups[s.team] || []).push(s); });
      Object.keys(groups).forEach(function (t) {
        var g = groups[t]; if (team) n++;
        h += '<tbody>' + g.map(function (s, i) {
          if (!team) n++;
          return '<tr>' + (team ? (i ? '' : '<td class="ctr" rowspan="' + g.length + '">' + n + '</td>') : '<td class="ctr">' + n + '</td>') + (i ? '' : '<td rowspan="' + g.length + '">' + esc(x.school) + (team ? '<br>ทีมที่ ' + t : '') + '</td>') + '<td>' + esc(s.sex + s.name) + '</td><td class="ctr">ป.' + s.grade + '</td><td></td><td></td></tr>';
        }).join('') + '</tbody>';
      });
    });
    return '<div class="pf pg"><img src="assets/img/crest.webp" alt=""><h1>ใบลงทะเบียนผู้เข้าแข่งขัน<br>' + esc(e.formal) + '<br>' + esc(UI.dateLong(D.eventDate)) + ' ณ ' + esc(D.school) + '</h1><div class="m"><span>สถานที่ ' + esc(e.place) + '</span><span>' + countText(e.id) + '</span></div>' +
      '<table class="reg"><colgroup><col style="width:10mm"><col style="width:46mm"><col><col style="width:12mm"><col style="width:38mm"><col style="width:20mm"></colgroup><thead><tr><th class="ctr">ที่</th><th>โรงเรียน</th><th>ชื่อ นามสกุล</th><th class="ctr">ชั้น</th><th>ลายมือชื่อ</th><th>หมายเหตุ</th></tr></thead>' + h + '</table>' +
      '<div class="end"><div></div><div class="sg">ลงชื่อ.......................................................<br>(.......................................................)<br>ผู้รับลงทะเบียน</div></div></div>';
  }

  /* ---------- ตาราง Excel ---------- */
  function table(ids) {
    var out = [['รายการแข่งขัน', 'เลขที่ใบสมัคร', 'โรงเรียน', 'ทีมที่', 'คำนำหน้า', 'ชื่อ นามสกุล', 'ชั้น', 'ครูผู้ฝึกซ้อม', 'Backing Track']];
    ids.forEach(function (id) { entries(id).forEach(function (x) { x.students.forEach(function (s) { out.push([EV[id].name, x.no, x.school, EV[id].type === 'team' ? s.team : '', s.sex, s.name, 'ป.' + s.grade, x.coaches.join(', '), s.track || '']); }); }); });
    return out;
  }
  function safe(v) { v = String(v === undefined || v === null ? '' : v).replace(/[\t\r\n]+/g, ' '); return /^[=+\-@]/.test(v) ? "'" + v : v; }   // กันข้อความที่ Excel อ่านเป็นสูตร
  function tsv(t) { return t.map(function (r) { return r.map(safe).join('\t'); }).join('\n'); }
  function csv(t) { return '\ufeff' + t.map(function (r) { return r.map(function (v) { return '"' + safe(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'); }
  function all() { return D.events.map(function (e) { return e.id; }); }

  /* ---------- เหตุการณ์ ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'), a; if (!b || !DATA) return;
    if ((a = b.getAttribute('data-tab'))) { tab = a; [].forEach.call(document.querySelectorAll('[data-tab]'), function (x) { x.setAttribute('aria-selected', String(x === b)); }); body(); return; }
    if ((a = b.getAttribute('data-ev'))) { pick = a; body(); var r = $('#roster'); if (window.innerWidth < 921) r.scrollIntoView(); $('[data-ev="' + a + '"]').focus({ preventScroll: true }); return; }
    if ((a = b.getAttribute('data-open'))) { open = open === a ? '' : a; rows(); $('[data-open="' + a + '"]').focus({ preventScroll: true }); return; }
    a = b.getAttribute('data-a'); if (!a) return;
    if (a === 'reload') { b.classList.add('busy'); load().then(function () { UI.toast('ข้อมูลล่าสุดแล้ว'); }, function (e) { b.classList.remove('busy'); UI.toast(e.message); }); }
    else if (a === 'out') { if (UI.isSample) { location.href = 'staff.html'; return; } ses(''); DATA = null; code = ''; login(); }
    else if (a === 'sample') { b.classList.add('busy'); window.PROT_DEMO.sample().then(load); }
    else if (a === 'print') window.PROT_PRINT.paper(sheet(EV[pick]));
    else if (a === 'printAll') { var L = D.events.filter(function (e) { return entries(e.id).length; }); if (L.length) window.PROT_PRINT.paper(L.map(sheet).join('')); else UI.toast('ยังไม่มีใบสมัคร'); }
    else if (a === 'printApp') window.PROT_PRINT.paper(window.PROT_PRINT.html(DATA.apps.filter(function (x) { return x.no === b.getAttribute('data-no'); })[0]));
    else if (a === 'copy') UI.copy(tsv(table([pick])), 'คัดลอกแล้ว นำไปวางใน Excel ได้เลย');
    else if (a === 'copyAll') UI.copy(tsv(table(all())), 'คัดลอกแล้ว นำไปวางใน Excel ได้เลย');
    else if (a === 'csv') UI.save('พรตนิทรรศ69_' + EV[pick].name.replace(/\s+/g, '-') + '.csv', csv(table([pick])), 'text/csv;charset=utf-8');
    else if (a === 'csvAll') UI.save('พรตนิทรรศ69_ผู้แข่งขันทั้งหมด.csv', csv(table(all())), 'text/csv;charset=utf-8');
  });
  document.addEventListener('input', function (ev) { if (ev.target.id === 'q') { q = ev.target.value; rows(); } });

  if (UI.isSample) {
    code = 'TEST69';
    UI.api('staff', { code: code }).then(function (r) { return r.apps.length ? null : window.PROT_DEMO.sample(); }).then(load).catch(function () { main.innerHTML = '<div class="empty"><p>เปิดหน้าตัวอย่างไม่ได้ กรุณาโหลดหน้านี้ใหม่</p></div>'; });
    return;
  }
  code = ses();
  if (code) load().catch(function (e) { ses(''); login(e.message); }); else login();
})();

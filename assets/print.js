/* พิมพ์ใบสมัคร A4 ภาพยืนยัน และข้อความสรุป */
(function () {
  'use strict';
  var D = window.PROT_DATA, UI = window.UI, esc = UI.esc, EV = {};
  D.events.forEach(function (e) { EV[e.id] = e; });
  var EVENT_LINE = UI.dateLong(D.eventDate).replace(/(\d{4})$/, 'พ.ศ. $1') + ' ณ ' + D.school;

  function gradeLong(e) { return 'ระดับชั้นประถมศึกษาปีที่ ' + e.grades[0] + '–' + e.grades[e.grades.length - 1]; }
  function typeLong(e) { return e.type === 'team' ? 'ประเภททีม (ทีมละ ' + e.size + ' คน)' : 'ประเภทเดี่ยว'; }

  function html(a) {
    var body = a.events.map(function (x, i) {
      var e = EV[x.id], team = e.type === 'team', last = 0, n = 0;
      var rows = x.students.map(function (s) {
        var h = ''; if (team && s.team !== last) { last = s.team; n = 0; h = '<tr><td colspan="' + (e.track ? 4 : 3) + '"><b>ทีมที่ ' + s.team + '</b></td></tr>'; }
        n++;
        return h + '<tr><td class="ctr" style="width:12mm">' + n + '</td><td>' + esc(s.sex + s.name) + '</td><td class="ctr" style="width:22mm">ป.' + s.grade + '</td>' + (e.track ? '<td style="width:52mm">' + (s.track ? 'ส่งลิงก์ Backing Track แล้ว' : 'ยังไม่ได้ส่งลิงก์') + '</td>' : '') + '</tr>';
      }).join('');
      return '<div class="ev"><h2>' + (i + 1) + '. ' + esc(e.formal) + ' ' + typeLong(e) + ' ' + gradeLong(e) + '</h2><table><thead><tr><th class="ctr">ที่</th><th>ชื่อผู้เข้าร่วมแข่งขัน</th><th class="ctr">ชั้น</th>' + (e.track ? '<th>ไฟล์ดนตรี</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table><p>คุณครูผู้ฝึกซ้อม: ' + x.coaches.map(function (c, j) { return (x.coaches.length > 1 ? (j + 1) + '. ' : '') + esc(c); }).join(' &nbsp; ') + '</p></div>';
    }).join('');
    return '<div class="pf"><img src="assets/img/crest.webp" alt=""><h1>ใบสมัคร<br>' + esc(D.fullName) + '<br>' + esc(EVENT_LINE) + '</h1>' +
      '<div class="m"><span><b>เลขที่ใบสมัคร</b> ' + esc(a.no) + '</span><span>' + (a.rev ? 'แก้ไขล่าสุด ' + esc(UI.dateTime(a.updatedAt)) : 'ส่งเมื่อ ' + esc(UI.dateTime(a.sentAt))) + '</span></div>' +
      '<p style="margin-top:2mm"><b>ชื่อโรงเรียน</b> ' + esc(a.school) + '</p><p>มีความประสงค์นำนักเรียนเข้าร่วมแข่งขันทั้งสิ้นจำนวน ' + a.events.length + ' รายการ</p>' + body +
      '<div class="end"><div><h2>คุณครูผู้ติดต่อประสานงาน</h2>' + a.people.map(function (p, i) { return '<p>' + (i + 1) + '. ' + esc(p.name) + '<br>&nbsp;&nbsp;&nbsp; โทรศัพท์ ' + esc(UI.phoneText(p.phone)) + (p.email ? '<br>&nbsp;&nbsp;&nbsp; อีเมล ' + esc(p.email) : '') + '</p>'; }).join('') +
      '</div><div class="sg">ลงชื่อ.......................................................<br>(.......................................................)<br>คุณครูผู้ดูแลหรือผู้ติดต่อประสานงาน</div></div></div>';
  }

  function toPaper(h) {
    var box = document.getElementById('printArea'); box.innerHTML = h;
    var wait = Promise.all([].map.call(box.querySelectorAll('img'), function (i) { return i.complete ? 0 : new Promise(function (ok) { i.onload = i.onerror = ok; }); }));
    var fonts = document.fonts && document.fonts.load ? Promise.all(['400 16px "TH Sarabun PSK"', '700 16px "TH Sarabun PSK"'].map(function (f) { return document.fonts.load(f, 'กA1'); })) : 0;
    return Promise.all([wait, fonts]).then(function () { window.print(); }, function () { window.print(); });
  }
  function overlay(inner) {
    var o = document.createElement('div'); o.className = 'over'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="over-in">' + inner + '<div class="acts" style="justify-content:center;margin-top:14px"><button type="button" class="btn btn-plum" data-act="close">ปิด</button></div></div>';
    document.body.appendChild(o); o.querySelector('[data-act="close"]').focus();
    o.addEventListener('click', function (e) { if (e.target === o) document.body.removeChild(o); });
    return o;
  }

  function print(a) {
    if (!UI.inApp) return toPaper(html(a));
    overlay('<h2>พิมพ์จากเบราว์เซอร์ของเครื่อง</h2><p style="margin-top:8px">แอปที่เปิดอยู่สั่งพิมพ์ไม่ได้ กดปุ่มด้านล่างเพื่อเปิดใน Chrome หรือ Safari แล้วใช้เลขที่ <b>' + esc(a.no) + '</b> กับเบอร์โทรศัพท์เปิดใบสมัครอีกครั้ง</p><p style="margin-top:14px"><a class="btn btn-gold" href="' + location.pathname + '?openExternalBrowser=1#/check">เปิดในเบราว์เซอร์</a></p>');
  }

  function text(a) {
    var L = ['ใบสมัครแข่งขันทักษะทางวิชาการ พรตนิทรรศ 69', 'เลขที่ใบสมัคร: ' + a.no, a.school, 'วันแข่งขัน: ' + UI.dateLong(D.eventDate) + ' ณ ' + D.school, ''];
    a.events.forEach(function (x, i) {
      var e = EV[x.id], last = 0;
      L.push((i + 1) + '. ' + e.name);
      x.students.forEach(function (s) { if (e.type === 'team' && s.team !== last) { last = s.team; L.push('   ทีมที่ ' + last); } L.push('   - ' + s.sex + s.name + ' ป.' + s.grade); });
      L.push('   ครูผู้ฝึกซ้อม: ' + x.coaches.join(', '));
    });
    L.push('');
    a.people.forEach(function (p) { L.push('ผู้ประสานงาน: ' + p.name + ' โทร ' + UI.phoneText(p.phone) + (p.email ? ' อีเมล ' + p.email : '')); });
    L.push('ตรวจสอบหรือแก้ไขใบสมัคร: ' + (window.PROT_CONFIG.siteUrl || location.href.split('#')[0]) + '#/check');
    return L.join('\n');
  }

  /* ภาพยืนยัน กว้าง 1080 สูงตามจำนวนรายชื่อ */
  function pic(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function image(a) {
    var W = 1080, pad = 64, fonts = ['italic 900 60px Kanit', '700 40px Kanit', '400 32px Anuphan', '700 32px Anuphan'];
    var ready = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f, 'กA1'); })) : Promise.resolve();
    return Promise.all([pic('assets/img/crest.webp'), ready].concat(a.events.map(function (x) { return pic('assets/img/' + EV[x.id].img + '.webp'); }))).then(function (r) {
      var c = document.createElement('canvas'), g = c.getContext('2d');
      function lines(t, font, w) {
        g.font = font; var out = [], cur = '';
        t.split(' ').forEach(function (k) { var n = cur ? cur + ' ' + k : k; if (g.measureText(n).width > w && cur) { out.push(cur); cur = k; } else cur = n; });
        out.push(cur); return out;
      }
      function paint(draw) {
        var y = 0;
        function put(t, font, color, x, h, w) { lines(t, font, w || W - pad - x).forEach(function (l) { if (draw) { g.font = font; g.fillStyle = color; g.fillText(l, x, y + h * .74); } y += h; }); }
        if (draw) {
          g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, W, c.height);
          g.fillStyle = '#2a1245'; g.fillRect(0, 0, W, 330);
          var band = function (x, w, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, 330); g.lineTo(x + 190, 0); g.lineTo(x + 190 + w, 0); g.lineTo(x + w, 330); g.fill(); };
          band(735, 14, '#ffd23f'); band(765, 130, '#e87700'); band(895, 420, '#f6a623');
          if (r[0]) g.drawImage(r[0], 58, 70, 156, 191);
        }
        y = 62; put('เปิดบ้านวิชาการ โรงเรียนพรตพิทยพยัต', '700 30px Anuphan', '#ffd23f', 244, 44, 640);
        put('พรตนิทรรศ 69', 'italic 900 84px Kanit', '#ffffff', 244, 108, 640);
        put('ใบสมัครแข่งขันทักษะทางวิชาการ', '700 33px Kanit', '#ffffff', 244, 48, 640);
        y = 352; put('เลขที่ใบสมัคร', '700 30px Anuphan', '#574a68', pad, 44); put(a.no, 'italic 900 86px Kanit', '#3a1d5c', pad, 108);
        put(a.school, '700 42px Kanit', '#221433', pad, 60);
        put('แข่งขัน' + UI.dateLong(D.eventDate) + ' ณ ' + D.school, '400 30px Anuphan', '#221433', pad, 46);
        a.people.forEach(function (p) { put('ผู้ประสานงาน ' + p.name + ' โทร ' + UI.phoneText(p.phone), '400 30px Anuphan', '#221433', pad, 46); });
        y += 14;
        a.events.forEach(function (x, i) {
          var e = EV[x.id], top = y, last = 0; y += 20;
          put(e.name, '700 36px Kanit', '#3a1d5c', 212, 52);
          x.students.forEach(function (s) { if (e.type === 'team' && s.team !== last) { last = s.team; put('ทีมที่ ' + last, '700 28px Anuphan', '#574a68', 212, 42); } put(s.sex + s.name + '  ป.' + s.grade, '400 31px Anuphan', '#221433', 212, 46); });
          put('ครูผู้ฝึกซ้อม ' + x.coaches.join(', '), '400 27px Anuphan', '#574a68', 212, 42);
          y = Math.max(y, top + 150);
          if (draw) { g.fillStyle = '#ddd3e6'; g.fillRect(pad, top, W - pad * 2, 2); if (r[i + 2]) g.drawImage(r[i + 2], pad, top + 16, 126, 126); }
          y += 14;
        });
        if (draw) { g.fillStyle = '#ddd3e6'; g.fillRect(pad, y, W - pad * 2, 2); }
        y += 20; put('ใช้เลขที่ใบสมัครกับเบอร์โทรศัพท์ผู้ประสานงาน เพื่อเปิดดูหรือแก้ไขใบสมัครบนเว็บ', '400 27px Anuphan', '#574a68', pad, 42);
        return y + 40;
      }
      c.width = W; c.height = 10; g.textBaseline = 'alphabetic';
      c.height = Math.ceil(paint(false)); g.textBaseline = 'alphabetic'; paint(true);
      var url = c.toDataURL('image/jpeg', .92), o = overlay('<h2>ภาพยืนยันใบสมัคร</h2><p>' + (UI.inApp || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'กดค้างที่ภาพ แล้วเลือกบันทึกภาพ' : 'กดปุ่มดาวน์โหลด หรือคลิกขวาที่ภาพแล้วบันทึก') + '</p><img alt="ภาพยืนยันใบสมัคร ' + esc(a.no) + '"><a class="btn btn-gold" download="' + esc(a.no) + '.jpg">ดาวน์โหลดภาพ</a>');
      o.querySelector('img').src = url; o.querySelector('a[download]').href = url;
    });
  }

  window.PROT_PRINT = { html: html, print: print, paper: toPaper, image: image, text: text, overlay: overlay };
})();

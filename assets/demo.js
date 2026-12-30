/*
 * โหมดทดลอง ใช้เมื่อ config.js ยังไม่ได้ใส่ apiUrl หรือเมื่อเปิด staff.html?demo
 * รันโค้ดหลังบ้านตัวจริง (โฟลเดอร์ apps-script) ในเบราว์เซอร์ เก็บข้อมูลไว้ในเครื่องที่เปิดเท่านั้น และไม่ส่งอีเมลจริง
 */
(function () {
  'use strict';
  if (!window.UI.isDemo) return;
  var KEY = window.UI.isSample ? 'prot69.sample' : 'prot69.demo', ready;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function load() {
    return ready || (ready = Promise.all(['Code', 'Mail', 'PdfData'].map(function (n) { return fetch('apps-script/' + n + '.gs').then(function (r) { if (!r.ok) throw new Error('load'); return r.text(); }); }).concat(script('dev/gas-mock.js'))).then(function (x) {
      var state = null;
      try { state = JSON.parse(localStorage.getItem(KEY), function (k, v) { return v && v.$date ? new Date(v.$date) : v; }); } catch (e) { state = null; }
      var fresh = !state; state = state || {};
      var env = window.makeGas(state), names = Object.keys(env).filter(function (k) { return k !== 'clearCache'; });
      var gs = new Function(names.join(','), x.slice(0, 3).join('\n') + '\nreturn { route_: route_, setup: setup };').apply(null, names.map(function (n) { return env[n]; }));
      var keep = function () {
        try { localStorage.setItem(KEY, JSON.stringify(state, function (k, v) { var o = this[k]; return o instanceof Date ? { $date: o.getTime() } : v; })); } catch (e) { /* ไม่มีผล */ }
      };
      if (fresh) { gs.setup(); state.sheets['ตั้งค่า'].forEach(function (r) { if (r[0] === 'รหัสเจ้าหน้าที่') r[1] = 'TEST69'; if (window.UI.isSample && r[0] === 'ปิดรับสมัคร') r[1] = new Date(Date.now() + 3e10); }); keep(); } else gs.setup();
      return { gs: gs, keep: keep };
    }));
  }
  /* ข้อมูลตัวอย่างสำหรับดูหน้าเจ้าหน้าที่ ชื่อทั้งหมดเป็นชื่อสมมติ */
  function sampleApps() {
    var D = window.PROT_DATA, B = ['ก้องภพ', 'คุณากร', 'ธนกฤต', 'ปุณณวิช', 'ภูมิพัฒน์', 'อชิระ', 'ณัฐดนัย', 'ศุภกร'], G = ['ขวัญข้าว', 'ชนิดา', 'ณิชา', 'พิมพ์ชนก', 'รมิดา', 'ลลิตา', 'กัญญา', 'อิงฟ้า'], S = ['สมมติ', 'ตัวอย่าง', 'ทดลอง', 'จำลอง', 'สาธิต'], n = 0;
    return [0, 1, 2, 3, 4, 5].map(function (k) {
      var coach = ['นางสาวสมใจ', 'นายสมศักดิ์', 'นางสมพร', 'นายสมชาย', 'นางสาวสมหมาย', 'นางสมศรี'][k] + ' ตัวอย่าง', has = {};
      var name = function (boy) { for (var i = 0; ; i++) { var t = (boy ? B : G)[((n >> 1) + i) % 8] + ' ' + S[(n + k + (i >> 3)) % 5]; if (!has[t]) { has[t] = 1; return t; } } };   // นักเรียนสมัครได้คนละ 1 รายการ
      return {
        school: 'โรงเรียนตัวอย่าง ' + (k + 1), people: [{ name: coach, phone: '08000000' + (10 + k), email: 'teacher' + (k + 1) + '@example.com' }], agree: true, nonce: 'sample-' + k + '-' + Date.now(),
        events: D.events.filter(function (e, i) { return (i * 5 + k * 3) % 7 < 4; }).map(function (e) {
          var L = [], size = e.size * (e.type === 'team' ? 1 + k % 2 : Math.min(e.quota, 1 + (k + e.no) % 3));
          for (var j = 0; j < size; j++) { var boy = e.sexes.length === 1 || n % 2 === 0; L.push({ sex: boy ? 'ด.ช.' : 'ด.ญ.', name: name(boy), grade: e.grades[n % e.grades.length], track: '' }); n++; }
          return { id: e.id, students: L, coaches: [coach] };
        })
      };
    });
  }
  window.PROT_DEMO = {
    sample: function () { return sampleApps().reduce(function (p, a) { return p.then(function () { return window.PROT_DEMO.call('submit', a); }).then(function (r) { if (!r.ok) throw new Error(r.error); }); }, Promise.resolve()); },
    call: function (action, data) {
      return load().then(function (x) {
        return new Promise(function (ok) {
          setTimeout(function () { var r = x.gs.route_(action, JSON.parse(JSON.stringify(data || {}))); x.keep(); ok(JSON.parse(JSON.stringify(r))); }, window.UI.isSample ? 0 : action === 'info' || action === 'quota' ? 60 : 500);
        });
      });
    }
  };
})();

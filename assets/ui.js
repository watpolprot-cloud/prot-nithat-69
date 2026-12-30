/* ฟังก์ชันกลางที่ใช้ร่วมกันทุกหน้า */
(function () {
  'use strict';
  var CFG = window.PROT_CONFIG || {};
  var UI = window.UI = {};

  /* ---------- ไอคอนเส้น ---------- */
  var P = {
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.100.800 3.500 2.700 3.500 5.500"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c0-4 3.300-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.200l3.300 2"/>',
    check: '<path d="M5 12.800l4.600 4.700L19.500 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    down: '<path d="M6 9.500l6 6 6-6"/>',
    phone: '<path d="M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2C10.500 19 5 13.500 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
    print: '<path d="M7 8V3.500h10V8M7 17H4.500A1.500 1.500 0 0 1 3 15.500V10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5.500a1.500 1.500 0 0 1-1.500 1.500H17"/><path d="M7 14h10v6.500H7z"/>',
    copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="2"/><path d="M15.500 8.500V5.500a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    image: '<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="8.800" cy="9.800" r="1.600"/><path d="M4 17l5-4.500 3.500 3 3.500-3.500 4.500 4.500"/>',
    download: '<path d="M12 4v11M7 10.500l5 5 5-5M4.500 20h15"/>',
    search: '<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500L20.500 20.500"/>',
    edit: '<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 2.900 0l.600.600a2 2 0 0 1 0 2.900L8.500 19 4 20zM14.500 6l3.500 3.500"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.600v.200"/>',
    alert: '<path d="M12 4L2.800 19.500h18.400L12 4zM12 10v4.500M12 17v.200"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    bag: '<path d="M5 8.500h14l-1 12H6l-1-12zM9 8.500V7a3 3 0 0 1 6 0v1.500"/>',
    home: '<path d="M4 11.500L12 4.500l8 7M6 10v10h12V10"/>',
    trophy: '<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0V4zM7.500 6H4.500c0 3 1 4.800 3.500 5.300M16.500 6h3c0 3-1 4.800-3.500 5.300M12 14.500V18M8.500 20.500h7M9.500 20.500c0-1.700 1-2.500 2.500-2.500s2.500.800 2.500 2.500"/>',
    music: '<path d="M9 17.500V5.500l10-2v12"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    refresh: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 4v4h-4"/>',
    mail: '<rect x="3" y="5.500" width="18" height="13.500" rx="2.500"/><path d="M3.800 7.500l8.200 6 8.200-6"/>',
    list: '<path d="M8.500 6.500h11M8.500 12h11M8.500 17.500h11M4.500 6.500h.200M4.500 12h.200M4.500 17.500h.200"/>'
  };
  UI.icon = function (n, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  };

  /* ---------- ข้อความ ---------- */
  UI.esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  UI.arabic = function (s) {
    return String(s || '').replace(/[๐-๙]/g, function (c) { return String(c.charCodeAt(0) - 0x0E50); });
  };
  UI.clean = function (s) {
    return UI.arabic(s).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/[\s\u00A0]+/g, ' ').trim();
  };
  UI.digits = function (s) { return UI.arabic(s).replace(/\D/g, ''); };
  UI.phoneText = function (s) {
    var d = UI.digits(s);
    if (d.length === 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length === 9) return d.slice(0, 1) + '-' + d.slice(1, 5) + '-' + d.slice(5);
    return String(s || '');
  };
  UI.phoneProblem = function (s) {
    var d = UI.digits(s);
    if (!d) return 'กรอกเบอร์โทรศัพท์';
    if (d.charAt(0) !== '0') return 'เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0';
    if (/^0[689]/.test(d) && d.length !== 10) return 'เบอร์มือถือต้องมี 10 หลัก ตอนนี้มี ' + d.length + ' หลัก';
    if (d.length < 9 || d.length > 10) return 'เบอร์โทรศัพท์ต้องมี 9 หรือ 10 หลัก ตอนนี้มี ' + d.length + ' หลัก';
    return '';
  };
  UI.email = function (s) { return UI.arabic(s).replace(/[\s\u00A0\u200B-\u200D\uFEFF]/g, '').toLowerCase(); };
  UI.emailProblem = function (s) {
    s = UI.email(s);
    if (!s) return 'กรอกอีเมล';
    if (/[\u0E00-\u0E7F]/.test(s)) return 'อีเมลมีตัวอักษรไทยปนอยู่';
    if (s.indexOf('@') < 0) return 'อีเมลต้องมีเครื่องหมาย @ เช่น somjai@gmail.com';
    if (s.length > 100 || !/^[a-z0-9_%+\-]+(\.[a-z0-9_%+\-]+)*@([a-z0-9]([a-z0-9\-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(s)) return 'อีเมลไม่ครบหรือมีอักขระที่ใช้ไม่ได้ เช่น somjai@gmail.com';
    return '';
  };
  /* ชื่อผู้ให้บริการที่น่าจะพิมพ์ผิด เช่น gmail.con คืนที่อยู่ที่น่าจะถูก ใช้เป็นคำแนะนำเท่านั้น */
  UI.emailGuess = function (s) {
    s = UI.email(s); if (UI.emailProblem(s)) return '';
    var at = s.lastIndexOf('@'), host = s.slice(at + 1), good = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com'];
    if (good.concat('ymail.com', 'mail.com', 'email.com', 'gmx.com', 'outlook.co.th', 'yahoo.co.th', 'hotmail.co.th', 'live.com').indexOf(host) >= 0) return '';
    var far = function (a, b) {
      var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
      for (i = 1; i <= a.length; i++) { var q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); p = q; }
      return p[b.length];
    };
    var hit = /^gmail\./.test(host) ? 'gmail.com' : good.filter(function (g) { return far(host, g) <= 2; })[0];
    return hit ? s.slice(0, at + 1) + hit : '';
  };
  UI.schoolText = function (s) {
    s = UI.clean(s).replace(/^(โรงเรียน|ร\.\s?ร\.|รร\.?)\s*/, '');
    return s ? 'โรงเรียน' + s : '';
  };

  /* ---------- วันที่ ---------- */
  var MONTH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var MSHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var DAY = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  function bkk(d) { return new Date(new Date(d).getTime() + 7 * 3600e3); }   // ใช้ getUTC* อ่านเป็นเวลาไทยเสมอ
  UI.dateLong = function (d) { d = bkk(d); return 'วัน' + DAY[d.getUTCDay()] + 'ที่ ' + d.getUTCDate() + ' ' + MONTH[d.getUTCMonth()] + ' ' + (d.getUTCFullYear() + 543); };
  UI.dateMid = function (d) { d = bkk(d); return DAY[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MSHORT[d.getUTCMonth()] + ' ' + (d.getUTCFullYear() + 543); };
  UI.dateParts = function (d) { d = bkk(d); return { day: DAY[d.getUTCDay()], d: d.getUTCDate(), m: MONTH[d.getUTCMonth()], ms: MSHORT[d.getUTCMonth()], y: d.getUTCFullYear() + 543 }; };
  UI.dateTime = function (d) {
    if (!d) return '';
    var t = bkk(d); if (isNaN(t)) return String(d);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return t.getUTCDate() + ' ' + MSHORT[t.getUTCMonth()] + ' ' + (t.getUTCFullYear() + 543) + ' เวลา ' + p(t.getUTCHours()) + '.' + p(t.getUTCMinutes()) + ' น.';
  };
  UI.clock = function (d) { var t = bkk(d), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(t.getUTCHours()) + '.' + p(t.getUTCMinutes()) + ' น.'; };
  UI.daysLeft = function (iso) {
    var a = bkk(Date.now()), b = bkk(iso);
    var x = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()), y = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
    return Math.round((y - x) / 864e5);
  };

  /* ---------- แจ้งเตือนสั้น ๆ ---------- */
  var toastTimer;
  UI.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!msg) { if (t) t.className = ''; clearTimeout(toastTimer); return; }
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'on';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = ''; }, 3200);
  };

  UI.copy = function (text, okMsg) {
    function old() {
      var a = document.createElement('textarea'); a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(a); return ok;
    }
    var done = function (ok) { UI.toast(ok ? (okMsg || 'คัดลอกแล้ว') : 'เครื่องนี้คัดลอกอัตโนมัติไม่ได้ กรุณาเลือกข้อความแล้วคัดลอกเอง'); return ok; };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return done(true); }, function () { return done(old()); });
    return Promise.resolve(done(old()));
  };

  UI.save = function (name, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type || 'text/plain;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };

  /* ---------- ที่เก็บในเครื่อง (บางเบราว์เซอร์ปิดไว้) ---------- */
  UI.store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ไม่มีผล */ } }
  };

  UI.uid = function () {
    var s = ''; var a = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 12; i++) a[i] = Math.random() * 256;
    for (var j = 0; j < 12; j++) s += ('0' + a[j].toString(16)).slice(-2);
    return s;
  };

  /* ---------- ติดต่อระบบ ---------- */
  UI.isSample = /\/staff(\.html)?$/.test(location.pathname) && /[?&]demo\b/.test(location.search);   // staff.html?demo = ดูหน้าเจ้าหน้าที่ด้วยข้อมูลสมมติ ไม่แตะใบสมัครจริง
  UI.isDemo = !CFG.apiUrl || UI.isSample;
  function err(message, code) { var e = new Error(message); e.code = code; return e; }
  function withTimeout(p, ms) {
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(err('ระบบตอบช้าเกินไป กรุณาลองอีกครั้ง', 'timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  function once(action, data) {
    if (UI.isDemo) return window.PROT_DEMO.call(action, data);
    var req = action === 'info'
      ? fetch(CFG.apiUrl + '?api=info', { redirect: 'follow' })
      : fetch(CFG.apiUrl, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, data: data }) });
    return withTimeout(req.then(function (r) { return r.json(); }), 45000);
  }
  /* ลองซ้ำ 1 ครั้งเมื่อเน็ตหลุด การส่งใบสมัครมีรหัสกันซ้ำ จึงไม่เกิดใบสมัครสองใบ */
  UI.api = function (action, data) {
    return once(action, data).catch(function (e) {
      if (e && e.code === 'server') throw e;
      return new Promise(function (ok) { setTimeout(ok, 1200); }).then(function () { return once(action, data); });
    }).catch(function () {
      throw err(navigator.onLine === false ? 'เครื่องไม่ได้เชื่อมต่ออินเทอร์เน็ต ข้อมูลที่กรอกยังอยู่ในเครื่องนี้ ลองส่งใหม่เมื่อต่อเน็ตได้' : 'ติดต่อระบบไม่ได้ ข้อมูลที่กรอกยังอยู่ในเครื่องนี้ กรุณาลองอีกครั้ง', 'network');
    }).then(function (r) {
      if (!r || r.ok !== true) { var e = err((r && r.error) || 'ระบบขัดข้อง กรุณาลองอีกครั้ง', (r && r.code) || 'server'); e.data = r; throw e; }
      return r;
    });
  };

  UI.inApp = /Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
})();

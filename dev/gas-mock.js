/*
 * จำลอง Google Apps Script ในหน่วยความจำ ให้รันโค้ดใน apps-script ตัวจริงได้โดยไม่ต้องต่อ Google (อีเมลไม่ถูกส่งจริง เก็บไว้ใน env._mail)
 * ใช้ใน 1) การทดสอบบน Node  2) โหมดทดลองของเว็บเมื่อยังไม่ได้ใส่ apiUrl
 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.makeGas = make(); })(this, function () {
  'use strict';
  return function makeGas(state) {
    state = state || {};
    var sheets = state.sheets = state.sheets || {}, order = state.order = state.order || [], props = state.props = state.props || {}, cache = {};
    function norm(v) { return typeof v === 'string' && v.charAt(0) === "'" ? v.slice(1) : v === undefined || v === null ? '' : v; }
    function chain(o) { return new Proxy(o, { get: function (t, k, r) { return k in t ? t[k] : function () { return r; }; } }); }   // คำสั่งจัดรูปแบบไม่มีผล
    function sheet(name) {
      var d = sheets[name];
      var S = {
        getName: function () { return name; },
        getLastRow: function () { for (var i = d.length; i > 0; i--) if (d[i - 1].some(function (v) { return v !== ''; })) return i; return 0; },
        getLastColumn: function () { return d.reduce(function (m, r) { return Math.max(m, r.length); }, 0); },
        getMaxRows: function () { return Math.max(1000, d.length); },
        insertColumnAfter: function (n) { d.forEach(function (r) { if (r.length > n) r.splice(n, 0, ''); }); return S; },
        appendRow: function (row) { S.getRange(S.getLastRow() + 1, 1, 1, row.length).setValues([row]); return S; },
        deleteRow: function (n) { d.splice(n - 1, 1); return S; },
        getDataRange: function () { return S.getRange(1, 1, Math.max(1, S.getLastRow()), Math.max(1, S.getLastColumn())); },
        getRange: function (r, c, nr, nc) {
          nr = nr || 1; nc = nc || 1;
          return chain({
            getSheet: function () { return S; }, getRow: function () { return r; }, getColumn: function () { return c; }, getNumRows: function () { return nr; }, getNumColumns: function () { return nc; },
            getValues: function () { var o = []; for (var i = 0; i < nr; i++) { var row = []; for (var j = 0; j < nc; j++) { var v = (d[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? '' : v); } o.push(row); } return o; },
            setValues: function (v) {
              if (v.length !== nr || v[0].length !== nc) throw new Error('ขนาดข้อมูลไม่ตรงช่วง ' + name + ' ' + v.length + 'x' + v[0].length + ' ช่วง ' + nr + 'x' + nc);
              v.forEach(function (row, i) { while (d.length < r + i) d.push([]); var t = d[r - 1 + i]; row.forEach(function (x, j) { while (t.length < c + j) t.push(''); if (typeof x === 'string' && x.charAt(0) === '=') (env._formulas = env._formulas || []).push(name); if (typeof x === 'string' && /^(?!')(\S+\s+)?\d{1,2}\s+\S+\s+\d{4}$/.test(x)) x = new Date(NaN); t[c - 1 + j] = norm(x);   /* ชีตจริงแปลงข้อความหน้าตาเป็นวันที่ให้เอง */ }); });
              return this;
            },
            setValue: function (v) { return this.setValues([[v]]); },
            check: function () { for (var i = 0; i < nr; i++) d[r - 1 + i][c - 1] = true; return this; }
          });
        }
      };
      return chain(S);
    }
    var ss = chain({
      getSheetByName: function (n) { return sheets[n] ? sheet(n) : null; },
      insertSheet: function (n) { sheets[n] = []; order.push(n); return sheet(n); },
      getSheets: function () { return order.map(sheet); },
      deleteSheet: function (s) { delete sheets[s.getName()]; order.splice(order.indexOf(s.getName()), 1); }
    });
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var env = {
      SpreadsheetApp: { getActive: function () { return ss; }, flush: function () {}, newDataValidation: function () { return chain({}); }, newConditionalFormatRule: function () { return chain({}); }, getUi: function () { return chain({ ButtonSet: { OK: 'O', OK_CANCEL: 'OC' }, Button: { OK: 'OK', CANCEL: 'NO' }, alert: function (a, b) { env._alert = b ? a + '\n' + b : a; (env._alerts = env._alerts || []).push(env._alert); return env._answer; } }); } },
      LockService: { getScriptLock: function () { return { tryLock: function () { return !env._busy; }, releaseLock: function () {} }; } },
      CacheService: { getScriptCache: function () { return { get: function (k) { return k in cache ? cache[k] : null; }, put: function (k, v) { cache[k] = v; }, remove: function (k) { delete cache[k]; } }; } },
      PropertiesService: { getScriptProperties: function () { return { getProperty: function (k) { return k in props ? props[k] : null; }, setProperty: function (k, v) { props[k] = String(v); }, deleteProperty: function (k) { delete props[k]; } }; } },
      Utilities: {
        newBlob: function (data, type, name) { return { data: data, type: type, name: name }; },
        formatDate: function (d, tz, f) {
          var t = new Date(d.getTime() + 7 * 3600e3);
          return f.replace(/yyyy/, t.getUTCFullYear()).replace(/MM/, p2(t.getUTCMonth() + 1)).replace(/dd/, p2(t.getUTCDate())).replace(/HH/, p2(t.getUTCHours())).replace(/mm/, p2(t.getUTCMinutes())).replace(/ss/, p2(t.getUTCSeconds())).replace(/'/g, '');
        }
      },
      MailApp: {
        getRemainingDailyQuota: function () { return env._quota === undefined ? 100 : env._quota; },
        sendEmail: function (m) {
          if (env._mailError) throw new Error(env._mailError);
          (env._mail = env._mail || []).push(m); if (env._quota !== undefined) env._quota -= m.to.split(',').length;
        }
      },
      ContentService: { MimeType: { JSON: 'json' }, createTextOutput: function (t) { return { text: t, setMimeType: function () { return this; } }; } },
      HtmlService: { createHtmlOutput: function (t) { return { text: t, setTitle: function () { return this; } }; } }
    };
    env.clearCache = function () { cache = {}; };
    return env;
  };
});

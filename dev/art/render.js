/* สร้างภาพสติกเกอร์ WebP จาก art.js : node dev/art/render.js [ชื่อ...]  */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const { art } = require('./art.js');
const out = path.join(__dirname, '../../assets/img'); const tmp = process.env.TMP_ART || path.join(require('os').tmpdir(), 'prot69-art'); fs.mkdirSync(tmp, { recursive: true });
const font = p => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../../assets/fonts', p)).toString('base64');
(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(art);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 280, height: 280 }, deviceScaleFactor: 2.4 });
  for (const n of names) {
    await p.setContent(`<style>@font-face{font-family:Kanit;font-weight:700;src:url(${font('kanit-700-thai.woff2')});unicode-range:U+0E00-0E7F}@font-face{font-family:Kanit;font-weight:700;src:url(${font('kanit-700-latin.woff2')});unicode-range:U+0000-00FF}html,body{margin:0;background:transparent}</style>
    <svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-20 -20 280 280"><defs><filter id="s" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="4.6" result="b"/><feComponentTransfer in="b" result="d"><feFuncA type="linear" slope="26" intercept="-1.6"/></feComponentTransfer>
      <feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/>
      <feOffset in="d" dy="5"/><feGaussianBlur stdDeviation="4"/><feColorMatrix type="matrix" values="0 0 0 0 .16  0 0 0 0 .07  0 0 0 0 .27  0 0 0 .34 0" result="sh"/>
      <feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#s)">${art[n]}</g></svg>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(60);
    await p.screenshot({ path: path.join(tmp, n + '.png'), omitBackground: true });
  }
  await b.close();
})();

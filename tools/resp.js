const { chromium } = require('playwright');
const W = [320, 360, 390, 414, 768, 820, 1024, 1280, 1440, 1920];
(async () => {
  const b = await chromium.launch();
  for (const f of process.argv.slice(2)) for (const w of W) {
    const mobile = w < 900;
    const p = await b.newPage({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: w < 500, hasTouch: w < 1100 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 80)));
    await p.goto('http://localhost:8765/' + f, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}' });
    await p.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager')); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth, out = [];
      const sw = document.documentElement.scrollWidth;
      const skip = e => e.closest('.moments,.sky,.snow,.site-snow,.pb-track,.vr-track,.mbar,[aria-hidden="true"],.store-hero-img,.dive-stage,.hero-pic,.cine,.drawer-wrap') ;
      for (const e of document.querySelectorAll('body *')) {
        if (skip(e)) continue;
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
        const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
        if (q.right > vw + 1 || q.left < -1) { if (!e.closest('[style*="overflow: hidden"],[style*="overflow:hidden"]') ) out.push('OFF ' + e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '').toString().slice(0, 30) + ' ' + Math.round(q.left) + '..' + Math.round(q.right)); }
        if (/^(H1|H2|H3|P|SPAN|A|BUTTON|LI|DT|DD|LABEL)$/.test(e.tagName) && e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' ) out.push('CLIP ' + e.tagName + ' "' + e.textContent.trim().slice(0, 30) + '"');
      }
      return { sw, vw, out: [...new Set(out)].slice(0, 12) };
    });
    console.log(f.padEnd(15), String(w).padStart(5), r.sw > r.vw ? 'HSCROLL ' + r.sw : 'ok', errs.length ? 'ERR ' + errs[0] : '', r.out.length ? '\n   ' + r.out.join('\n   ') : '');
    await p.close();
  }
  await b.close();
})();

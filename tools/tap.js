const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto('http://localhost:8765/' + process.argv[2], { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('a,button,input,textarea,[role=button]').forEach(e => {
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const q = e.getBoundingClientRect(); if (q.width === 0 || q.height === 0) return;
      const inline = e.tagName === 'A' && e.closest('p,li') && !e.className;
      if (q.height < 44 || q.width < 44) out.push({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 30), txt: (e.innerText || e.getAttribute('aria-label') || e.type || '').trim().slice(0, 28), w: Math.round(q.width), h: Math.round(q.height), inline });
    });
    return out;
  });
  r.forEach(x => console.log(JSON.stringify(x)));
  console.log('count', r.length);
  await b.close();
})();

const { setup } = require('./harness');
const S = __dirname + '/shots/';
(async () => {
  const H = await setup(__dirname + '/../index.html');
  // Desktop viewer, light
  let p = await H.newPage();
  await p.goto(H.ORIGIN + '/');
  await p.waitForTimeout(1500);
  await p.screenshot({ path: S + 'lib-desk.png' });
  // open book
  await p.click('.cin .go');
  await p.waitForSelector('#text p');
  await p.waitForTimeout(500);
  await p.screenshot({ path: S + 'read-desk.png' });
  await p.mouse.wheel(0, 500); await p.waitForTimeout(800);
  await p.screenshot({ path: S + 'read-desk-scrolled.png' });
  const saved = await p.evaluate(() => localStorage.getItem('ns:p:sample'));
  console.log('saved after scroll:', saved, 'hash', await p.evaluate(() => location.hash));
  await p.mouse.move(600, 20); await p.waitForTimeout(400);
  await p.click('#r-toc'); await p.waitForTimeout(400);
  await p.screenshot({ path: S + 'toc-desk.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.click('#r-set'); await p.waitForTimeout(300);
  await p.screenshot({ path: S + 'set-desk.png' });
  await p.click('#sets [data-v="ivory"]'); await p.click('#sets [data-step="s"][data-d="1"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: S + 'set-desk-ivory.png' });
  await p.click('#scrim');
  // next chapter via key
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400);
  console.log('after → hash', await p.evaluate(() => location.hash), 'title', await p.textContent('#text h1'));
  // scroll in ch2 then reload: should restore
  await p.mouse.wheel(0, 700); await p.waitForTimeout(900);
  const y1 = await p.evaluate(() => scrollY);
  await p.reload(); await p.waitForTimeout(1500);
  const y2 = await p.evaluate(() => scrollY);
  console.log('scroll before reload', y1, 'after', y2, 'hash', await p.evaluate(() => location.hash));
  // back to shelf
  await p.mouse.move(600, 20); await p.waitForTimeout(400);
  await p.click('#r-back'); await p.waitForTimeout(500);
  await p.screenshot({ path: S + 'lib-desk-continue.png' });
  console.log('errors:', p.errors);
  // Dark
  let d = await H.newPage({ dark: true });
  await d.goto(H.ORIGIN + '/'); await d.waitForTimeout(1200);
  await d.screenshot({ path: S + 'lib-dark.png' });
  await d.click('.cin .go'); await d.waitForTimeout(800);
  await d.screenshot({ path: S + 'read-dark.png' });
  // Phone
  const { devices } = require('playwright');
  let m = await H.newPage({ device: devices['iPhone 13'] });
  await m.goto(H.ORIGIN + '/'); await m.waitForTimeout(1200);
  await m.screenshot({ path: S + 'lib-phone.png', fullPage: true });
  await m.click('.cin .go'); await m.waitForTimeout(800);
  await m.screenshot({ path: S + 'read-phone.png' });
  await m.click('#r-toc'); await m.waitForTimeout(400);
  await m.screenshot({ path: S + 'toc-phone.png' });
  await m.click('#t-close'); await m.waitForTimeout(300);
  await m.click('#r-set'); await m.waitForTimeout(300);
  await m.screenshot({ path: S + 'set-phone.png' });
  // 720 pane
  let w = await H.newPage({ viewport: { width: 720, height: 900 } });
  await w.goto(H.ORIGIN + '/'); await w.waitForTimeout(1200);
  await w.screenshot({ path: S + 'lib-720.png' });
  const ov = await w.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log('720 horizontal overflow:', ov, 'phone overflow:', await m.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log('errors all:', d.errors, m.errors, w.errors);
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1); });

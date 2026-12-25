const { setup } = require('./harness.js');
const fs = require('fs');
(async () => {
  const H = await setup(__dirname + '/novel/test.html');
  for (let k = 1; k <= 6; k++) H.state.blobs.set('aavs-' + k, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k}.json`, 'utf8'));
  const out = {};
  // desktop light: library + chapter 1
  let p = await H.newPage({ dsf: 1 });
  await p.goto(H.ORIGIN + '/');
  await p.waitForTimeout(600);
  await p.screenshot({ path: 'shots/n-lib.png' });
  out.cont = await p.$eval('#cont-in h2', e => e.textContent);
  out.meta = await p.$eval('#cont-in .where', e => e.textContent);
  await p.goto(H.ORIGIN + '/#b-testbk-1'); await p.waitForTimeout(900);
  out.ch1 = await p.evaluate(() => ({ h1: document.querySelector('#text h1').textContent, sh: document.querySelectorAll('#text h2.sh').length, nt: document.querySelectorAll('#text p.nt').length, sep: document.querySelectorAll('#text p.sep').length, b: document.querySelectorAll('#text b').length, i: document.querySelectorAll('#text i').length, ps: document.querySelectorAll('#text > p, #text > h2').length, rawStar: [...document.querySelectorAll('#text p')].filter(e => e.textContent.includes('**')).length, first: document.querySelector('#text p.nt')?.textContent }));
  await p.screenshot({ path: 'shots/n-ch1.png' });
  await p.evaluate(() => scrollTo(0, 2600)); await p.waitForTimeout(400);
  await p.screenshot({ path: 'shots/n-ch1-mid.png' });
  // chapter 9 with italics, last chapter
  await p.goto(H.ORIGIN + '/#b-testbk-9'); await p.waitForTimeout(900);
  out.ch9 = await p.evaluate(() => { const i = [...document.querySelectorAll('#text i')]; return { i: i.length, sample: i.slice(0, 3).map(e => e.textContent), lit: [...document.querySelectorAll('#text p')].filter(e => /\*[^*]+\*/.test(e.textContent)).slice(0, 3).map(e => e.textContent.slice(0, 40)) } });
  const el = await p.$('#text i'); if (el) { await el.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -200)); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/n-ch9-ital.png' }); }
  await p.goto(H.ORIGIN + '/#b-testbk-54'); await p.waitForTimeout(900);
  out.ch54 = await p.evaluate(() => ({ h1: document.querySelector('#text h1').textContent, fin: document.querySelector('#endnav').textContent.slice(0, 40) }));
  // search across all chunks: text split by bold markup
  await p.goto(H.ORIGIN + '/#b-testbk-2'); await p.waitForTimeout(900);
  await p.keyboard.press('f'); await p.waitForTimeout(300);
  await p.fill('#f-q', '에드워드｜'); await p.press('#f-q', 'Enter');
  await p.waitForFunction(() => /곳/.test(document.querySelector('#f-st').textContent), null, { timeout: 15000 });
  out.find1 = await p.$eval('#f-st', e => e.textContent);
  await p.fill('#f-q', '늦었어'); await p.press('#f-q', 'Enter');
  await p.waitForFunction(() => /곳/.test(document.querySelector('#f-st').textContent), null, { timeout: 15000 });
  out.find2 = await p.$eval('#f-st', e => e.textContent);
  out.find2first = await p.$eval('#f-list .fr', e => e.textContent.slice(0, 80));
  await p.click('#f-list .fr'); await p.waitForTimeout(1200);
  out.jump = await p.evaluate(() => { const m = document.querySelector('#text mark'); if (!m) return null; const r = m.getBoundingClientRect(); return { txt: m.textContent, inItalic: !!m.closest('i'), visible: r.top > 0 && r.bottom < innerHeight, hash: location.hash } });
  await p.screenshot({ path: 'shots/n-jump.png' });
  // resume: scroll, reload
  await p.goto(H.ORIGIN + '/#b-testbk-12'); await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo(0, 5000)); await p.waitForTimeout(900);
  const before = await p.evaluate(() => scrollY);
  await p.goto(H.ORIGIN + '/'); await p.waitForTimeout(500);
  out.contWhere = await p.$eval('#cont-in .where', e => e.textContent);
  await p.click('#cont-in .go'); await p.waitForTimeout(1300);
  out.resume = { before, after: await p.evaluate(() => scrollY), hash: await p.evaluate(() => location.hash) };
  // TOC
  await p.keyboard.press('t'); await p.waitForTimeout(400);
  out.toc = await p.$$eval('#t-list button, #t-list a', es => [es.length, es.slice(0, 2).map(e => e.textContent), es.slice(-1).map(e => e.textContent)]);
  await p.screenshot({ path: 'shots/n-toc.png' });
  out.errors = p.errors;
  // phone dark
  const q = await H.newPage({ viewport: { width: 390, height: 844 }, dark: true, dsf: 2 });
  await q.goto(H.ORIGIN + '/#b-testbk-1'); await q.waitForTimeout(900);
  await q.screenshot({ path: 'shots/n-phone-ch1.png' });
  await q.evaluate(() => scrollTo(0, 1800)); await q.waitForTimeout(400);
  await q.screenshot({ path: 'shots/n-phone-mid.png' });
  out.phoneOverflow = await q.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  out.phoneErrors = q.errors;
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

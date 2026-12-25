// Saved Chinese edition: signed-out viewer (sample null) with a Chinese browser, phone + desktop
const { setup } = require('./harness.js');
const fs = require('fs'), path = require('path');
const BK = '482geoqxj', out = {};
const PAGE = process.env.PAGE, BL = process.env.BLOBS, SHOT = process.env.SHOT || '';
const bar = async (pg, sel) => { await pg.evaluate(() => document.querySelector('#reader').classList.remove('hide')); await pg.waitForTimeout(260); await pg.click(sel); };
const st = p => p.evaluate(() => { const P = [...document.querySelectorAll('#text > p:not(.sep)')]; return { n: P.length, hang: P.filter(e => /[가-힣]/.test(e.textContent)).length, first: (P[0] || {}).textContent, h1: document.querySelector('.chd h1')?.textContent, trn: document.querySelector('.trbox .trn')?.textContent, chips: [...document.querySelectorAll('.trbox .tch')].map(b => b.textContent + (b.disabled ? '(x)' : '') + (b.classList.contains('on') ? '*' : '')) } });
(async () => {
  const H = await setup(PAGE);
  for (const f of fs.readdirSync(BL)) H.state.blobs.set(f.replace('.json', ''), fs.readFileSync(path.join(BL, f), 'utf8'));
  const v = await H.newPage({ sample: 'null', locale: 'zh-CN', viewport: { width: 390, height: 844 }, dsf: SHOT ? 2 : 1 });
  await v.goto(H.ORIGIN + '/'); await v.waitForTimeout(600);
  await v.click('#grid .card'); await v.waitForTimeout(1500);
  out.offer = await v.evaluate(() => ({ hidden: document.querySelector('#offer').hidden, text: document.querySelector('#offer').textContent }));
  if (!out.offer.hidden) { await v.click('#offer [data-ofyes]'); await v.waitForTimeout(1500); }
  out.c1 = await st(v);
  if (SHOT) await v.screenshot({ path: SHOT + '-ch1.png' });
  await bar(v, '#r-next'); await v.waitForTimeout(1200); out.c2 = await st(v);
  // jump to the last chapter via TOC
  await bar(v, '#r-toc'); await v.waitForTimeout(400);
  out.toc = await v.evaluate(() => ({ parts: [...document.querySelectorAll('#t-parts button')].map(b => b.textContent), heads: [...document.querySelectorAll('#t-list h3')].map(h => h.textContent).slice(0, 3), first: [...document.querySelectorAll('#t-list .tc span')].slice(0, 3).map(s => s.textContent), cnt: document.querySelectorAll('#t-list .tc').length }));
  if (SHOT) await v.screenshot({ path: SHOT + '-toc.png' });
  await v.click('#t-list .tc[data-ci="93"]'); await v.waitForTimeout(1500); out.c93 = await st(v);
  // bilingual toggle
  await v.evaluate(() => window.scrollTo(0, 0)); await v.click('.trbox [data-bi]'); await v.waitForTimeout(500);
  out.bi = await v.evaluate(() => document.querySelectorAll('#text .og').length);
  if (SHOT) await v.screenshot({ path: SHOT + '-bi.png' });
  await v.click('.trbox [data-bi]'); await v.waitForTimeout(300);
  // back to Korean
  await v.click('.trbox [data-tl=""]'); await v.waitForTimeout(1200); out.ko = await st(v);
  // library title under zh
  await v.evaluate(() => localStorage.setItem('ns:set', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('ns:set') || '{}'), { tl: 'zh-Hans' }))));
  await v.goto(H.ORIGIN + '/'); await v.reload(); await v.waitForTimeout(800);
  out.lib = await v.evaluate(() => [...document.querySelectorAll('#grid .card b')].map(e => e.textContent));
  // desktop: end-of-chapter "next part" label
  const d = await H.newPage({ sample: 'null' });
  await d.goto(H.ORIGIN + '/'); await d.evaluate(() => localStorage.setItem('ns:set', JSON.stringify({ tl: 'zh-Hans' })));
  await d.goto(H.ORIGIN + '/#b-' + BK + '-13'); await d.reload(); await d.waitForTimeout(1500);
  out.end12 = await d.evaluate(() => document.querySelector('#endnav').textContent);
  out.d13 = await st(d);
  out.errs = v.errors.concat(d.errors);
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

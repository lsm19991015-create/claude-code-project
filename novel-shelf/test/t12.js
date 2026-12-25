const { setup } = require('./harness.js');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
const BK = '9vuu2qmxs', out = {};
const bar = async (pg, sel) => { await pg.evaluate(() => document.querySelector('#reader').classList.remove('hide')); await pg.waitForTimeout(260); await pg.click(sel); };
const until = async (p, fn, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(100); } return false; };
const st = p => p.evaluate(() => ({ pend: document.querySelectorAll('#text .pend').length, n: document.querySelectorAll('#text > p, #text > h2').length, calls: window.__S.calls, pill: !document.querySelector('#trp').hidden && document.querySelector('#trp').textContent, trn: document.querySelector('.trbox .trn')?.textContent, hash: location.hash }));
(async () => {
  const H = await setup(process.env.PAGE);
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  const p = await H.newPage({ sample: 'ok', delay: 900 });
  await p.goto(H.ORIGIN + '/#b-' + BK + '-12'); await p.waitForTimeout(800);
  await p.click('.trbox [data-tl="en"]');
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  const c0 = await p.evaluate(() => window.__S.calls); out.ch12calls = c0;
  await p.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.7)); await p.waitForTimeout(300);
  await p.evaluate(() => scrollBy(0, 40)); await p.waitForTimeout(1500);
  out.bgStarted = await p.evaluate(() => window.__S.calls) - c0;
  await bar(p, '#r-next'); await p.waitForTimeout(500);
  out.adopt = await st(p);
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.done = await st(p); out.ch13calls = out.done.calls - c0;
  // fresh translation of ch13 in another context for comparison of call count
  const q = await H.newPage({ sample: 'ok', delay: 50 });
  await q.goto(H.ORIGIN + '/#b-' + BK + '-13'); await q.waitForTimeout(700);
  await q.click('.trbox [data-tl="en"]');
  await until(q, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.freshCh13 = await q.evaluate(() => window.__S.calls - 1); // minus the titles call
  out.errs = p.errors.concat(q.errors);
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

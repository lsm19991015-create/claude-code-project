const { setup } = require('./harness.js');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
const BK = '9vuu2qmxs', out = {};
const bar = async (pg, sel) => { await pg.evaluate(() => document.querySelector('#reader').classList.remove('hide')); await pg.waitForTimeout(260); await pg.click(sel); };
const until = async (p, fn, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(100); } return false; };
const box = p => p.evaluate(() => { const b = document.querySelector('.chd .trbox'); return b && { chips: [...b.querySelectorAll('.tch')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '') + (x.disabled ? '(x)' : '')), trn: b.querySelector('.trn')?.textContent, bi: !!b.querySelector('[data-bi]') }; });
const st = p => p.evaluate(() => { const ps = [...document.querySelectorAll('#text > p, #text > h2')]; return { n: ps.length, pend: document.querySelectorAll('#text .pend').length, tagged: ps.filter(e => /^(EN|JA|ZH|TW):/.test(e.textContent) || e.classList.contains('sep')).length, og: document.querySelectorAll('#text .og').length, h1: document.querySelector('#text h1')?.textContent, calls: window.__S && window.__S.calls }; });
(async () => {
  const H = await setup(process.env.PAGE);
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  const p = await H.newPage({ sample: 'ok', delay: 150 });
  await p.goto(H.ORIGIN + '/#b-' + BK + '-6'); await p.waitForTimeout(800);
  out.koBox = await box(p);
  await p.click('.trbox [data-tl="en"]');
  await p.waitForTimeout(400); out.runBox = await box(p);
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.enBox = await box(p); out.en = await st(p);
  // bilingual on
  await p.click('.trbox [data-bi]'); await p.waitForTimeout(200);
  out.bi = await st(p);
  out.biSample = await p.evaluate(() => { const e = [...document.querySelectorAll('#text > p')].find(x => x.querySelector('.og')); return e && [e.firstChild.textContent.slice(0, 30), e.querySelector('.og').textContent.slice(0, 30)]; });
  // bookmark snippet excludes the original line
  await bar(p, '#r-bm'); await p.waitForTimeout(200);
  out.bm = await p.evaluate(() => JSON.parse(localStorage.getItem('ns:bm:9vuu2qmxs'))[0].s.slice(0, 40));
  // prefetch: scroll past half -> next chapter translated in background
  const c0 = await p.evaluate(() => window.__S.calls);
  await p.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.6)); await p.waitForTimeout(500);
  await p.evaluate(() => scrollBy(0, 30)); await p.waitForTimeout(800);
  out.prefetchCalls = await p.evaluate(() => window.__S.calls) - c0;
  out.pillDuringPrefetch = await p.evaluate(() => !document.querySelector('#trp').hidden);
  // open next chapter while prefetch runs: adopted, not restarted
  await bar(p, '#r-next'); await p.waitForTimeout(300);
  out.adopt = await st(p); out.adoptBox = await box(p);
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.adoptDone = await st(p);
  out.callsForCh7 = await p.evaluate(() => window.__S.calls) - c0;
  // a whole chapter is ~segments; compare with fresh translate of ch 8 later
  // switch language from the box: Japanese
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  const c1 = await p.evaluate(() => window.__S.calls);
  await p.click('.trbox [data-tl="ja"]');
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.ja = await st(p); out.jaBox = await box(p); out.jaCalls = await p.evaluate(() => window.__S.calls) - c1;
  // "more" opens the language sheet
  await p.click('.trbox [data-more]'); await p.waitForTimeout(200);
  out.more = await p.evaluate(() => !document.querySelector('#langs').hidden);
  await p.keyboard.press('Escape');
  // back to Korean
  await p.click('.trbox [data-tl=""]'); await p.waitForTimeout(700);
  out.ko = await st(p); out.koBox2 = await box(p);
  out.errs = p.errors;
  // signed-out
  const n = await H.newPage({ sample: 'null' });
  await n.goto(H.ORIGIN + '/#b-' + BK + '-2'); await n.waitForTimeout(1200);
  out.nulBox = await box(n); out.nerrs = n.errors;
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

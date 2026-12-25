const { setup } = require('./harness.js');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
const BK = '9vuu2qmxs';
const out = {};
const st = p => p.evaluate(() => {
  const ps = [...document.querySelectorAll('#text > p, #text > h2')];
  return { n: ps.length, pend: document.querySelectorAll('#text .pend').length, tagged: ps.filter(e => /^(EN|JA|ZH|TW):/.test(e.textContent) || e.classList.contains('sep')).length,
    h1: document.querySelector('#text h1')?.textContent, trn: document.querySelector('.chd .trn')?.textContent, pill: !document.querySelector('#trp').hidden && document.querySelector('#trp').textContent,
    lc: document.querySelector('#r-lc').textContent, lang: document.querySelector('#text').lang, calls: window.__S && window.__S.calls, max: window.__S && window.__S.max, sub: document.querySelector('#r-sub').textContent };
});
const bar = async (pg, sel) => { await pg.evaluate(() => document.querySelector('#reader').classList.remove('hide')); await pg.waitForTimeout(260); await pg.click(sel); };
const until = async (p, fn, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(100); } return false; };
const curP = p => p.evaluate(() => { const y = scrollY + 64; const ps = [...document.querySelectorAll('#text > p, #text > h2')]; let i = 0; ps.forEach((e, k) => { if (e.getBoundingClientRect().top + scrollY <= y) i = k; }); return i; });
(async () => {
  const H = await setup(process.env.PAGE||__dirname + '/../index.html');
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  // 1. signed-in reader: choose English mid-chapter
  const p = await H.newPage({ sample: 'ok' });
  await p.goto(H.ORIGIN + '/#b-' + BK + '-3'); await p.waitForTimeout(800);
  const ko = await st(p);
  await p.evaluate(() => { const e = document.querySelectorAll('#text > p')[60]; scrollTo(0, e.getBoundingClientRect().top + scrollY - 64); }); await p.waitForTimeout(500);
  const before = await curP(p);
  await p.mouse.move(600, 20); await p.waitForTimeout(300); await bar(p, '#r-lang'); await p.waitForTimeout(200);
  out.sheet = await p.evaluate(() => ({ btns: [...document.querySelectorAll('#l-list button')].map(b => b.textContent + (b.disabled ? '(x)' : '')), note: document.querySelector('#l-note').textContent, own: document.querySelector('#l-own').hidden }));
  await p.click('#l-list [data-tl="en"]');
  await p.waitForTimeout(150); out.mid = await st(p);
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  await p.waitForTimeout(300);
  out.en = await st(p); out.en.ko_n = ko.n; out.en.posBefore = before; out.en.posAfter = await curP(p);
  out.en.tiers = await p.evaluate(() => [...new Set(window.__S.tiers)]);
  out.en.firstPromptHas = await p.evaluate(() => { const s = window.__S.prompts[0]; return { glossEmpty: /GLOSSARY: empty/.test(s), md: /section heading/.test(s), style: /American English/.test(s) }; });
  out.en.laterGloss = await p.evaluate(() => /용어1 → EN-term1/.test(window.__S.prompts[window.__S.prompts.length - 1]));
  // reload: from device cache, no new calls
  await p.reload(); await p.waitForTimeout(1200);
  out.reload = await st(p);
  // next chapter, stop, continue
  await p.evaluate(() => window.__S.calls = 0);
  await bar(p, '#r-next'); await p.waitForTimeout(400);
  await until(p, () => !document.querySelector('#trp').hidden, 3000);
  await p.click('#trp [data-trstop]'); await p.waitForTimeout(300);
  out.stopped = await st(p);
  out.stopped.cont = await p.evaluate(() => !!document.querySelector('.chd [data-trgo]'));
  await p.click('.chd [data-trgo]');
  await until(p, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.cont = await st(p);
  // toc shows translated titles
  await bar(p, '#r-toc'); await p.waitForTimeout(300);
  out.toc = await p.evaluate(() => [...document.querySelectorAll('#t-list .tc span')].slice(0, 3).map(e => e.textContent));
  await p.keyboard.press('Escape');
  // back to Korean
  await bar(p, '#r-lang'); await p.click('#l-list [data-tl=""]'); await p.waitForTimeout(600);
  out.backKo = await st(p);
  out.errs1 = p.errors;

  // 2. mismatch -> split
  const q = await H.newPage({ sample: 'badonce' });
  await q.goto(H.ORIGIN + '/#b-' + BK + '-5'); await q.waitForTimeout(700);
  await bar(q, '#r-lang'); await q.click('#l-list [data-tl="ja"]');
  await until(q, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.split = await st(q); out.split.fonts = await q.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => /JP|Literata/.test(h)).length);
  out.split.rf = await q.evaluate(() => getComputedStyle(document.querySelector('#reader')).getPropertyValue('--rf').slice(0, 40));

  // 3. signed out with English preset
  const n = await H.newPage({ sample: 'null' });
  await n.goto(H.ORIGIN + '/'); await n.evaluate(() => localStorage.setItem('ns:set', JSON.stringify({ tl: 'en' })));
  await n.goto(H.ORIGIN + '/#b-' + BK + '-2'); await n.reload(); await n.waitForTimeout(1200);
  out.nul = await st(n);
  await bar(n, '#r-lang'); await n.waitForTimeout(150);
  out.nul.sheet = await n.evaluate(() => ({ dis: document.querySelectorAll('#l-list button:disabled').length, all: document.querySelectorAll('#l-list button').length, note: document.querySelector('#l-note').textContent }));
  // 4. denied + limited
  const d = await H.newPage({ sample: 'deny' });
  await d.goto(H.ORIGIN + '/#b-' + BK + '-2'); await d.waitForTimeout(700); await bar(d, '#r-lang'); await d.click('#l-list [data-tl="zh-Hans"]'); await d.waitForTimeout(800);
  out.deny = await st(d);
  const l = await H.newPage({ sample: 'limit' });
  await l.goto(H.ORIGIN + '/#b-' + BK + '-2'); await l.waitForTimeout(700); await bar(l, '#r-lang'); await l.click('#l-list [data-tl="zh-Hant"]'); await l.waitForTimeout(800);
  out.limit = await st(l); out.limit.retry = await l.evaluate(() => !!document.querySelector('.chd [data-trgo]'));
  // 5. offer banner for a Japanese browser
  const j = await H.newPage({ sample: 'ok', locale: 'ja-JP' });
  await j.goto(H.ORIGIN + '/#b-' + BK + '-1'); await j.waitForTimeout(900);
  out.offer = await j.evaluate(() => !document.querySelector('#offer').hidden && document.querySelector('#offer').textContent);
  await j.click('#offer [data-ofyes]');
  await until(j, () => !document.querySelector('#text .pend') && document.querySelector('#trp').hidden);
  out.offerAfter = await st(j);
  out.errs = [q, n, d, l, j].flatMap(x => x.errors);
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

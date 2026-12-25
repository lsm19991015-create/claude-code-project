const { setup } = require('./harness.js');
const { devices } = require('playwright');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
const BK = '9vuu2qmxs', out = {};
const box = p => p.evaluate(() => { const b = document.querySelector('.chd .trbox'); return { dis: [...b.querySelectorAll('.tch:disabled')].length, trn: b.querySelector('.trn')?.textContent }; });
(async () => {
  const H = await setup(process.env.PAGE);
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  for (const [mode, loc] of [['null', 'ko-KR'], ['deny', 'ko-KR'], ['code:sampling_disabled', 'ja-JP'], ['code:capability_disabled', 'ko-KR'], ['code:session_expired', 'ko-KR'], ['code:upstream_error', 'ko-KR']]) {
    const p = await H.newPage({ sample: mode, locale: loc, ...(mode === 'null' ? { device: devices['iPhone 13'] } : {}) });
    await p.goto(H.ORIGIN + '/#b-' + BK + '-2'); await p.waitForTimeout(900);
    const before = await box(p);
    if (mode !== 'null') { await p.click('.trbox [data-tl="en"]'); await p.waitForTimeout(800); }
    out[mode] = { before, after: await box(p), errs: p.errors };
    if (mode === 'null') await p.screenshot({ path: 'shots/why-null-phone.png' });
  }
  console.log(JSON.stringify(out, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

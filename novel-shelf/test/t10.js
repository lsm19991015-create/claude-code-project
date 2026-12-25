const { setup } = require('./harness.js');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
(async () => {
  const H = await setup(__dirname + '/../index.html');
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  const p = await H.newPage({ sample: 'ok', delay: 20 });
  await p.goto(H.ORIGIN + '/#b-9vuu2qmxs-1'); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('#r-lang').click()); await p.click('#l-list [data-tl="ja"]'); await p.waitForTimeout(3000);
  const pr = await p.evaluate(() => window.__S.prompts);
  console.log(pr[1].slice(0, 2600)); console.log('---- sizes', pr.map(x => x.length).join(','));
  await H.browser.close();
})();

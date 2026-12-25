const { setup } = require('./harness.js');
const fs = require('fs');
const ids = ['c779349278cbac9b201a70fb74734bc7','023ccf8541b88e3adbeb9e4b60a360fe','b1c7f4b28918139cfa9c6dc8a368ea76','f47b069d7b5506cdfb79eccbf0fdcd06','640d8ff3414c9ab86a92fedf1a2ed7eb','ab60657829ae2fc5315539fcf63b4444'];
(async () => {
  const H = await setup(__dirname + '/../index.html');
  ids.forEach((id, k) => H.state.blobs.set(id, fs.readFileSync(__dirname + `/novel/chunks/aavs-${k + 1}.json`, 'utf8')));
  const p = await H.newPage();
  await p.goto(H.ORIGIN + '/'); await p.waitForTimeout(500);
  const lib = await p.$$eval('#grid .card b', es => es.map(e => e.textContent));
  const r = [];
  for (const c of [1, 6, 11, 14, 17, 24, 54]) { await p.goto(H.ORIGIN + '/#b-9vuu2qmxs-' + c); await p.waitForTimeout(700); r.push(await p.evaluate(() => document.querySelector('#text h1')?.textContent + ' / ' + document.querySelectorAll('#text > p').length)); }
  // owner view: buildDoc round trip keeps md flag + chunks
  const o = await H.newPage({ owner: true });
  await o.goto(H.ORIGIN + '/'); await o.waitForTimeout(500);
  await o.click('[data-edit="9vuu2qmxs"]'); await o.fill('#ed-desc', 'ACADEMY VILLAIN CHRONICLES'); await o.click('#ed-go'); await o.waitForTimeout(1500);
  const doc = H.state.published[0];
  const m = /<script type="application\/json" id="lib">(.*?)<\/script>/s.exec(doc); const L = JSON.parse(m[1]);
  const bk = L.books.find(b => b.id === '9vuu2qmxs');
  console.log(JSON.stringify({ lib, r, rebuilt: { md: bk.md, ch: bk.ch.length, chunks: bk.chunks.length, cum: 'cum' in bk }, errors: p.errors.concat(o.errors) }, null, 1));
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1) });

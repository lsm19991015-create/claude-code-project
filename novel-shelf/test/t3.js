const { setup } = require('./harness');
const fs = require('fs');
(async () => {
  const H = await setup(__dirname + '/../index.html');
  const p = await H.newPage({ owner: true, offline: true });
  await p.goto(H.ORIGIN + '/'); await p.waitForTimeout(600);
  await p.click('#btn-up'); await p.waitForTimeout(200);
  // pass buffers with Korean names directly
  const D = __dirname + '/fx2/';
  await p.setInputFiles('#up-file', [2, 1, 3].map(v => ({ name: `검은 숲 ${v}권.txt`, mimeType: 'text/plain', buffer: fs.readFileSync(D + `v${v}.txt`) })));
  await p.waitForTimeout(800);
  console.log('files', await p.$eval('#up-file', i => [...i.files].map(f => f.name)));
  console.log('title', await p.inputValue('#up-title'), '| sum', await p.textContent('#up-sum'));
  console.log((await p.$$eval('#up-pv h4, #up-pv div', els => els.slice(0, 12).map(e => (e.tagName === 'H4' ? '## ' : '   ') + e.textContent))).join('\n'));
  await H.browser.close();
})();

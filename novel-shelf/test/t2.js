const { setup } = require('./harness');
const F = __dirname + '/fixtures/';
const S = __dirname + '/shots/';
(async () => {
  const H = await setup(__dirname + '/../index.html');
  const p = await H.newPage({ owner: true, offline: true });
  await p.goto(H.ORIGIN + '/'); await p.waitForTimeout(600);
  console.log('owner class:', await p.evaluate(() => document.documentElement.classList.contains('owner')));
  async function tryFiles(files, label) {
    await p.click('#btn-up'); await p.waitForTimeout(200);
    await p.setInputFiles('#up-file', files.map(f => F + f)); await p.waitForTimeout(500);
    const sum = await p.textContent('#up-sum');
    const pv = await p.$$eval('#up-pv h4, #up-pv div', els => els.slice(0, 14).map(e => (e.tagName === 'H4' ? '## ' : '   ') + e.textContent));
    const title = await p.inputValue('#up-title'), author = await p.inputValue('#up-author');
    console.log(`\n[${label}] title="${title}" author="${author}"\n  ${sum}\n  ${pv.join('\n  ')}`);
  }
  await tryFiles(['wrapped.txt'], 'hard-wrapped'); await p.click('#up-cancel');
  await tryFiles(['plain.txt'], 'no headings'); await p.click('#up-cancel');
  await tryFiles(['검은 숲 2권.txt', '검은 숲 1권.txt', '검은 숲 3권.txt'], 'multi-volume'); await p.click('#up-cancel');
  await tryFiles(['saga_euckr.txt'], 'saga EUC-KR');
  await p.screenshot({ path: S + 'upload-desk.png' });
  // first chapter text sample check via preview count
  await p.click('#up-go');
  await p.waitForTimeout(2500);
  console.log('\npublished versions:', H.state.published.length, 'blobs:', H.state.blobs.size, 'html bytes:', H.state.html.length);
  await p.waitForTimeout(800);
  console.log('books on shelf:', await p.$$eval('.card b', e => e.map(x => x.textContent)));
  await p.screenshot({ path: S + 'lib-after-upload.png' });
  // open new book, jump to chapter 30 via TOC
  await p.click('.card >> nth=0 >> a'); await p.waitForSelector('#text p'); await p.waitForTimeout(300);
  console.log('opened:', await p.textContent('#r-sub'), '| first para:', (await p.textContent('#text p:not(.pt)')).slice(0, 40));
  await p.click('#r-toc'); await p.waitForTimeout(300);
  console.log('toc parts chips:', await p.$$eval('#t-parts button', e => e.map(x => x.textContent)));
  await p.click('#t-parts [data-part="2"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: S + 'toc-saga.png' });
  await p.click('.tc[data-ci="29"]'); await p.waitForTimeout(500);
  console.log('ch30:', await p.textContent('#r-sub'), 'hash', await p.evaluate(() => location.hash), 'paras', await p.$$eval('#text > p', e => e.length), 'seps', await p.$$eval('#text p.sep', e => e.length));
  // edit then delete
  await p.click('#r-back'); await p.waitForTimeout(400);
  await p.click('.card >> nth=0 >> [data-edit]'); await p.fill('#ed-title', '대지의 노래 (수정)'); await p.click('#ed-go');
  await p.waitForTimeout(1500);
  console.log('after edit:', await p.$$eval('.card b', e => e.map(x => x.textContent)), 'versions', H.state.published.length);
  // the regenerated doc must still contain the sample + main script verbatim
  const html = H.state.html;
  console.log('doc checks: doctype', html.startsWith('<!DOCTYPE html>'), 'search meta', html.includes('claude:search'), 'one main script', (html.match(/<script id="main">/g) || []).length, 'one app', (html.match(/<div id="app">/g) || []).length);
  await p.click('.card >> nth=0 >> [data-del]'); await p.click('#del-go'); await p.waitForTimeout(1500);
  console.log('after delete:', await p.$$eval('.card b', e => e.map(x => x.textContent)), 'blobs left', H.state.blobs.size);
  console.log('errors:', p.errors);
  await H.browser.close();
})().catch(e => { console.error(e); process.exit(1); });

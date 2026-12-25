const { setup } = require('./harness.js');
const fs = require('fs'), path = require('path');
const BK='482geoqxj', PAGE=process.env.PAGE, BL=process.env.BLOBS, SHOT=process.env.SHOT||'';
const st = p => p.evaluate(() => { const P=[...document.querySelectorAll('#text > p:not(.sep)')]; return { n:P.length, hang:P.filter(e=>/[가-힣]/.test(e.textContent)).length, first:(P[0]||{}).textContent?.slice(0,40), last:(P[P.length-1]||{}).textContent?.slice(-40), h1:document.querySelector('.chd h1')?.textContent, trn:document.querySelector('.trbox .trn')?.textContent } });
(async () => {
  const H = await setup(PAGE);
  for (const f of fs.readdirSync(BL)) H.state.blobs.set(f.replace('.json',''), fs.readFileSync(path.join(BL,f),'utf8'));
  const out={};
  const d = await H.newPage({ sample:'null', locale:'zh-CN' });
  await d.goto(H.ORIGIN+'/'); await d.evaluate(()=>localStorage.setItem('ns:set', JSON.stringify({tl:'zh-Hans'})));
  for (const ci of [89,90,95,101,105,115,133,135]) { await d.goto(H.ORIGIN+'/#b-'+BK+'-'+ci); await d.reload(); await d.waitForTimeout(1400); out['c'+ci]=await st(d); if(SHOT&&ci==135) await d.screenshot({path:SHOT+'-134.png'}); }
  await d.evaluate(()=>localStorage.setItem('ns:set', JSON.stringify({tl:''})));
  await d.goto(H.ORIGIN+'/#b-'+BK+'-90'); await d.reload(); await d.waitForTimeout(1400); out.ko89=await st(d);
  out.errs=d.errors; console.log(JSON.stringify(out,null,1)); await H.browser.close();
})().catch(e=>{console.error(e);process.exit(1)});

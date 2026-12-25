// Test harness: serves the page at http://shelf.test/, fakes the platform's
// assets + artifact capabilities so the owner upload → publish round trip can run.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ORIGIN = 'http://shelf.test';

// Fake `sample`: "translates" by prefixing each line with a tag, keeping markup prefixes.
function SAMPLE_MOCK(opt) {
  const st = window.__S = { calls: 0, live: 0, max: 0, prompts: [], tiers: [], bad: opt.mode === 'badonce' ? 1 : 0 };
  window.__mkSample = () => {
    if (opt.mode === 'null') return null;
    const json = async (input, o = {}) => {
      st.calls++; st.live++; st.max = Math.max(st.max, st.live); st.prompts.push(input); st.tiers.push(o.modelTier);
      try {
        await new Promise((res, rej) => { const t = setTimeout(res, opt.delay); o.signal && o.signal.addEventListener('abort', () => { clearTimeout(t); rej({ code: 'aborted' }); }); });
        if (opt.mode === 'deny') throw { code: 'not_granted', message: 'no' };
        if (String(opt.mode).startsWith('code:')) throw { code: opt.mode.slice(5), message: 'x' };
        if (opt.mode === 'limit') throw { code: 'rate_limited', message: 'slow down' };
        const lang = /into ([A-Za-z ()]+?)\./.exec(input)[1];
        const tag = { 'English': 'EN', 'Japanese': 'JA', 'Simplified Chinese': 'ZH', 'Traditional Chinese (Taiwan)': 'TW' }[lang] || 'XX';
        if (/chapter titles/.test(input)) {
          const j = JSON.parse(input.slice(input.lastIndexOf('\n\n') + 2));
          return { title: tag + ' ' + j.title, desc: j.desc, chapters: j.chapters.map(c => tag + ' ' + c) };
        }
        const lines = JSON.parse(input.slice(input.indexOf('INPUT LINES:') + 14));
        const out = lines.map(l => l === '***' ? '***' : l.startsWith('## ') ? '## ' + tag + ':' + l.slice(3) : l.startsWith('> ') ? '> ' + tag + ':' + l.slice(2) : tag + ':' + l);
        if (st.bad && lines.length > 1) { st.bad--; out.pop(); }
        return { lines: out, terms: { ['용어' + st.calls]: tag + '-term' + st.calls } };
      } finally { st.live--; }
    };
    const f = async (i, o) => ({ text: JSON.stringify(await json(i, o)), truncated: false });
    f.json = json; f.limits = async () => ({ images: false });
    return f;
  };
}

exports.setup = async function (htmlPath, opts = {}) {
  const browser = await chromium.launch();
  const state = { html: fs.readFileSync(htmlPath, 'utf8'), blobs: new Map(), published: [], n: 0 };
  async function newPage(o = {}) {
    const ctx = await browser.newContext({ viewport: o.viewport || { width: 1280, height: 860 }, deviceScaleFactor: o.dsf || 1, colorScheme: o.dark ? 'dark' : 'light', ...(o.locale ? { locale: o.locale } : {}), ...(o.device || {}) });
    await ctx.route('**/*', async (route) => {
      const u = new URL(route.request().url());
      if (u.origin === ORIGIN) {
        if (u.pathname.startsWith('/_blob/')) {
          const id = decodeURIComponent(u.pathname.slice(7));
          if (!state.blobs.has(id)) return route.fulfill({ status: 404, body: 'nf' });
          return route.fulfill({ status: 200, contentType: 'application/json', body: state.blobs.get(id) });
        }
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: state.html });
      }
      if (u.host === 'cdnjs.cloudflare.com' && u.pathname.endsWith('jszip.min.js')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(__dirname + '/package/dist/jszip.min.js', 'utf8') });
      if (o.offline) return route.abort();
      return route.continue();
    });
    if (o.sample && !o.owner) {
      await ctx.addInitScript(SAMPLE_MOCK, { mode: o.sample, delay: o.delay || 120 });
      await ctx.addInitScript(() => { window.claude = { use: async (n) => { await new Promise(r => setTimeout(r, 30)); if (n === 'sample') return window.__mkSample(); return null; } }; });
    }
    if (o.owner) {
      if (o.sample) await ctx.addInitScript(SAMPLE_MOCK, { mode: o.sample, delay: o.delay || 120 });
      await ctx.exposeFunction('__up', (text) => { const id = 'a' + (++state.n).toString().padStart(31, '0'); state.blobs.set(id, text); return id; });
      await ctx.exposeFunction('__del', (id) => { state.blobs.delete(id); return true; });
      await ctx.exposeFunction('__pub', (html) => { state.published.push(html); state.html = html; return true; });
      await ctx.addInitScript(() => {
        window.claude = { use: async (n) => {
          await new Promise(r => setTimeout(r, 30));
          if (n === 'assets') return {
            upload: async (blob, opt) => { const t = await blob.text(); const id = await window.__up(t); return { id, url: '/_blob/' + id, sizeBytes: t.length, contentType: opt && opt.type }; },
            list: async () => ({ assets: [], usage: { files: 3, bytes: 4.2 * 1048576, maxFiles: 1000, maxBytes: 500 * 1048576 } }),
            delete: async (id) => { await window.__del(id); return { deleted: true }; },
          };
          if (n === 'sample' && window.__mkSample) return window.__mkSample();
          if (n === 'artifact') return { publish: async (html) => { await window.__pub(html); setTimeout(() => location.reload(), 50); } };
          return null;
        } };
      });
    }
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts|pretendard|ERR_/.test(m.text())) errors.push('console: ' + m.text()); });
    page.errors = errors;
    return page;
  }
  return { browser, state, newPage, ORIGIN };
};

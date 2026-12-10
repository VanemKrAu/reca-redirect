import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const target = 'https://www.taptap.cn/tools/36615';

function page({ protocol = 'https:', search = '', copyFails = false } = {}) {
  const ids = ['ticker','countdown-sec','countdown-label','toggle-auto-btn','progress-fill','copy-url-btn','redirect-status','target-link'];
  const nodes = Object.fromEntries(ids.map((id) => [id, {
    style: {}, attrs: {}, textContent: '', hidden: true,
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(_type, fn) { this.click = fn; },
  }]));
  nodes['target-link'].href = target;
  const navigations = [], copied = [];
  let now = 10000, tick;
  vm.runInNewContext(read('redirect.js'), {
    URLSearchParams, Date: { now: () => now },
    location: { protocol, search, replace: (url) => navigations.push(url) },
    document: { getElementById: (id) => nodes[id] },
    navigator: { clipboard: { writeText: async (url) => {
      if (copyFails) throw Error('clipboard unavailable');
      copied.push(url);
    } } },
    setInterval(fn) { tick = fn; return 1; },
    clearInterval() { tick = undefined; },
    setTimeout() { return 2; },
    clearTimeout() {},
  });
  return { nodes, navigations, copied, step(ms) { now += ms; tick?.(); } };
}

test('auto redirect goes only to the canonical TapTap URL after five seconds', () => {
  const p = page();
  p.step(4999);
  assert.deepEqual(p.navigations, []);
  p.step(1);
  assert.deepEqual(p.navigations, [target]);
});
test('pause preserves the remaining time and resume does not change the target', () => {
  const p = page();
  p.step(1000);
  p.nodes['toggle-auto-btn'].click();
  p.step(10000);
  assert.equal(p.nodes['toggle-auto-btn'].attrs['aria-pressed'], 'true');
  assert.equal(p.navigations.length, 0);
  p.nodes['toggle-auto-btn'].click();
  p.step(3999);
  assert.equal(p.navigations.length, 0);
  p.step(1);
  assert.deepEqual(p.navigations, [target]);
});
test('file preview and stay query leave the page in place', () => {
  for (const o of [{ protocol: 'file:' }, { search: '?stay=1' }]) {
    const p = page(o);
    p.step(60000);
    assert.equal(p.navigations.length, 0);
    assert.equal(p.nodes['toggle-auto-btn'].attrs['aria-pressed'], 'true');
  }
});
test('copy uses the canonical URL and reports an accessible fallback on rejection', async () => {
  const p = page();
  await p.nodes['copy-url-btn'].click();
  assert.deepEqual(p.copied, [target]);
  assert.equal(p.nodes['redirect-status'].textContent, p.nodes['copy-url-btn'].textContent);
  const fallback = page({ copyFails: true });
  await fallback.nodes['copy-url-btn'].click();
  assert.equal(fallback.copied.length, 0);
  assert.notEqual(fallback.nodes['redirect-status'].textContent, p.nodes['redirect-status'].textContent);
});
test('deep links and homepage share the same behavior, local assets, and direct CDN fonts', () => {
  const html = read('index.html');
  assert.equal(read('404.html'), html);
  assert.match(html, /<p class="migration-warning">/);
  assert.ok(html.includes('href="' + target + '"'));
  assert.ok(html.includes('href="/reca-redirect/"'));
  assert.match(html, /redirect\.css\?v=[a-f0-9]{10}/);
  assert.match(read('redirect.css'), /U\+3001/);
  assert.equal(read('redirect.css').match(/https:\/\/fonts\.gstatic\.cn\//g)?.length, 2);
  assert.equal(read('redirect.css').match(/font-display: swap/g)?.length, 2);
  assert.ok(readFileSync(new URL('reca-hero.webp', import.meta.url)).length < 250000);
});

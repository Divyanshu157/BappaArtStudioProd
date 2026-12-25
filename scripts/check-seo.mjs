import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = (path) => readFile('dist/' + path, 'utf8');
const urls = [
  ...(await read('sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g),
].map((m) => m[1]);
const gallery = await read('products.html');
const admin = await read('admin.html');
assert.match(admin, /name="robots" content="noindex/);
assert.match(admin, /<div id="root"><\/div>/);
assert.match(admin, /<script type="module"[^>]*src=/);
assert.equal(urls.length, new Set(urls).size);
assert.ok(urls.includes('https://www.bappaartstudio.com/products'));
for (const url of urls) {
  const path = new URL(url).pathname;
  assert.notEqual(path, '/admin');
  const page = await read(
    path === '/' ? 'index.html' : path.slice(1) + '.html',
  );
  assert.equal(page.match(/rel="canonical"/g)?.length, 1, url);
  assert.ok(page.includes('rel="canonical" href="' + url + '"'), url);
  assert.equal(page.match(/<h1\b/g)?.length, 1, url);
  assert.equal(page.match(/<title\b/g)?.length, 1, url);
  assert.equal(page.match(/name="description"/g)?.length, 1, url);
  for (const script of page.matchAll(
    /<script [^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
  ))
    JSON.parse(script[1]);
  if (path === '/' || path === '/products')
    assert.match(page, /marble moorti/i);
  if (path.startsWith('/products/')) {
    assert.ok(gallery.includes('href="' + path + '"'), path);
    assert.match(page, /"@type":"Product"/);
    assert.match(page, /<h1/);
  }
}
console.log('SEO checks passed for ' + urls.length + ' sitemap entries.');

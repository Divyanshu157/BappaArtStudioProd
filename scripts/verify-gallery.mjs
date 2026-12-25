import { loadEnv } from 'vite';
import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const env = loadEnv('production', '.', 'VITE_');
const base = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
assert(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) && key?.startsWith('sb_publishable_'),
  'Set the public project URL and publishable key before checking the gallery.');
const catalog = await fetch(base + '/rest/v1/products?select=id,title,category,price,dimensions,description&limit=1',
  { headers: { apikey: key }, signal: AbortSignal.timeout(15000) });
assert(catalog.ok && Array.isArray(await catalog.json()), 'Public catalog unavailable: ' + catalog.status);
console.log('Public catalog is readable.');
const folder = 'public/media-v1/';
const files = (await readdir(folder, {recursive:true})).map(name => name.replaceAll('\\','/'))
  .filter(name => name.includes('/') && name.endsWith('.webp'));
assert(files.length > 0, 'Run npm run images first.');
for (let i = 0; i < files.length; i += 4) {
  await Promise.all(files.slice(i, i+4).map(async name => {
    const response = await fetch(base + '/storage/v1/object/public/artwork/collection-v1/' + name.replaceAll('/', '-'),
      {signal:AbortSignal.timeout(20000)});
    assert(response.ok && response.headers.get('content-type')?.startsWith('image/webp'),
      name + ' unavailable: ' + response.status);
    const local = await readFile(folder + name);
    assert(local.equals(Buffer.from(await response.arrayBuffer())), name + ' differs from local WebP.');
  }));
}
console.log('Verified ' + files.length + ' public files against local WebP copies.');

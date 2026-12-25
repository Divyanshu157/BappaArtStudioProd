import sharp from 'sharp';
import { readdir, mkdir, stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';

const upload = process.argv.includes('--upload');
const env = loadEnv('production', '.', '');
const base = env.VITE_SUPABASE_URL;
const key = env.SUPABASE_SECRET_KEY;
if (upload && (!base?.match(/^https:\/\/[a-z0-9-]+\.supabase\.co$/) || !key)) {
  throw Error('Set VITE_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local');
}
let count = 0;
for (const file of await readdir('originals', {recursive:true})) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const source = path.join('originals', file);
  const product = !!path.parse(file).dir;
  const stem = file.replaceAll('\\','/').replace(/\.\w+$/, '');
  for (const thumb of product ? [false,true] : [false]) {
    const name = stem + (thumb ? '-small' : '') + '.webp';
    const dest = 'public/media-v1/' + name;
    await mkdir(path.dirname(dest), {recursive:true});
    const old = await stat(dest).catch(() => null);
    if (!old || old.mtimeMs < (await stat(source)).mtimeMs || old.mtimeMs < (await stat('scripts/images.mjs')).mtimeMs) {
      const width = thumb ? 480 : stem === 'logo' ? 320 : product ? undefined : 1920;
      const image = sharp(source).rotate();
      if (width) image.resize({width, withoutEnlargement:true});
      await image.webp({quality:thumb ? 84 : 92, effort:5}).toFile(dest);
    }
    if (product && upload) {
      const url = base + '/storage/v1/object/artwork/collection-v1/' + name.replaceAll('/', '-');
      const headers = {apikey:key, 'Content-Type':'image/webp', 'cache-control':'max-age=31536000', 'x-upsert':'true'};
      if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
      const response = await fetch(url, {method:'POST',headers,body:await readFile(dest)});
      if (!response.ok) throw Error(name + ' ' + await response.text());
      count++;
    }
  }
}
console.log(upload ? 'Uploaded ' + count + ' product files' : 'WebP images ready');

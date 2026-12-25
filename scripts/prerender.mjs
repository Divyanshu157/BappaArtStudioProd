import { build } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
await build({
  configFile: false,
  mode: 'production',
  resolve: { alias: { '@': resolve('.') } },
  build: {
    ssr: 'scripts/render.tsx',
    outDir: 'node_modules/.studio-ssr',
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
});
const { generate } = await import('../node_modules/.studio-ssr/render.mjs');
const shell = await readFile('dist/index.html', 'utf8');
// Serve the sign-in route directly with cleanUrls, outside the public sitemap.
await writeFile(
  'dist/admin.html',
  shell.replace(
    '<!-- page-meta -->',
    '<title>Studio Admin</title><meta name="robots" content="noindex, nofollow">',
  ),
);
const urls = [];
for (const { path, url, metadata, body } of await generate()) {
  const file = 'dist' + (path === '/' ? '/index' : path) + '.html';
  await mkdir(dirname(file), { recursive: true });
  const html = shell
    .replace('<!-- page-meta -->', () => metadata)
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + body + '</div>',
    );
  if (!html.includes('rel="canonical"'))
    throw Error('Missing canonical ' + path);
  await writeFile(file, html);
  urls.push('<url><loc>' + url + '</loc></url>');
}
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join('\n') +
    '\n</urlset>',
);
console.log('Generated ' + urls.length + ' public pages and sitemap');

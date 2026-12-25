import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {cpSync,readFileSync} from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';


// Local design fixtures are served by Vite only and never bundled into dist.
function previewReviews({middlewares}: Pick<import('vite').ViteDevServer,'middlewares'>) {
  middlewares.use('/__studio-review-samples.json', (_req,res) => {
    res.setHeader('Content-Type','application/json');
    res.end(readFileSync('scripts/review-samples.json'));
  });
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const cloud = env.VITE_CLOUD_IMAGES === 'true';
  if (cloud && !(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY)) {
    throw Error('Set Supabase URL and publishable key before enabling cloud images');
  }
  return {
    build: {copyPublicDir:false},
    plugins: [react(), tailwindcss(), {
      name: 'studio-images',
      configureServer: previewReviews,
      configurePreviewServer: previewReviews,
      transformIndexHtml(html) {
        return html.replace('<!-- hero-preload -->', `
          <script>
            if (location.pathname === '/') {
              const preload = document.createElement('link');
              preload.rel = 'preload';
              preload.as = 'image';
              preload.fetchPriority = 'high';
              preload.href = '/media-v1/banner2.webp';
              document.head.append(preload);
            }
          </script>`);
      },
      writeBundle(options) {
        cpSync('public', options.dir!, {
          recursive:true,
          filter: source => !cloud || path.basename(path.dirname(source)) !== 'media-v1' || source.endsWith('.webp')
        });
      },
    }],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: true,
      allowedHosts:['9458-27-100-12-194.ngrok-free.app'],
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyÃ¢Â€Â”file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      
      
      
    },
  };
});

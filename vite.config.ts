import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const root = __dirname;

/**
 * The HTML entry is `app.html` so that the repository root `index.html` can be the committed build output.
 * (GitHub Pages is currently served from the branch root; the Actions workflow deploys `dist/`.)
 * This plugin:
 *  - serves app.html at "/" during `vite dev` / `vite preview`
 *  - emits it as dist/index.html
 *  - mirrors the finished build into the repository root so both Pages modes serve identical files
 *    (skip with SYNC_ROOT=0).
 */
function pagesRootSync(): Plugin {
  let dist = path.resolve(root, 'dist');
  const copyDir = (from: string, to: string) => {
    fs.mkdirSync(to, {recursive: true});
    for (const entry of fs.readdirSync(from, {withFileTypes: true})) {
      const source = path.join(from, entry.name);
      const target = path.join(to, entry.name);
      if (entry.isDirectory()) copyDir(source, target);
      else fs.copyFileSync(source, target);
    }
  };
  return {
    name: 'pages-root-sync',
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url?.startsWith('/?')) req.url = '/app.html';
        next();
      });
    },
    closeBundle() {
      const emitted = path.join(dist, 'app.html');
      if (fs.existsSync(emitted)) fs.renameSync(emitted, path.join(dist, 'index.html'));
      if (process.env.SYNC_ROOT === '0' || !fs.existsSync(path.join(dist, 'index.html'))) return;
      // Remove stale generated files, then copy the fresh build over the repository root.
      for (const dir of ['assets', 'portfolio']) {
        const target = path.join(root, dir);
        if (!fs.existsSync(target)) continue;
        for (const file of fs.readdirSync(target)) {
          const full = path.join(target, file);
          if (fs.statSync(full).isFile()) fs.rmSync(full);
        }
      }
      copyDir(dist, root);
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), pagesRootSync()],
  build: {
    rollupOptions: {input: path.resolve(root, 'app.html')},
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
  },
  resolve: {alias: {'@': path.resolve(root, '.')}},
  server: {hmr: process.env.DISABLE_HMR !== 'true'},
  preview: {host: '127.0.0.1'},
});

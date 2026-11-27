import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyRuntimeAssets() {
  const dirsToCopy = ['assets/img', 'assets/audio', 'assets/fonts'];
  const skipRootImg = new Set([
    'bg.png', 'bgingame.png', 'bgklh.png', 'bglvl.png', 'bgmng.png',
    'button_bg.png', 'credit.png', 'lvlCL.png', 'lvlOP.png',
    'pilih_level2.png', 'reset.png', 'tes.png', 'ttp.png',
  ]);
  const skipAudio = new Set(['bgm.mp3', 'button.mp3', 'correct.mp3', 'lose.mp3', 'win.mp3', 'wrong.mp3']);

  function copyRecursive(src, dest, rootDir) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) {
        copyRecursive(s, d, rootDir);
      } else {
        if (rootDir === 'assets/img' && src === path.resolve('assets/img') && skipRootImg.has(entry.name)) {
          continue;
        }
        if (rootDir === 'assets/audio' && skipAudio.has(entry.name)) {
          continue;
        }
        fs.copyFileSync(s, d);
      }
    }
  }

  return {
    name: 'copy-numeria-runtime-assets',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/\s*<script[^>]*data-static-phaser[^>]*><\/script>\s*/i, '\n  ');
      },
    },
    closeBundle() {
      for (const rel of dirsToCopy) {
        copyRecursive(path.resolve(rel), path.resolve('dist', rel), rel);
      }
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600,
  },
  plugins: [copyRuntimeAssets()],
});


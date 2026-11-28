import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const revision = process.env.VERCEL_GIT_COMMIT_SHA || randomUUID();
const release = { version, revision };

export default defineConfig({
  define: {
    __FITNESS50_RELEASE__: JSON.stringify(release),
  },
  plugins: [{
    name: 'fitness50-version',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(release),
      });
    },
  }],
  base: './',
  build: {
    outDir: process.env.APPDEPLOY_VITE_OUT_DIR || 'dist',
    sourcemap:
      process.env.APPDEPLOY_VITE_SOURCEMAP === 'hidden' ? 'hidden' : false,
  },
});

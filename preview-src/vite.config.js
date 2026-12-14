import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — GitHub Pages のサブフォルダや、ファイルだけの配布でも動くように相対パスで出力
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', assetsDir: 'assets', chunkSizeWarningLimit: 1200,
    // トップ（index.html）と、インタビューのページ（interview.html）
    rollupOptions: { input: { main: 'index.html', interview: 'interview.html' } } }
});

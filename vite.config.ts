import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works on any static host (Vercel, Netlify, GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600, // three.js (hero only, lazy-loaded)
    rollupOptions: {
      output: { manualChunks: { leaflet: ['leaflet'] } },
    },
  },
});

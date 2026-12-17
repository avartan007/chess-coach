import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/analyze': { target: 'http://localhost:8000', changeOrigin: true },
      '/profile':  { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
          'motion-vendor': ['framer-motion'],
        },
      },
    },
  },
  optimizeDeps: { include: ['three', '@react-three/fiber', '@react-three/drei'] },
});

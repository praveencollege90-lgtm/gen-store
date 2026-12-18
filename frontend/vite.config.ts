import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

// Without this the live site would quietly call localhost.
if (process.env.VERCEL && !process.env.VITE_API_BASEURL)
  throw new Error('Set VITE_API_BASEURL to the API address in the Vercel project settings.');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    target: 'esnext',
    outDir: 'build',
  },
  server: {
    port: 3000,
    open: false,
  },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost:3000' } },
    setupFiles: './src/test/setup.ts',
    restoreMocks: true,
    testTimeout: 20000, // slow computers
  },
});

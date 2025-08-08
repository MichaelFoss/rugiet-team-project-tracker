import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    proxy: {
      '/api': `http://localhost:${process.env.VITE_CLIENT_PORT}`,
    },
  },
  envDir: '../..',
});

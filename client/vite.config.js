import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Read only PORT from the root .env, so the proxy always finds the backend.
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const { PORT = '5000' } = loadEnv(mode, projectRoot, 'PORT');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true, // CLIENT_URL depends on this port
      proxy: { '/api': `http://127.0.0.1:${PORT}` },
    },
  };
});

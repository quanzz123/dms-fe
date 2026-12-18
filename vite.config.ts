import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { nitro } from 'nitro/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());

  return {
    server: {
      port: Number(env.VITE_PORT) || 3000
    },
    plugins: [
      tsconfigPaths(),
      tailwindcss(),
      tanstackStart(),
      nitro({
        preset: process.env.VERCEL ? 'vercel' : 'node-server'
      }),
      viteReact()
    ]
  };
});

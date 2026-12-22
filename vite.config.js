import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';
import { bakePlans } from './scripts/bakePlans';

/** @type {import('vite').UserConfig} */
export default defineConfig(({ mode }) => ({
  plugins: [bakePlans(loadEnv(mode, process.cwd(), 'PUBLIC_').PUBLIC_API_URL), sveltekit()],
  esbuild: {
    drop: ['console', 'debugger']
  }
}));

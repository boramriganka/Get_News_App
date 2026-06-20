import { vercelPreset } from '@vercel/react-router/vite';

// React Router v7 framework-mode config. SSR enabled (PRD §10). The Vercel
// preset emits the Build Output API artifacts so the app deploys to Vercel as
// SSR with no custom server (ARCHITECTURE §7). Set RR_NO_PRESET=1 to produce a
// plain build/server/index.js for local verification with react-router-serve.
/** @type {import('@react-router/dev/config').Config} */
export default {
  ssr: true,
  appDirectory: 'app',
  presets: process.env.RR_NO_PRESET ? [] : [vercelPreset()],
};

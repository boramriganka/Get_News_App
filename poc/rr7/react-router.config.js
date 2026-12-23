/**
 * React Router v7 — Framework Mode config.
 * ssr:true enables server rendering for every route (the capability the audit
 * found missing in the CRA SPA, where SEO is capped at 91 by an empty shell).
 *
 * Vercel deployment: add the official preset and the build emits Vercel's
 * Build Output API automatically. Kept commented so the PoC builds/runs locally
 * without the @vercel/react-router dependency; see docs/ARCHITECTURE.md §Deploy.
 *
 *   import { vercelPreset } from '@vercel/react-router/vite';
 *   presets: [vercelPreset()],
 */
export default {
  ssr: true,
};

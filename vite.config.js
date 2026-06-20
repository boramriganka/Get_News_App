import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

// The codebase (from CRA) keeps JSX in .js files. Vite/rollup require JSX to be
// declared, so a small pre-plugin runs esbuild's JSX loader over src/**/*.js
// before import analysis, and the dependency optimiser is told the same.
const jsxInJs = {
  name: 'jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    if (!/src\/.*\.js$/.test(id)) return null;
    const esbuild = await import('esbuild');
    const result = await esbuild.transform(code, {
      loader: 'jsx',
      jsx: 'automatic',
      sourcefile: id,
      sourcemap: true,
    });
    return { code: result.code, map: result.map };
  },
};

export default defineConfig({
  plugins: [jsxInJs, reactRouter()],
  // styled-components must be a single shared instance across server/client so
  // SSR class names match (ARCHITECTURE §2.2).
  ssr: { noExternal: ['styled-components'] },
  optimizeDeps: {
    esbuildOptions: { loader: { '.js': 'jsx' } },
  },
});

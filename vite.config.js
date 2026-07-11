import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import path from 'node:path';
import url from 'node:url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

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

// In dev mode Vite serves api/*.js as raw JavaScript (Content-Type:
// text/javascript) before React Router's route handlers can fire. This
// plugin intercepts /api/* requests first, executes the corresponding
// serverless function via ssrLoadModule, and returns the JSON response.
const apiDevMiddleware = {
  name: 'api-dev-middleware',
  enforce: 'pre',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const rawUrl = req.url || '';
      if (!rawUrl.startsWith('/api/')) { next(); return; }

      // /api/rss?category=technology → 'rss'
      const pathname = rawUrl.split('?')[0];
      const fnName = pathname.replace(/^\/api\//, '').replace(/\/$/, '');
      if (!fnName || fnName.includes('/')) { next(); return; }

      const fnFile = path.join(__dirname, 'api', `${fnName}.js`);
      try {
        const mod = await server.ssrLoadModule(fnFile);
        const fn = mod.default;
        if (typeof fn !== 'function') { next(); return; }

        const searchParams = new URL(rawUrl, 'http://localhost').searchParams;
        const query = Object.fromEntries(searchParams.entries());

        let statusCode = 200;
        let body = '';
        const headers = { 'Content-Type': 'application/json' };

        const mockRes = {
          status(code) { statusCode = code; return mockRes; },
          setHeader(k, v) { headers[k] = v; return mockRes; },
          json(obj) {
            headers['Content-Type'] = 'application/json';
            body = JSON.stringify(obj);
            return mockRes;
          },
          send(payload) {
            body = typeof payload === 'string' ? payload : JSON.stringify(payload);
            return mockRes;
          },
        };

        await fn({ query, method: req.method }, mockRes);

        res.writeHead(statusCode, headers);
        res.end(body);
      } catch (err) {
        console.error(`[api-dev] /api/${fnName} error:`, err?.message ?? String(err));
        next(); // fall through to Vite's handler
      }
    });
  },
};

export default defineConfig({
  plugins: [jsxInJs, apiDevMiddleware, reactRouter()],
  // styled-components must be a single shared instance across server/client so
  // SSR class names match (ARCHITECTURE §2.2).
  ssr: { noExternal: ['styled-components'] },
  optimizeDeps: {
    esbuildOptions: { loader: { '.js': 'jsx' } },
  },
});

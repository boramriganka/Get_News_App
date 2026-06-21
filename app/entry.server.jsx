import { PassThrough } from 'node:stream';
import { ServerRouter } from 'react-router';
import { renderToPipeableStream } from 'react-dom/server';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

// Surface unhandled errors in Vercel function logs.
if (typeof process !== 'undefined') {
  process.on('uncaughtException', (err) => {
    console.error('[entry.server] uncaughtException:', err?.stack ?? String(err));
  });
  process.on('unhandledRejection', (reason) => {
    console.error('[entry.server] unhandledRejection:', reason?.stack ?? String(reason));
  });
}

console.log('[entry.server] module loaded');

// Abort server render after this many ms if Suspense hasn't resolved.
const ABORT_DELAY = 10_000;

// Switches from renderToString to renderToPipeableStream so that React Router
// v7's internal <Suspense> boundary is handled correctly. renderToString emits
// <!--$!--> error markers outside </html>, which prevents hydrateRoot from
// attaching React fiber references to DOM elements — making all onClick /
// onChange handlers permanently dead. renderToPipeableStream resolves Suspense
// properly so no such markers appear.
//
// We wait for onAllReady (all Suspense resolved) and buffer the stream into a
// string so we can inject the styled-components SSR style tags before <head>
// closes. This is intentionally non-streaming; the app has no loaders and all
// routes render synchronously, so there is nothing to gain from onShellReady
// here.
export default function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  routerContext,
) {
  console.log('[entry.server] handleRequest', request.url);

  const sheet = new ServerStyleSheet();

  return new Promise((resolve) => {
    const chunks = [];
    const collector = new PassThrough();
    collector.on('data', (chunk) => chunks.push(chunk));
    collector.on('end', () => {
      let markup = Buffer.concat(chunks).toString('utf-8');

      // Inject SSR styles so styled-components classes are defined on first
      // paint and hydrateRoot sees matching class names on server and client.
      try {
        const styleTags = sheet.getStyleTags();
        if (styleTags) markup = markup.replace('</head>', `${styleTags}</head>`);
      } catch (e) {
        console.warn('[entry.server] getStyleTags failed:', e?.message);
      } finally {
        sealSheet(sheet);
      }

      responseHeaders.set('Content-Type', 'text/html');
      resolve(
        new Response('<!DOCTYPE html>' + markup, {
          status: responseStatusCode,
          headers: responseHeaders,
        }),
      );
    });
    collector.on('error', (err) => {
      sealSheet(sheet);
      resolve(renderError(err));
    });

    const { pipe, abort } = renderToPipeableStream(
      <StyleSheetManager sheet={sheet.instance}>
        <ServerRouter context={routerContext} url={request.url} />
      </StyleSheetManager>,
      {
        onAllReady() {
          // All Suspense boundaries resolved — pipe the complete document.
          pipe(collector);
        },
        onShellError(error) {
          sealSheet(sheet);
          console.error('[entry.server] shell error:', error?.stack ?? String(error));
          resolve(renderError(error));
        },
        onError(error) {
          responseStatusCode = 500;
          console.error('[entry.server] render error:', error?.stack ?? String(error));
        },
      },
    );

    // Safety valve: abort if Suspense takes too long (e.g. a lazy route that
    // never resolves). onShellError fires after abort.
    setTimeout(() => {
      abort();
      sealSheet(sheet);
    }, ABORT_DELAY);
  });
}

function sealSheet(sheet) {
  try {
    sheet.seal();
  } catch (e) {
    console.warn('[entry.server] sheet.seal() threw (non-fatal):', e?.message ?? String(e));
  }
}

function renderError(err) {
  const detail = err && (err.stack || err.message) ? err.stack || err.message : String(err);
  console.error('[entry.server] SSR render failed:', detail);
  const safe = String(detail).replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'));
  return new Response(
    '<!DOCTYPE html><meta charset="utf-8"><title>Server error</title>' +
      '<pre style="white-space:pre-wrap;padding:2rem;font:14px ui-monospace,monospace">' +
      'SSR render failed:\n\n' +
      safe +
      '</pre>',
    { status: 500, headers: { 'Content-Type': 'text/html' } },
  );
}

import { ServerRouter } from 'react-router';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

// Ensure any unhandled module-level or async crash surfaces in Vercel's function
// logs rather than silently causing FUNCTION_INVOCATION_FAILED with no context.
if (typeof process !== 'undefined') {
  process.on('uncaughtException', (err) => {
    console.error('[entry.server] uncaughtException:', err?.stack ?? String(err));
  });
  process.on('unhandledRejection', (reason) => {
    console.error('[entry.server] unhandledRejection:', reason?.stack ?? String(reason));
  });
}

console.log('[entry.server] module loaded');

// styled-components SSR. The app is rendered with a StyleSheetManager bound to
// the server sheet so styles are part of React's render pass. Collected styles
// are injected before </head>.
//
// If styled-components SSR collection throws we retry once without it (degraded
// styles, but a working page) rather than crashing the serverless function. Any
// hard failure is logged with a full stack (visible in runtime logs) and surfaced
// in the response body instead of an opaque FUNCTION_INVOCATION_FAILED.
export default function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  routerContext
) {
  console.log('[entry.server] handleRequest', request.url);

  const app = <ServerRouter context={routerContext} url={request.url} />;

  let markup;
  let styleTags = '';
  const sheet = new ServerStyleSheet();
  try {
    markup = renderToString(
      <StyleSheetManager sheet={sheet.instance}>{app}</StyleSheetManager>
    );
    styleTags = sheet.getStyleTags();
  } catch (styleErr) {
    // styled-components collection failed — render once more without it so the
    // page still ships (client hydration restores full styling).
    console.error(
      '[entry.server] styled-components SSR failed; rendering without it:',
      styleErr?.stack ?? String(styleErr)
    );
    try {
      markup = renderToString(app);
    } catch (fatalErr) {
      sealSheet(sheet);
      return renderError(fatalErr);
    }
  }

  sealSheet(sheet);

  if (styleTags) markup = markup.replace('</head>', `${styleTags}</head>`);

  responseHeaders.set('Content-Type', 'text/html');
  return new Response('<!DOCTYPE html>' + markup, {
    status: responseStatusCode,
    headers: responseHeaders,
  });
}

// Seal the styled-components sheet in a try-catch so a failure here never
// escapes as an unhandled exception (a throw inside finally would override any
// earlier return or caught error).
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
    { status: 500, headers: { 'Content-Type': 'text/html' } }
  );
}

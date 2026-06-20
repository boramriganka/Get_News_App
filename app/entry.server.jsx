import { ServerRouter } from 'react-router';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

// styled-components SSR. The app is rendered with a StyleSheetManager bound to
// the server sheet so styles are part of React's render pass (ARCHITECTURE
// §2.6). Collected styles are injected before </head>.
//
// The render is wrapped so that if styled-components SSR collection throws, we
// retry once without it (degraded styles, but a working page) rather than
// crashing the serverless function. Any hard failure is logged with a full
// stack (visible in the platform's runtime logs) and surfaced in the response
// body instead of an opaque FUNCTION_INVOCATION_FAILED.
export default function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  routerContext
) {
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
      styleErr && styleErr.stack ? styleErr.stack : String(styleErr)
    );
    try {
      markup = renderToString(app);
    } catch (fatalErr) {
      return renderError(fatalErr);
    }
  } finally {
    sheet.seal();
  }

  if (styleTags) markup = markup.replace('</head>', `${styleTags}</head>`);

  responseHeaders.set('Content-Type', 'text/html');
  return new Response('<!DOCTYPE html>' + markup, {
    status: responseStatusCode,
    headers: responseHeaders,
  });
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

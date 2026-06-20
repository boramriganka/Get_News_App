import { ServerRouter } from 'react-router';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

// styled-components SSR. The app is rendered with a StyleSheetManager bound to
// the server sheet so styles are part of React's render pass (ARCHITECTURE
// §2.6). Collected styles are injected before </head>. Whole-document hydration
// + client effect firing is verified with a real headless browser in
// scripts/verify-ssr.cjs before this build is promoted.
export default function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  routerContext
) {
  const sheet = new ServerStyleSheet();
  let markup = renderToString(
    <StyleSheetManager sheet={sheet.instance}>
      <ServerRouter context={routerContext} url={request.url} />
    </StyleSheetManager>
  );
  const styleTags = sheet.getStyleTags();
  sheet.seal();

  markup = markup.replace('</head>', `${styleTags}</head>`);

  responseHeaders.set('Content-Type', 'text/html');
  return new Response('<!DOCTYPE html>' + markup, {
    status: responseStatusCode,
    headers: responseHeaders,
  });
}

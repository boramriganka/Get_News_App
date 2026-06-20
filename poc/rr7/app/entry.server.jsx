import { ServerRouter } from "react-router";
import { renderToString } from "react-dom/server";
import { ServerStyleSheet } from "styled-components";

/**
 * styled-components SSR.
 *
 * Deliberately uses renderToString (not renderToPipeableStream): styled-components
 * collects the full stylesheet from a completed render, so the <style> tags can be
 * injected into <head> in one pass. Trade-off: no streaming/Suspense flush. For an
 * editorial site whose pages are data-complete at render time this is acceptable;
 * documented in docs/ARCHITECTURE.md. Class names are generated deterministically
 * from module-level styled() definitions, so server and client markup match —
 * no hydration/style warnings.
 */
export default function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  routerContext
) {
  const sheet = new ServerStyleSheet();
  let markup;
  try {
    markup = renderToString(
      sheet.collectStyles(
        <ServerRouter context={routerContext} url={request.url} />
      )
    );
    const styleTags = sheet.getStyleTags();
    markup = markup.replace("</head>", `${styleTags}</head>`);
  } finally {
    sheet.seal();
  }

  responseHeaders.set("Content-Type", "text/html; charset=utf-8");
  return new Response(`<!DOCTYPE html>${markup}`, {
    status: responseStatusCode,
    headers: responseHeaders,
  });
}

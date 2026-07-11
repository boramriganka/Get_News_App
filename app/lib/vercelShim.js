// Adapts the existing Express-style serverless functions in /api to React
// Router v7 resource-route loaders. Bringing them into the framework build means
// the whole app (SSR pages + the news/article/summary proxies) deploys as one
// self-contained Build Output, rather than relying on Vercel also auto-detecting
// the /api directory alongside the Build Output API.
export async function runVercelFn(fn, request) {
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  let statusCode = 200;
  let body = '';
  const headers = new Headers();

  const res = {
    status(code) { statusCode = code; return res; },
    setHeader(k, v) { headers.set(k, v); return res; },
    json(obj) {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(obj);
      return res;
    },
    send(payload) {
      body = typeof payload === 'string' ? payload : JSON.stringify(payload);
      return res;
    },
  };

  const req = { query, method: request.method };
  await fn(req, res);

  return new Response(body, { status: statusCode, headers });
}

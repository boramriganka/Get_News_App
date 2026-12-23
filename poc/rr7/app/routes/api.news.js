import { getNewsBatch } from "../data/news.js";

// Resource route (no UI): the client-refresh target for /news.
// In production this would proxy the existing /api/news serverless function.
export async function loader() {
  return Response.json(getNewsBatch({ offset: 0, limit: 3 }), {
    headers: { "Cache-Control": "no-store" },
  });
}

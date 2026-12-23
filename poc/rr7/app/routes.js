import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.jsx"),
  route("explained/:slug", "routes/explained.$slug.jsx"),
  route("topic/:categoryId", "routes/topic.$categoryId.jsx"),
  route("news", "routes/news._index.jsx"),
  // Resource routes (no UI): client-refresh endpoint + cookie writers
  route("api/news", "routes/api.news.js"),
  route("prefs/theme", "routes/prefs.theme.js"),
];

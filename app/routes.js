import { index, route } from '@react-router/dev/routes';

// Explicit resource routes for the first-party news/article/summary proxies
// (so they ship inside the framework Build Output), then the application shell.
// A single component renders the existing app (which uses its own <Routes>
// switch). The splat handles every non-index page URL; an explicit index route
// is required because the splat does not match "/". This preserves every URL,
// redirect, article-id contract and localStorage behaviour, while giving the
// whole app SSR + clean hydration (ARCHITECTURE §5.4).
export default [
  route('api/news', 'routes/api.news.js'),
  route('api/article', 'routes/api.article.js'),
  route('api/summarize', 'routes/api.summarize.js'),
  index('routes/catchall.jsx'),
  route('*', 'routes/catchall.jsx', { id: 'splat' }),
];

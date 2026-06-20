import React from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

// Document shell. The theme is read from the `theme` cookie in the root loader
// so the server renders the correct colour scheme with no flash (PRD §1.6,
// ARCHITECTURE §2.4). Fonts are loaded from Google Fonts (Phase 11 will
// self-host).
export function links() {
  return [
    { rel: 'shortcut icon', href: '/favicon.ico' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
    { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    { rel: 'manifest', href: '/site.webmanifest' },
    { rel: 'alternate', type: 'application/rss+xml', title: 'Journal Blog', href: '/rss.xml' },
    { rel: 'alternate', type: 'application/atom+xml', title: 'Journal Blog', href: '/atom.xml' },
    // Preload the two above-fold fonts (PRD §1.8). The woff2 files are
    // downloaded by scripts/download-fonts.mjs at build time. The @font-face
    // blocks in globalstyles.js take priority; the Google Fonts stylesheet
    // below acts as a CDN fallback if the local files aren't present.
    { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/fraunces-variable.woff2', crossOrigin: 'anonymous' },
    { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/newsreader-400.woff2', crossOrigin: 'anonymous' },
    // Google Fonts CDN fallback — browser ignores this if local @font-face resolves first.
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&family=JetBrains+Mono:wght@400;500&display=swap',
    },
  ];
}

export function meta() {
  return [
    { title: 'Journal — Technology, explained' },
    { name: 'description', content: 'Original explainers and a focused Newsroom for the ideas changing software.' },
  ];
}

export function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#16140f" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

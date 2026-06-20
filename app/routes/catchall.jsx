import React from 'react';
import AppShell from '../../src/AppShell';

// Renders the full application inside the React Router v7 framework router.
// AppShell contains everything except the router itself, so no <BrowserRouter>
// is used here — the framework provides routing context.
export default function CatchAll() {
  return <AppShell />;
}

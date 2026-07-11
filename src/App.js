import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppShell from './AppShell';

// CRA entry. The React Router v7 framework build renders <AppShell /> directly
// inside its own router (see app/routes/catchall.jsx); here we provide the
// client-side BrowserRouter.
const App = () => (
  <BrowserRouter>
    <AppShell />
  </BrowserRouter>
);

export default App;

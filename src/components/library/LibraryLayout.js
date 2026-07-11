import React from 'react';
import styled from 'styled-components';
import { Link, useLocation } from 'react-router-dom';
import { useRobotsMeta } from '../../hooks/useRobotsMeta';

const Page = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 1.5rem 6rem;
`;

const PageTitle = styled.h1`
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
  font-weight: 500;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.ink};
  margin: 0 0 2rem;
`;

const Nav = styled.nav`
  display: flex;
  gap: 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 3rem;
  flex-wrap: wrap;
`;

const NavItem = styled(Link).withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.75rem 1.25rem;
  color: ${({ theme, $active }) => $active ? theme.ink : theme.textSecondary};
  border-bottom: 2px solid ${({ theme, $active }) => $active ? theme.ink : 'transparent'};
  margin-bottom: -1px;
  transition: color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);

  &:hover { color: ${({ theme }) => theme.ink}; }
`;

const TABS = [
  { to: '/library/saved', label: 'Saved' },
  { to: '/library/read-later', label: 'Read Later' },
  { to: '/library/history', label: 'History' },
  { to: '/library/notes', label: 'Notes' },
];

const LibraryLayout = ({ children }) => {
  const { pathname } = useLocation();
  useRobotsMeta('noindex, nofollow');
  return (
    <Page>
      <PageTitle>Library</PageTitle>
      <Nav aria-label="Library sections">
        {TABS.map(({ to, label }) => (
          <NavItem
            key={to}
            to={to}
            $active={pathname === to}
            aria-current={pathname === to ? 'page' : undefined}
          >
            {label}
          </NavItem>
        ))}
      </Nav>
      {children}
    </Page>
  );
};

export default LibraryLayout;

import React from 'react';
import styled from 'styled-components';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Badge from '@mui/material/Badge';
import { FEATURES } from '../config/features';

const SectionBar = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.body};
  padding: 0 1.5rem;
  overflow-x: auto;
`;

const SectionInner = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 2rem;
  min-height: 52px;
`;

const SectionTag = styled.span`
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.body};
  background: ${({ theme }) => theme.accent};
  padding: 0.25rem 0.6rem;
  border-radius: 2px;
  white-space: nowrap;
`;

const SectionLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.10em;
  white-space: nowrap;
  color: ${({ theme, $active }) => ($active ? theme.ink : theme.textSecondary)};
  padding: 1rem 0;
  border-bottom: 2px solid ${({ theme, $active }) => ($active ? theme.ink : 'transparent')};
  transition: color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.ink};
  }
`;

// Sub-navigation shared by every page in the news section. The news reader is
// a self-contained feature of the blog, so its categories, queue, and saved
// links live here rather than in the site header.
const NewsLayout = () => {
  const location = useLocation();
  const queueCount = useSelector((state) => state.ReadQueue.items.length);

  const links = [
    { to: '/news', label: 'Top Stories' },
    { to: '/news/category/technology', label: 'Technology' },
    { to: '/news/category/business', label: 'Business' },
    { to: '/news/category/entertainment', label: 'Entertainment' },
    { to: '/news/saved', label: 'Saved' },
    (FEATURES.articleNotes || FEATURES.highlights) && { to: '/news/notes', label: 'Notes' },
    { to: '/news/history', label: 'History' },
    { to: '/news/settings', label: 'Settings' },
    FEATURES.importArchive && { to: '/news/import', label: 'Import' },
  ].filter(Boolean);

  return (
    <>
      <SectionBar>
        <SectionInner>
          <SectionTag>News</SectionTag>
          {links.map(({ to, label }) => (
            <SectionLink
              key={to}
              to={to}
              $active={location.pathname === to}
              aria-current={location.pathname === to ? 'page' : undefined}
            >
              {label}
            </SectionLink>
          ))}
          <SectionLink
            to="/news/queue"
            $active={location.pathname === '/news/queue'}
            aria-current={location.pathname === '/news/queue' ? 'page' : undefined}
          >
            Queue
            {queueCount > 0 && (
              <Badge
                badgeContent={queueCount}
                color="error"
                sx={{ ml: 1, '& .MuiBadge-badge': { fontSize: '0.6rem', height: '16px', minWidth: '16px' } }}
              />
            )}
          </SectionLink>
        </SectionInner>
      </SectionBar>
      <Outlet />
    </>
  );
};

export default NewsLayout;

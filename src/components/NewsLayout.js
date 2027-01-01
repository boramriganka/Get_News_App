import React from 'react';
import styled from 'styled-components';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FEATURES } from '../config/features';
import { selectUserPrefs } from '../store/userPrefsSlice';

const SectionBar = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.body};
  padding: 0 var(--gut);
  overflow-x: auto;
`;

// In the hand the paper takes the whole screen; its index has these links.
const PaperBar = styled(SectionBar)`
  @media (max-width: 900px) { display: none; }
`;

const SectionInner = styled.div`
  max-width: 1632px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 24px;
  min-height: 52px;
`;

const SectionLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  font: 480 15px/1 var(--font-sans);
  white-space: nowrap;
  color: ${({ theme, $active }) => ($active ? theme.text : theme.textSecondary)};
  padding: 18px 0;
  border-bottom: 1px solid ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  transition: color var(--hover-off);

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const Tools = styled.div`
  display: flex;
  gap: 20px;
  margin-left: auto;
  padding-left: 24px;

  a { font-size: 14px; }
`;

// Sub-navigation shared by every page in the news section: what there is to
// read comes first, the reader's own tools sit apart from it.
const NewsLayout = () => {
  const location = useLocation();
  const queueCount = useSelector((state) => state.ReadQueue.items.length);

  // The paper has its own pages for the sections.
  const paper = useSelector(selectUserPrefs).feedView !== 'list';
  const sections = paper && location.pathname === '/news' ? [{ to: '/news', label: 'Today’s paper' }] : [
    { to: '/news', label: paper ? 'Today’s paper' : 'Top stories' },
    { to: '/news/category/technology', label: 'Technology' },
    { to: '/news/category/business', label: 'Business' },
    { to: '/news/category/entertainment', label: 'Entertainment' },
  ];

  const tools = [
    { to: '/news/queue', label: queueCount > 0 ? `Queue, ${queueCount}` : 'Queue' },
    { to: '/news/saved', label: 'Saved' },
    (FEATURES.articleNotes || FEATURES.highlights) && { to: '/news/notes', label: 'Notes' },
    { to: '/news/history', label: 'History' },
    FEATURES.importArchive && { to: '/news/import', label: 'Import' },
    { to: '/news/settings', label: 'Settings' },
  ].filter(Boolean);

  // An article is titled by its headline, everything else by its section.
  const current = [...sections, ...tools].find(({ to }) => to === location.pathname);
  useDocumentTitle(location.state?.article?.title || (current && current.to !== '/news' ? `${current.label}, News` : 'News'));

  const Bar = paper && location.pathname === '/news' ? PaperBar : SectionBar;

  const render = ({ to, label }) => {
    const active = location.pathname === to;
    return (
      <SectionLink key={to} to={to} $active={active} aria-current={active ? 'page' : undefined}>
        {label}
      </SectionLink>
    );
  };

  return (
    <>
      <Bar as="nav" aria-label="News">
        <SectionInner>
          {sections.map(render)}
          <Tools role="group" aria-label="Your reading">{tools.map(render)}</Tools>
        </SectionInner>
      </Bar>
      <Outlet />
    </>
  );
};

export default NewsLayout;

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Link, useLocation } from 'react-router-dom';
import Toggle from './Toggler';
import { HeaderButton } from './ui/HeaderButton';
import { useSelector } from 'react-redux';
import GlobalSearchResults from './GlobalSearchResults';

const NavContainer = styled.header`
  position: sticky;
  top: 0;
  z-index: 1000;
  background: ${({ theme }) => theme.body};
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const NavInner = styled.div`
  max-width: 1760px;
  min-height: 56px;
  margin: 0 auto;
  padding-inline: var(--gut);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
`;

const Logo = styled(Link)`
  font: 420 22px/1 var(--font-serif);
  letter-spacing: -0.02em;
  white-space: nowrap;
  color: ${({ theme }) => theme.text};

  span { color: ${({ theme }) => theme.accent}; }
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-right: auto;
  margin-left: clamp(12px, 3vw, 48px);

  @media (max-width: 900px) { display: none; }
`;

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-right: -11px;
`;

const Wide = styled.span`
  display: contents;
  @media (max-width: 900px) { display: none; }
`;

const MenuButton = styled(HeaderButton)`
  display: none;
  @media (max-width: 900px) { display: inline-flex; }
`;

// How far down the page you are, drawn along the header rule.
const Progress = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: ${({ theme }) => theme.accent};
  transform: scaleX(0);
  transform-origin: 0 0;
  pointer-events: none;
`;

const Overlay = styled.div.withConfig({
  shouldForwardProp: (prop) => !['$visible'].includes(prop),
})`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${({ theme }) => theme.body};
  z-index: 2000;
  display: flex;
  flex-direction: column;
  padding: 6px var(--gut) 2rem;
  overflow-y: auto;
  transform: ${({ $visible }) => $visible ? 'translateY(0)' : 'translateY(-100%)'};
  visibility: ${({ $visible }) => $visible ? 'visible' : 'hidden'};
  transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1),
              visibility 0s ${({ $visible }) => ($visible ? '0s' : '0.4s')};
`;

const OverlayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 56px;
  margin-right: -11px;
`;

const MenuList = styled.nav`
  width: 100%;
  margin: 1.5rem 0 0;
  display: flex;
  flex-direction: column;
`;

const MenuItem = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active', '$secondary'].includes(prop),
})`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  font-family: var(--font-serif);
  font-size: ${({ $secondary }) => ($secondary ? '1.5rem' : 'clamp(2.2rem, 9vw, 3.2rem)')};
  font-weight: 420;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: ${({ theme, $active }) => ($active ? theme.accent : theme.text)};
  padding: ${({ $secondary }) => ($secondary ? '0.85rem 0' : '1.1rem 0')};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }

  small {
    font-family: var(--font-sans);
    font-size: 0.8125rem;
    font-weight: 500;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const SearchOverlay = styled(Overlay)``;

const SearchHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  min-height: 56px;
  margin: 0 -11px 3rem 0;
`;

const SearchContent = styled.div`
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
`;

const SearchInputLarge = styled.input`
  width: 100%;
  background: none;
  border: none;
  border-bottom: 1px solid ${({ theme }) => theme.text};
  font-size: clamp(2rem, 5vw, 4rem);
  font-family: var(--font-serif);
  color: ${({ theme }) => theme.text};
  padding: 1rem 0;
  outline: none;
  font-weight: 420;
  letter-spacing: -0.03em;

  &:focus-visible {
    outline: none;
    border-bottom-color: ${({ theme }) => theme.accent};
  }

  &::placeholder {
    color: inherit;
    opacity: 0.35;
  }
`;

const NAV_ITEMS = [
  { to: '/', label: 'Explainers', isActive: (p) => p === '/' || p.startsWith('/explained') || p.startsWith('/topic') },
  { to: '/news', label: 'News', isActive: (p) => p.startsWith('/news') && p !== '/news/saved' },
  { to: '/blog', label: 'Blog', isActive: (p) => p.startsWith('/blog') },
  { to: '/about', label: 'About', isActive: (p) => p === '/about' },
];

const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

const Header = ({ theme, toggleTheme }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const queueCount = useSelector(state => state.ReadQueue.items.length);
  const menuCloseRef = useRef(null);
  const menuButtonRef = useRef(null);
  const progressRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${total > 0 ? Math.min(1, window.scrollY / total) : 0})`;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  // "/" opens search from anywhere, unless you are already typing.
  useEffect(() => {
    const onSlash = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      e.preventDefault();
      setShowMenu(false);
      setShowSearch(true);
    };
    window.addEventListener('keydown', onSlash);
    return () => window.removeEventListener('keydown', onSlash);
  }, []);

  // Close any overlay when the route changes (a menu link was followed).
  useEffect(() => {
    setShowMenu(false);
    setShowSearch(false);
  }, [location.pathname]);

  // Escape closes, and the page behind an open overlay must not scroll.
  useEffect(() => {
    const anyOpen = showMenu || showSearch;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    if (!anyOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowMenu(false);
        setShowSearch(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [showMenu, showSearch]);

  useEffect(() => {
    if (showMenu) menuCloseRef.current?.focus();
  }, [showMenu]);

  // Focus the field when search opens, and reset the query when it is dismissed
  // so the next open starts clean. Enter handling now lives in GlobalSearchResults, which knows
  // whether a result is highlighted.
  useEffect(() => {
    if (showSearch) searchRef.current?.focus();
    else setQuery('');
  }, [showSearch]);

  const closeSearch = () => setShowSearch(false);

  const isSavedPage = location.pathname === '/news/saved';

  const queueNote = queueCount > 0 ? `, ${queueCount} queued` : '';

  return (
    <>
      <NavContainer>
        <NavInner>
          <Logo to="/" aria-label="Journal, home">Journal<span>.</span></Logo>

          <NavLinks aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(location.pathname);
              return (
                <HeaderButton key={item.to} as={Link} to={item.to} $active={active} aria-current={active ? 'page' : undefined}>
                  {item.label}{item.to === '/news' ? queueNote : ''}
                </HeaderButton>
              );
            })}
          </NavLinks>

          <ActionGroup>
            <HeaderButton onClick={() => setShowSearch(true)}>
              Search <kbd aria-hidden="true">/</kbd>
            </HeaderButton>
            <Wide>
              <HeaderButton as={Link} to="/news/saved" $active={isSavedPage}>Saved</HeaderButton>
            </Wide>
            <Toggle theme={theme} toggleTheme={toggleTheme} />
            <MenuButton
              ref={menuButtonRef}
              onClick={() => setShowMenu(true)}
              aria-expanded={showMenu}
              aria-controls="site-menu"
            >
              Menu
            </MenuButton>
          </ActionGroup>
        </NavInner>
        <Progress ref={progressRef} aria-hidden="true" />
      </NavContainer>

      <Overlay id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" $visible={showMenu}>
        <OverlayHeader>
          <Logo to="/" aria-label="Journal, home">Journal<span>.</span></Logo>
          <HeaderButton ref={menuCloseRef} onClick={() => setShowMenu(false)}>Close</HeaderButton>
        </OverlayHeader>

        <MenuList aria-label="Site">
          {[...NAV_ITEMS, { to: '/news/saved', label: 'Saved', isActive: () => isSavedPage }].map((item) => (
            <MenuItem key={item.to} to={item.to} $active={item.isActive(location.pathname)}>
              {item.label}
              {item.to === '/news' && queueCount > 0 && <small>{queueCount} queued</small>}
            </MenuItem>
          ))}
        </MenuList>
      </Overlay>

      <SearchOverlay role="dialog" aria-modal="true" aria-label="Search" $visible={showSearch}>
        <SearchHeader>
          <HeaderButton onClick={() => setShowSearch(false)}>Close</HeaderButton>
        </SearchHeader>
        <SearchContent>
          {showSearch && (
            <>
              <SearchInputLarge
                placeholder="Search Journal"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                ref={searchRef}
                aria-label="Search Journal"
              />
              <GlobalSearchResults query={query} onClose={closeSearch} />
            </>
          )}
        </SearchContent>
      </SearchOverlay>
    </>
  );
};

export default Header;

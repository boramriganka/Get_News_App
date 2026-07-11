import { Badge } from './ui/primitives';
import { SearchIcon, BookmarkBorderIcon, BookmarkIcon, CloseIcon, MenuIcon } from './ui/icons';
import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Link, useLocation } from 'react-router-dom';
import Toggle from './Toggler';
import { useSelector } from 'react-redux';
import GlobalSearchResults from './GlobalSearchResults';

const NavContainer = styled.nav.withConfig({
  shouldForwardProp: (prop) => !['$scrolled', '$hidden'].includes(prop),
})`
  position: sticky;
  top: 0;
  z-index: 400;
  background-color: ${({ theme }) => theme.headerBg};
  border-bottom: 1px solid ${({ theme, $scrolled }) => $scrolled ? theme.border : 'transparent'};
  padding: 0 1.5rem;
  height: 64px;
  display: flex;
  align-items: center;
  transition: border-color var(--dur-fast) var(--ease-out),
              transform var(--dur-base) var(--ease-out);
  transform: translateY(${({ $hidden }) => $hidden ? '-100%' : '0'});
`;

const NavInner = styled.div`
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
`;

const Logo = styled(Link)`
  font-family: var(--font-serif);
  font-size: 1.6rem;
  font-weight: 500;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
  z-index: 10;

  span {
    color: ${({ theme }) => theme.accent};
    font-style: italic;
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);

  @media (max-width: 1100px) {
    position: static;
    transform: none;
    margin-left: 2rem;
    flex: 1;
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

const NavLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme, $active }) => $active ? theme.ink : theme.textSecondary};
  padding: 1.5rem 0;
  border-bottom: 2px solid ${({ theme, $active }) => $active ? theme.ink : 'transparent'};
  transition: color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.ink};
  }
`;

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10;
`;

const HeaderIconButton = styled.button.withConfig({
  shouldForwardProp: (prop) => !['$active'].includes(prop),
})`
  background: none;
  border: none;
  color: ${({ theme, $active }) => $active ? theme.accent : theme.text};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  transition: all 0.2s;
  flex-shrink: 0;

  &:hover {
    background: ${({ theme }) => theme.border}44;
  }
`;

// Hamburger trigger — the mobile nav entry point, hidden on desktop where
// the inline links are visible.
const MenuButton = styled(HeaderIconButton)`
  display: none;

  @media (max-width: 900px) {
    display: flex;
  }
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
  padding: 2rem 1.5rem;
  transform: ${({ $visible }) => $visible ? 'translateY(0)' : 'translateY(-100%)'};
  visibility: ${({ $visible }) => $visible ? 'visible' : 'hidden'};
  transition: transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1),
              visibility 0.4s;
`;

const OverlayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 38px;
`;

const MenuList = styled.nav`
  max-width: 800px;
  width: 100%;
  margin: 3rem auto 0;
  display: flex;
  flex-direction: column;
`;

const MenuLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin: 2.5rem 0 0.5rem;

  &:first-child {
    margin-top: 0;
  }
`;

const MenuItem = styled(Link).withConfig({
  shouldForwardProp: (prop) => !['$active', '$secondary'].includes(prop),
})`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  font-family: var(--font-serif);
  font-size: ${({ $secondary }) => ($secondary ? '1.5rem' : 'clamp(2.2rem, 9vw, 3.2rem)')};
  font-weight: 460;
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
    font-family: var(--font-mono);
    font-size: 0.66rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const SearchOverlay = styled(Overlay)``;

const SearchHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4rem;
`;

const SearchContent = styled.div`
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
`;

const SearchInputLarge = styled.input`
  width: 100%;
  background: none;
  border: none;
  border-bottom: 4px solid ${({ theme }) => theme.text};
  font-size: clamp(2rem, 5vw, 4rem);
  font-family: var(--font-serif);
  color: ${({ theme }) => theme.text};
  padding: 1rem 0;
  outline: none;
  font-weight: 500;

  &::placeholder {
    opacity: 0.2;
  }
`;

// Primary nav = the product (Radar + News). The personal blog and about
// page are secondary, reachable from the menu and the footer.
const PRIMARY_ITEMS = [
  { to: '/', label: 'Explainers', hint: 'Technology, explained', isActive: (p) => p === '/' || p.startsWith('/explained') || p.startsWith('/topic') },
  { to: '/news', label: 'News', hint: 'Reader', isActive: (p) => p.startsWith('/news') },
];

const SECONDARY_ITEMS = [
  { to: '/library/saved', label: 'Library', isActive: (p) => p.startsWith('/library') },
  { to: '/blog', label: 'Blog', isActive: (p) => p.startsWith('/blog') },
  { to: '/about', label: 'About', isActive: (p) => p === '/about' },
];

const EDITABLE = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

const HIDE_AFTER_PX = 200;
const HIDE_DELTA_PX = 80;

const Header = ({ theme, toggleTheme }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const queueCount = useSelector(state => state.ReadQueue.items.length);
  const menuCloseRef = useRef(null);
  const menuButtonRef = useRef(null);
  const searchButtonRef = useRef(null);
  const searchOverlayRef = useRef(null);
  const navRef = useRef(null);
  const hasFocusRef = useRef(false);
  const scrollStateRef = useRef({ lastY: 0, deltaAccum: 0 });

  // Border-bottom and hide/show with hysteresis (PRD §2.2). rAF-throttled so at
  // most one update per frame during fast scrolling.
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const { lastY, deltaAccum } = scrollStateRef.current;
      const delta = y - lastY;
      scrollStateRef.current.lastY = y;

      setScrolled(y > 8);

      if (showMenu || showSearch || hasFocusRef.current) return;
      if (y < HIDE_AFTER_PX) {
        scrollStateRef.current.deltaAccum = 0;
        setHidden(false);
        return;
      }
      if (delta > 0) {
        scrollStateRef.current.deltaAccum = deltaAccum + delta;
        if (scrollStateRef.current.deltaAccum >= HIDE_DELTA_PX) setHidden(true);
      } else {
        scrollStateRef.current.deltaAccum = 0;
        setHidden(false);
      }
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [showMenu, showSearch]);

  // `/` opens search (PRD §2.7) — ignore inside editable elements and with modifiers
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.isComposing) return;
      const tag = document.activeElement?.tagName ?? '';
      if (EDITABLE.has(tag) || document.activeElement?.isContentEditable) return;
      e.preventDefault();
      setShowSearch(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
        if (showSearch) {
          setShowSearch(false);
          searchButtonRef.current?.focus();
        } else {
          setShowMenu(false);
          menuButtonRef.current?.focus();
        }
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

  // Focus trap for search overlay (PRD §2.7, §12.4)
  useEffect(() => {
    if (!showSearch) return;
    const overlay = searchOverlayRef.current;
    if (!overlay) return;
    const onKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        overlay.querySelectorAll('a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.closest('[hidden]'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    overlay.addEventListener('keydown', onKeyDown);
    return () => overlay.removeEventListener('keydown', onKeyDown);
  }, [showSearch]);

  // Reset the query each time the search overlay is dismissed so the next open
  // starts clean. Enter handling now lives in GlobalSearchResults, which knows
  // whether a result is highlighted.
  useEffect(() => {
    if (!showSearch) setQuery('');
  }, [showSearch]);

  // Ensure header never hides while it contains focus.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const onFocusIn = () => { hasFocusRef.current = true; setHidden(false); };
    const onFocusOut = () => { hasFocusRef.current = false; };
    nav.addEventListener('focusin', onFocusIn);
    nav.addEventListener('focusout', onFocusOut);
    return () => {
      nav.removeEventListener('focusin', onFocusIn);
      nav.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Show header when menu or search opens.
  useEffect(() => {
    if (showMenu || showSearch) {
      setHidden(false);
      scrollStateRef.current.deltaAccum = 0;
    }
  }, [showMenu, showSearch]);

  const closeSearch = () => setShowSearch(false);

  const isSavedPage = location.pathname.startsWith('/library');

  return (
    <>
      <NavContainer ref={navRef} $scrolled={scrolled} $hidden={hidden}>
        <NavInner>
          <Logo to="/" aria-label="Journal — home">
            JOURNAL<span>.</span>
          </Logo>

          <NavLinks aria-label="Primary">
            {PRIMARY_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                $active={item.isActive(location.pathname)}
                aria-current={item.isActive(location.pathname) ? 'page' : undefined}
              >
                {item.label}
                {item.to === '/news' && queueCount > 0 && (
                  <Badge
                    badgeContent={queueCount}
                    color="error"
                    sx={{ ml: 1, '& .MuiBadge-badge': { fontSize: '0.6rem', height: '16px', minWidth: '16px' } }}
                  />
                )}
              </NavLink>
            ))}
          </NavLinks>

          <ActionGroup>
            <HeaderIconButton ref={searchButtonRef} onClick={() => setShowSearch(true)} aria-label="Open search">
              <SearchIcon sx={{ fontSize: 22 }} />
            </HeaderIconButton>
            <HeaderIconButton as={Link} to="/library/saved" $active={isSavedPage} aria-label="Library">
              {isSavedPage ? <BookmarkIcon sx={{ fontSize: 24 }} /> : <BookmarkBorderIcon sx={{ fontSize: 24 }} />}
            </HeaderIconButton>
            <Toggle theme={theme} toggleTheme={toggleTheme} />
            <MenuButton
              ref={menuButtonRef}
              onClick={() => setShowMenu(true)}
              aria-label="Open menu"
              aria-expanded={showMenu}
              aria-controls="site-menu"
            >
              <MenuIcon sx={{ fontSize: 24 }} />
            </MenuButton>
          </ActionGroup>
        </NavInner>
      </NavContainer>

      <Overlay id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" $visible={showMenu}>
        <OverlayHeader>
          <Logo to="/" aria-label="Journal — home">
            JOURNAL<span>.</span>
          </Logo>
          <HeaderIconButton ref={menuCloseRef} onClick={() => setShowMenu(false)} aria-label="Close menu">
            <CloseIcon sx={{ fontSize: 28 }} />
          </HeaderIconButton>
        </OverlayHeader>

        <MenuList aria-label="Site">
          <MenuLabel>Journal</MenuLabel>
          {PRIMARY_ITEMS.map((item) => (
            <MenuItem key={item.to} to={item.to} $active={item.isActive(location.pathname)}>
              {item.label}
              <small>
                {item.hint}
                {item.to === '/news' && queueCount > 0 ? ` · ${queueCount} queued` : ''}
              </small>
            </MenuItem>
          ))}

          <MenuLabel>Personal</MenuLabel>
          {SECONDARY_ITEMS.map((item) => (
            <MenuItem key={item.to} to={item.to} $active={item.isActive(location.pathname)} $secondary>
              {item.label}
            </MenuItem>
          ))}
        </MenuList>
      </Overlay>

      <SearchOverlay ref={searchOverlayRef} role="dialog" aria-modal="true" aria-label="Search" $visible={showSearch}>
        <SearchHeader>
          <HeaderIconButton onClick={() => setShowSearch(false)} aria-label="Close search">
            <CloseIcon sx={{ fontSize: 32 }} />
          </HeaderIconButton>
        </SearchHeader>
        <SearchContent>
          <SearchInputLarge
            type="search"
            placeholder="Type to search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus={showSearch}
            aria-label="Search Journal"
            aria-controls="search-results"
            aria-expanded={showSearch}
          />
          {showSearch && <GlobalSearchResults query={query} onClose={closeSearch} />}
        </SearchContent>
      </SearchOverlay>
    </>
  );
};

export default Header;

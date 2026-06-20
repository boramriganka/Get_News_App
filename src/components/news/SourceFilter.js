import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import Popover from '@mui/material/Popover';
import FilterListIcon from '@mui/icons-material/FilterList';

const TriggerBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  background: ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  border-radius: 6px;
  padding: 0.55rem 0.9rem;
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.7rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: ${({ theme, $active }) => ($active ? '#fff' : theme.textSecondary)};
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;

  &:hover { border-color: ${({ theme }) => theme.accent}; color: ${({ theme, $active }) => ($active ? '#fff' : theme.text)}; }
`;

const Panel = styled.div`
  width: 300px;
  max-width: 90vw;
  display: flex;
  flex-direction: column;
  /* The MUI Paper defaults to white; give the panel its own themed
     background so source names stay legible in dark mode. */
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  overflow: hidden;
`;

const PanelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const PanelTitle = styled.span`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text};
`;

const TextBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  padding: 0.2rem 0.3rem;

  &:hover { text-decoration: underline; }
  &:disabled { opacity: 0.4; cursor: default; text-decoration: none; }
`;

const SearchBox = styled.input`
  margin: 0.75rem 1rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  font-family: var(--font-read);
  font-size: 0.9rem;

  &:focus { outline: none; border-color: ${({ theme }) => theme.accent}; }
`;

const List = styled.div`
  max-height: 320px;
  overflow-y: auto;
  padding: 0 0.5rem 0.75rem;
`;

const Row = styled.label`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0.6rem;
  border-radius: 6px;
  cursor: pointer;
  font-family: var(--font-read);
  font-size: 0.9rem;
  color: ${({ theme }) => theme.text};

  &:hover { background: ${({ theme }) => theme.border}55; }
  input { width: 15px; height: 15px; accent-color: ${({ theme }) => theme.accent}; cursor: pointer; }
`;

const EmptyRow = styled.p`
  padding: 1rem;
  font-family: var(--font-read);
  font-size: 0.85rem;
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
`;

// Multi-select source filter. `selected` is a Set of source names; empty Set
// means "all sources". Opens a searchable checkbox list in a popover.
const SourceFilter = ({ sources, selected, onChange }) => {
  const [anchor, setAnchor] = useState(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? sources.filter((s) => s.toLowerCase().includes(q)) : sources;
  }, [sources, query]);

  const toggle = (name) => {
    const next = new Set(selected);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    onChange(next);
  };

  const count = selected.size;

  return (
    <>
      <TriggerBtn
        $active={count > 0}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="dialog"
        aria-label="Filter by source"
      >
        <FilterListIcon sx={{ fontSize: 15 }} />
        {count > 0 ? `${count} source${count === 1 ? '' : 's'}` : 'All sources'}
      </TriggerBtn>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { borderRadius: '10px', mt: 0.5, boxShadow: '0 10px 40px rgba(0,0,0,0.18)', backgroundColor: 'transparent', backgroundImage: 'none' } }}
      >
        <Panel>
          <PanelHead>
            <PanelTitle>Sources · {sources.length}</PanelTitle>
            <TextBtn onClick={() => onChange(new Set())} disabled={count === 0}>
              Clear
            </TextBtn>
          </PanelHead>
          <SearchBox
            placeholder="Search sources…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search sources"
          />
          <List>
            {filtered.length === 0 ? (
              <EmptyRow>No sources match.</EmptyRow>
            ) : (
              filtered.map((name) => (
                <Row key={name}>
                  <input
                    type="checkbox"
                    checked={selected.has(name)}
                    onChange={() => toggle(name)}
                  />
                  {name}
                </Row>
              ))
            )}
          </List>
        </Panel>
      </Popover>
    </>
  );
};

export default SourceFilter;

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  overflow: hidden;
`;

const Item = styled.label.withConfig({
  shouldForwardProp: (p) => !['$checked', '$category'].includes(p),
})`
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  padding: 0.875rem 1.25rem;
  background: ${({ theme, $checked }) => $checked ? theme.surface : theme.body};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  cursor: pointer;
  transition: background 0.15s;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${({ theme }) => theme.surface};
  }
`;

const CategoryHeader = styled.div`
  padding: 0.5rem 1.25rem;
  background: ${({ theme }) => theme.surface};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const Checkbox = styled.div.withConfig({
  shouldForwardProp: (p) => !['$checked'].includes(p),
})`
  width: 18px;
  height: 18px;
  min-width: 18px;
  border-radius: 4px;
  border: 2px solid ${({ theme, $checked }) => $checked ? theme.accent : theme.border};
  background: ${({ theme, $checked }) => $checked ? theme.accent : 'transparent'};
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  color: #fff;
  font-size: 11px;
`;

const HiddenInput = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
`;

const ItemText = styled.span.withConfig({
  shouldForwardProp: (p) => !['$checked'].includes(p),
})`
  font-size: 0.9rem;
  line-height: 1.5;
  color: ${({ theme, $checked }) => $checked ? theme.textSecondary : theme.text};
  text-decoration: ${({ $checked }) => $checked ? 'line-through' : 'none'};
  transition: all 0.15s;
`;

const Progress = styled.div`
  padding: 0.75rem 1.25rem;
  background: ${({ theme }) => theme.surface};
  border-top: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ProgressBar = styled.div.withConfig({
  shouldForwardProp: (p) => !['$pct'].includes(p),
})`
  height: 3px;
  background: ${({ theme }) => theme.border};
  border-radius: 2px;
  flex: 1;
  margin: 0 1rem;
  overflow: hidden;

  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${({ $pct }) => $pct}%;
    background: ${({ theme }) => theme.accent};
    border-radius: 2px;
    transition: width 0.3s ease;
  }
`;

// items: Array<{ id: string, text: string, category?: string }>
// storageKey: optional localStorage key for persistence
const ChecklistWidget = ({ items, storageKey }) => {
  const [checked, setChecked] = useState(() => {
    if (storageKey && typeof window !== 'undefined') {
      try {
        return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'));
      } catch {
        return new Set();
      }
    }
    return new Set();
  });

  useEffect(() => {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify([...checked]));
    }
  }, [checked, storageKey]);

  const toggle = (id) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const count = checked.size;
  const total = items.length;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  // Group by category
  const categories = [];
  const seen = [];
  items.forEach((item) => {
    const cat = item.category || '';
    if (!seen.includes(cat)) seen.push(cat);
    let group = categories.find((g) => g.category === cat);
    if (!group) { group = { category: cat, items: [] }; categories.push(group); }
    group.items.push(item);
  });

  return (
    <Wrapper>
      {categories.map((group) => (
        <React.Fragment key={group.category}>
          {group.category && <CategoryHeader>{group.category}</CategoryHeader>}
          {group.items.map((item) => {
            const isChecked = checked.has(item.id);
            return (
              <Item key={item.id} $checked={isChecked}>
                <HiddenInput type="checkbox" checked={isChecked} onChange={() => toggle(item.id)} />
                <Checkbox $checked={isChecked}>{isChecked ? '✓' : ''}</Checkbox>
                <ItemText $checked={isChecked}>{item.text}</ItemText>
              </Item>
            );
          })}
        </React.Fragment>
      ))}
      <Progress>
        <span>{count}/{total} done</span>
        <ProgressBar $pct={pct} />
        <span>{pct}%</span>
      </Progress>
    </Wrapper>
  );
};

export default ChecklistWidget;

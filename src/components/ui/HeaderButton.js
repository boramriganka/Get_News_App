import styled from 'styled-components';

// Text buttons, no icons: used for every action in the site header.
export const HeaderButton = styled.button.withConfig({
  shouldForwardProp: (p) => !p.startsWith('$'),
})`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 11px;
  background: none;
  border: 0;
  font: 480 15px/1 var(--font-sans);
  color: ${({ theme, $active }) => ($active ? theme.accent : theme.text)};
  white-space: nowrap;
  cursor: pointer;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 11px;
    right: 11px;
    bottom: 10px;
    height: 1px;
    background: currentColor;
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    /* the line enters from the left and leaves to the right */
    transform-origin: 100% 0;
    transition: transform var(--regular) var(--out);
  }

  &:hover::after { transform: none; transform-origin: 0 0; }

  kbd {
    font: 400 13px/1 var(--font-mono);
    border: 1px solid ${({ theme }) => theme.borderStrong};
    padding: 3px 6px;
  }

  @media (max-width: 420px) { kbd { display: none; } }
`;

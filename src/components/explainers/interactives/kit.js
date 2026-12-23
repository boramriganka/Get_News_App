// Controls shared by the working models, so they all feel like one set.
import styled from 'styled-components';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

export const Btn = styled.button.withConfig(noTransient)`
  min-height: 40px;
  padding: 8px 13px;
  font: 520 14px/1.2 var(--font-sans);
  border: 1px solid ${({ theme, $on }) => ($on ? theme.text : theme.borderStrong)};
  background: ${({ theme, $on }) => ($on ? theme.text : 'transparent')};
  color: ${({ theme, $on }) => ($on ? theme.body : theme.text)};
  cursor: pointer;

  &:hover:not(:disabled) { border-color: ${({ theme }) => theme.text}; }
  &:disabled { opacity: 0.4; cursor: default; }
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font: 450 14px/1.4 var(--font-sans);

  > span { color: ${({ theme }) => theme.textSecondary}; margin-right: 4px; }
`;

export const Stack = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(18px, 2.4vw, 28px);
`;

export const Caption = styled.p`
  max-width: 60ch;
  font: 400 clamp(17px, 1.4vw, 20px)/1.45 var(--font-read);
`;

export const Label = styled.span`
  display: block;
  font: 450 14px/1.4 var(--font-sans);
  color: ${({ theme }) => theme.textSecondary};
`;

export const Code = styled.code.withConfig(noTransient)`
  display: block;
  padding: 12px 14px;
  overflow-x: auto;
  white-space: pre;
  font: 400 14px/1.6 var(--font-mono);
  background: ${({ theme }) => theme.surface};
`;

export const Range = styled.input.attrs({ type: 'range' })`
  flex: 1 1 160px;
  max-width: 360px;
  height: 32px;
  accent-color: ${({ theme }) => theme.accent};
  cursor: pointer;
`;

export const Text = styled.input`
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  font: 400 18px/1.3 var(--font-read);
  color: ${({ theme }) => theme.text};
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderStrong};
`;

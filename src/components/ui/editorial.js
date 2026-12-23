// Layout pieces shared by every public page: a wide wrap, a flat colour
// opener, ruled lists, square buttons.
import React from 'react';
import styled, { css } from 'styled-components';
import { Link } from 'react-router-dom';
import { chapter } from '../Themes';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

export const Wrap = styled.div`
  width: 100%;
  max-width: 1760px;
  margin-inline: auto;
  padding-inline: var(--gut);
`;

export const Section = styled(Wrap).attrs({ as: 'section' })`
  padding-block: clamp(48px, 7vw, 112px);
`;

export const Lead = styled.p`
  font-family: var(--font-read);
  font-size: clamp(20px, 1.75vw, 27px);
  font-weight: 400;
  line-height: 1.36;
  letter-spacing: -0.006em;
  max-width: 36ch;
`;

export const buttonStyles = css`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 11px 16px;
  font: 500 15px/1.2 var(--font-sans);
  border: 1px solid ${({ theme, $on }) => ($on ? theme.text : theme.borderStrong)};
  background: ${({ theme, $on }) => ($on ? theme.text : 'transparent')};
  color: ${({ theme, $on }) => ($on ? theme.body : theme.text)};
  cursor: pointer;
  transition: background var(--quick), color var(--quick);

  &:hover {
    background: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.text};
    color: ${({ theme }) => theme.body};
  }

`;

export const Button = styled.button.withConfig(noTransient)`${buttonStyles}`;
export const ButtonLink = styled(Link).withConfig(noTransient)`${buttonStyles}`;

export const TextLink = styled(Link)`
  font: 500 15px/1.4 var(--font-sans);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.22em;
  text-decoration-color: ${({ theme }) => theme.borderStrong};

  &:hover { text-decoration-color: currentColor; }
`;

// Heading on the left, ruled rows on the right.
export const Split = styled.div.withConfig(noTransient)`
  display: grid;
  grid-template-columns: ${({ $even }) => ($even ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 4fr) minmax(0, 7fr)')};
  gap: clamp(22px, 5vw, 90px);

  > h2 { font-size: clamp(32px, 4.2vw, 64px); }

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

export const Facts = styled.dl`
  div {
    display: grid;
    grid-template-columns: minmax(96px, 1fr) 3fr;
    gap: 20px;
    padding: 16px 0;
    border-top: 1px solid ${({ theme }) => theme.border};
  }

  dt {
    font: 420 28px/1.1 var(--font-serif);
    letter-spacing: -0.02em;
  }

  dd {
    font: 400 18px/1.55 var(--font-read);
    max-width: 62ch;
  }

  @media (max-width: 600px) {
    div { grid-template-columns: minmax(0, 1fr); gap: 4px; }
  }
`;

const Field = styled.header.withConfig(noTransient)`
  background: ${({ $field }) => $field};
  color: ${({ $on }) => $on};
  padding-block: clamp(40px, 6vw, 88px) clamp(28px, 3vw, 44px);

  h1 {
    font-size: clamp(44px, 7.6vw, 132px);
    font-weight: 420;
    line-height: 0.9;
    letter-spacing: -0.035em;
    margin: 0 0 clamp(20px, 3vw, 40px) -0.04em;
    padding-bottom: 0.06em;
  }

  a, :focus-visible { outline-color: currentColor; }
`;

const FieldFoot = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 4fr);
  gap: 28px clamp(24px, 8vw, 140px);
  align-items: end;

  aside { font: 420 15px/1.45 var(--font-sans); }

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

export const Opener = ({ id, title, lead, aside }) => {
  const { field, on } = chapter(id);
  return (
    <Field $field={field} $on={on}>
      <Wrap>
        <h1>{title}</h1>
        <FieldFoot>
          <Lead as="p">{lead}</Lead>
          {aside && <aside>{aside}</aside>}
        </FieldFoot>
      </Wrap>
    </Field>
  );
};

// Index row: title and summary, a detail column, a figure.
export const Ledger = styled.ol`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.text};
`;

const Row = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 2fr) 64px;
  gap: 6px 24px;
  align-items: baseline;
  padding: 20px 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  transition: background var(--hover-off);

  &:hover {
    background: ${({ theme }) => theme.surface};
    transition-duration: 0s;
  }

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr) auto;
    > :first-child { grid-column: 1 / -1; }
  }
`;

const RowTitle = styled.h2`
  font-size: clamp(22px, 2vw, 30px);
  line-height: 1.15;
`;

const RowText = styled.p`
  margin-top: 6px;
  max-width: 62ch;
  font: 400 17px/1.5 var(--font-read);
  color: ${({ theme }) => theme.textSecondary};
`;

const RowMeta = styled.span`
  font: 420 15px/1.45 var(--font-sans);
  color: ${({ theme }) => theme.textSecondary};
`;

const RowFigure = styled(RowMeta)`
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
`;

export const LedgerRow = ({ to, title, text, meta, figure, heading = 'h2' }) => (
  <li>
    <Row to={to}>
      <span>
        <RowTitle as={heading}>{title}</RowTitle>
        {text && <RowText>{text}</RowText>}
      </span>
      <RowMeta>{meta}</RowMeta>
      <RowFigure>{figure}</RowFigure>
    </Row>
  </li>
);

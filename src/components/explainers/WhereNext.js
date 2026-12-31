import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { nextIn, related } from '../../explainers/discover';
import { getCategory } from '../../explainers/categories';
import { openSearch } from '../ui/openSearch';

const Block = styled.nav`
  border-top: 1px solid ${({ theme }) => theme.text};
  padding: clamp(24px, 3vw, 44px) 0 28px;

  h2 { margin-bottom: clamp(16px, 2vw, 28px); font-size: clamp(28px, 3.2vw, 50px); }
  a:hover strong { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.12em; }
  small { display: block; font: 480 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.accent}; }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 28px clamp(24px, 5vw, 80px);
  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

const Main = styled(Link)`
  display: block;
  strong { display: block; margin: 10px 0 14px; font: 420 clamp(30px, 3.6vw, 56px)/1 var(--font-serif); letter-spacing: -0.03em; }
  span { font: 400 18px/1.5 var(--font-read); }
`;

const Others = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li + li { border-top: 1px solid ${({ theme }) => theme.border}; }
  li:first-child a { padding-top: 0; }
  a { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 20px; align-items: baseline; padding: 14px 0; }
  small { grid-column: 1 / -1; }
  strong { font: 420 clamp(20px, 1.7vw, 26px)/1.2 var(--font-serif); letter-spacing: -0.012em; }
  span { font: 420 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
`;

const More = styled.p`
  margin-top: 26px;
  font: 480 16px/1.5 var(--font-sans);

  a, button {
    margin-right: 22px;
    padding: 6px 0;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
  }
`;

const WhereNext = ({ explainer }) => {
  const next = nextIn(explainer);
  const cat = getCategory(explainer.category);
  return (
    <Block aria-labelledby="where-next">
      <h2 id="where-next">Where to go from here</h2>
      <Grid>
        {next && (
          <Main to={`/explained/${next.slug}`}>
            <small>Next in {cat.short}</small>
            <strong>{next.title}</strong>
            <span>{next.promise}</span>
          </Main>
        )}
        <Others>
          {related(explainer).map(({ piece, why, to }) => (
            <li key={piece.slug}>
              <Link to={to}><small>{why}</small><strong>{piece.title}</strong><span>{piece.readingTime} min</span></Link>
            </li>
          ))}
        </Others>
      </Grid>
      <More>
        <Link to={`/topic/${cat.id}`}>Everything in {cat.short}</Link>
        <button type="button" onClick={() => openSearch()}>Search for something else</button>
      </More>
    </Block>
  );
};

export default WhereNext;

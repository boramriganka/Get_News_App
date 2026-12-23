import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { linkTerms } from '../../utils/linkTerms';
import allExplainers from '../../explainers';

const Term = styled(Link)`
  color: ${({ theme }) => theme.accent};
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;

  &:hover { text-decoration-thickness: 2px; }
`;

const titleOf = (slug) => allExplainers.find((e) => e.slug === slug)?.title;

// News text with the terms this site can explain linked to the explainer.
const StoryText = ({ children, max, seen }) => (
  <>
    {linkTerms(children, max, seen).map((part, i) => (typeof part === 'string'
      ? part
      : (
        <Term key={i} className="no-nav" to={`/explained/${part.slug}`} title={`Explained: ${titleOf(part.slug)}`}>
          {part.text}
        </Term>
      )))}
  </>
);

// Every paragraph of one story: a term is linked once in the whole piece.
export const StoryParagraphs = ({ paragraphs }) => {
  const seen = new Set();
  return paragraphs.map((p, i) => <p key={i}>{StoryText({ children: p, max: 1, seen })}</p>);
};

export default StoryText;

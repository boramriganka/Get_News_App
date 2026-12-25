import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import styled from 'styled-components';
import { getByCategory, groupPieces } from '../../explainers/index';
import { getCategory } from '../../explainers/categories';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Opener, Wrap, Section, Ledger, LedgerRow, TextLink } from '../ui/editorial';

const GroupTitle = styled.h2`
  margin: clamp(36px, 5vw, 72px) 0 18px;
  font-size: clamp(28px, 3.2vw, 50px);
`;

const TopicPage = () => {
  const { categoryId } = useParams();
  const cat = getCategory(categoryId);
  const explainers = getByCategory(categoryId);

  useDocumentTitle(cat ? cat.label : null);

  if (!cat) return <Navigate to="/" replace />;

  return (
    <>
      <Opener
        id={cat.id}
        title={cat.short}
        lead={cat.blurb}
        aside={`${explainers.length} ${explainers.length === 1 ? 'piece' : 'pieces'}, ${cat.ordered ? 'in reading order' : 'newest first'}. Each comes in three depths.`}
      />
      {groupPieces(explainers).map(({ title, pieces }) => (
        <Wrap key={title || 'all'} as="section" aria-label={title || cat.label}>
          {title && <GroupTitle>{title}</GroupTitle>}
          <Ledger style={title ? undefined : { borderTop: 0 }}>
            {pieces.map((e) => (
              <LedgerRow
                key={e.slug}
                to={`/explained/${e.slug}`}
                title={e.title}
                text={e.promise}
                heading={title ? 'h3' : 'h2'}
                meta={e.source || (e.kind === 'guide' ? `${e.chapterCount} chapters` : e.kind === 'story' ? 'Full of things to touch' : e.interactiveId ? 'Has something to play with' : '')}
                figure={`${e.readingTime} min`}
              />
            ))}
          </Ledger>
        </Wrap>
      ))}
      <Section>
        <TextLink to="/">All topics</TextLink>
      </Section>
    </>
  );
};

export default TopicPage;

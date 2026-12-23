import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { getByCategory } from '../../explainers/index';
import { getCategory } from '../../explainers/categories';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Opener, Wrap, Section, Ledger, LedgerRow, TextLink } from '../ui/editorial';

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
        aside={`${explainers.length} ${explainers.length === 1 ? 'piece' : 'pieces'}, newest first. Each comes in three depths.`}
      />
      <Wrap>
        <Ledger style={{ borderTop: 0 }}>
          {explainers.map((e) => (
            <LedgerRow
              key={e.slug}
              to={`/explained/${e.slug}`}
              title={e.title}
              text={e.promise}
              meta={e.interactiveId ? 'Has something to play with' : ''}
              figure={`${e.readingTime} min`}
            />
          ))}
        </Ledger>
      </Wrap>
      <Section>
        <TextLink to="/">All topics</TextLink>
      </Section>
    </>
  );
};

export default TopicPage;

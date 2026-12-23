import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../explainers/categories';
import allExplainers, { getFeatured } from '../../explainers/index';
import blogPosts, { essayCategories, postReadingTime } from '../../data/blogPosts';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

useDocumentTitle.displayName = 'useDocumentTitle';

const Page = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 3rem 1.5rem 5rem;
`;

const Hero = styled.div`
  padding: 2rem 0 3.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 3.5rem;
`;

const HeroEyebrow = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1rem;
`;

const HeroTitle = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2.4rem, 6vw, 4.5rem);
  font-weight: 460;
  letter-spacing: -0.03em;
  line-height: 1.04;
  color: ${({ theme }) => theme.text};
  max-width: 16ch;
  margin: 0 0 1.5rem;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }
`;

const HeroSub = styled.p`
  font-family: var(--font-read);
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.65;
  max-width: 52ch;
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 1.5rem;
`;

const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 4rem;
`;

const CategoryCard = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background 0.2s;

  &:hover {
    background: ${({ theme }) => theme.surface};
  }
`;

const CategoryName = styled.h2`
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const CategoryCount = styled.span`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.accent};
  letter-spacing: 0.06em;
`;

const CategoryBlurb = styled.p`
  font-size: 0.88rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
  margin: 0;
`;

const FeaturedSection = styled.section`
  margin-bottom: 4rem;
`;

const FeaturedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
`;

const FeaturedCard = styled(Link)`
  display: block;
  padding: 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background 0.2s;

  &:hover {
    background: ${({ theme }) => theme.surface};
  }
`;

const CardCategory = styled.span`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  display: block;
  margin-bottom: 0.5rem;
`;

const CardTitle = styled.h3`
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.2;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.5rem;
`;

const CardMeta = styled.div`
  display: flex;
  gap: 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.6rem;
`;

const CardPromise = styled.p`
  font-size: 0.88rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
  margin: 0;
`;

const AllSection = styled.section`
  margin-bottom: 4rem;
`;

const SectionIntro = styled.p`
  font-family: var(--font-read);
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 56ch;
  margin: -0.75rem 0 1.5rem;
`;

const SectionFooterLink = styled(Link)`
  display: inline-block;
  margin-top: 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const AllGrid = styled.div`
  display: grid;
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
`;

const AllCard = styled(Link)`
  display: flex;
  align-items: baseline;
  gap: 1.5rem;
  padding: 1rem 1.5rem;
  background: ${({ theme }) => theme.body};
  transition: background 0.2s;

  &:hover {
    background: ${({ theme }) => theme.surface};
  }

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.35rem;
  }
`;

const AllTitle = styled.span`
  font-family: var(--font-serif);
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  flex: 1;
`;

const AllCat = styled.span`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  min-width: 80px;
`;

const AllMeta = styled.span`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
`;

const getCategoryCount = (catId) => allExplainers.filter((e) => e.category === catId).length;
const getCategoryName = (catId) => CATEGORIES.find((c) => c.id === catId)?.short || catId;

const ExplainHome = () => {
  const featured = getFeatured();
  const heroRef = useScrollReveal();
  const featuredRef = useScrollReveal();
  const allRef = useScrollReveal();
  const essayCatRef = useScrollReveal();
  const essayAllRef = useScrollReveal();
  const essayCats = essayCategories();

  return (
    <Page>
      <Hero>
        <HeroEyebrow>Journal</HeroEyebrow>
        <HeroTitle>
          Technology explained in <em>plain English.</em>
        </HeroTitle>
        <HeroSub>
          Every explainer is 3 to 5 minutes, has an interactive visual, and comes in three modes: ELI5, Developer, and Interview. Pick the one that fits where you are right now.
        </HeroSub>
      </Hero>

      <SectionLabel>Browse by topic</SectionLabel>
      <CategoryGrid ref={heroRef}>
        {CATEGORIES.map((cat) => {
          const count = getCategoryCount(cat.id);
          return (
            <CategoryCard key={cat.id} to={`/topic/${cat.id}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <CategoryName>{cat.label}</CategoryName>
                {count > 0 && <CategoryCount>{count} explainer{count !== 1 ? 's' : ''}</CategoryCount>}
              </div>
              <CategoryBlurb>{cat.blurb}</CategoryBlurb>
            </CategoryCard>
          );
        })}
      </CategoryGrid>

      <SectionLabel>Essays by theme</SectionLabel>
      <SectionIntro>
        Longer, human-written pieces rather than explainers: engineering decisions, design
        notes, case files from things I built, and the working practice underneath the code.
      </SectionIntro>
      <CategoryGrid ref={essayCatRef}>
        {essayCats.map((cat) => (
          <CategoryCard key={cat.tag} to={cat.to}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <CategoryName>{cat.label}</CategoryName>
              <CategoryCount>{cat.count} essay{cat.count !== 1 ? 's' : ''}</CategoryCount>
            </div>
            <CategoryBlurb>{cat.blurb}</CategoryBlurb>
          </CategoryCard>
        ))}
      </CategoryGrid>

      <FeaturedSection>
        <SectionLabel>Featured</SectionLabel>
        <FeaturedGrid ref={featuredRef}>
          {featured.map((e) => (
            <FeaturedCard key={e.slug} to={`/explained/${e.slug}`}>
              <CardCategory>{getCategoryName(e.category)}</CardCategory>
              <CardTitle>{e.title}</CardTitle>
              <CardMeta>
                <span>{e.readingTime} min read</span>
              </CardMeta>
              <CardPromise>{e.promise}</CardPromise>
            </FeaturedCard>
          ))}
        </FeaturedGrid>
      </FeaturedSection>

      <AllSection>
        <SectionLabel>All explainers</SectionLabel>
        <AllGrid ref={allRef}>
          {allExplainers.map((e) => (
            <AllCard key={e.slug} to={`/explained/${e.slug}`}>
              <AllCat>{getCategoryName(e.category)}</AllCat>
              <AllTitle>{e.title}</AllTitle>
              <AllMeta>{e.readingTime} min</AllMeta>
            </AllCard>
          ))}
        </AllGrid>
      </AllSection>

      <AllSection>
        <SectionLabel>All essays</SectionLabel>
        <AllGrid ref={essayAllRef}>
          {blogPosts.map((post) => (
            <AllCard key={post.slug} to={`/blog/${post.slug}`}>
              <AllCat>{post.tags[0]}</AllCat>
              <AllTitle>{post.title}</AllTitle>
              <AllMeta>{postReadingTime(post)} min</AllMeta>
            </AllCard>
          ))}
        </AllGrid>
        <SectionFooterLink to="/blog">The full journal index &rarr;</SectionFooterLink>
      </AllSection>
    </Page>
  );
};

export default ExplainHome;

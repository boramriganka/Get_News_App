import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { AUTHOR } from '../../data/blogPosts';

const PageContainer = styled.div`
  padding: 4.5rem 1.5rem;
  max-width: 720px;
  margin: 0 auto;
`;

const Kicker = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: clamp(2.8rem, 7vw, 5.2rem);
  font-weight: 460;
  line-height: 1.02;
  letter-spacing: -0.03em;
  margin-bottom: 3rem;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }
`;

const Body = styled.div`
  font-family: var(--font-read);

  p {
    font-size: 1.22rem;
    line-height: 1.72;
    margin-bottom: 1.75rem;
    color: ${({ theme }) => theme.text};
    max-width: 64ch;
  }

  a {
    color: ${({ theme }) => theme.accent};
    background-image: linear-gradient(${({ theme }) => theme.accent}, ${({ theme }) => theme.accent});
    background-size: 0% 1px;
    background-repeat: no-repeat;
    background-position: left bottom;
    transition: background-size 0.35s cubic-bezier(0.165, 0.84, 0.44, 1);
    padding-bottom: 1px;

    &:hover {
      background-size: 100% 1px;
    }
  }
`;

const Facts = styled.dl`
  margin: 3.5rem 0 0;
  border-top: 2px solid ${({ theme }) => theme.text};

  div {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 2rem;
    padding: 1.1rem 0;
    border-bottom: 1px solid ${({ theme }) => theme.border};

    @media (max-width: 560px) {
      grid-template-columns: 1fr;
      gap: 0.35rem;
    }
  }

  dt {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.textSecondary};
  }

  dd {
    font-family: var(--font-read);
    font-size: 1.05rem;
    line-height: 1.5;
  }
`;

const About = () => (
  <PageContainer>
    <Kicker>About</Kicker>
    <Title>
      Hello, I am <em>{AUTHOR.name.split(' ')[0]}</em>.
    </Title>
    <Body>
      <p>
        I am a software engineer who builds for the web, with years of work in
        Vue, React, TypeScript, and GraphQL, much of it on products serving very
        large audiences. I grew up in Assam, and the Brahmaputra still does most
        of my best debugging.
      </p>
      <p>
        This site has two halves. The blog is where I publish essays and case
        studies: how my projects were built, what broke, and what the breakage
        taught. It is deliberately small and deliberately mine.
      </p>
      <p>
        The other half is the <Link to="/news">News section</Link>: a reader I
        built for my own daily information diet, with curated sources,
        political-bias labels, a capped read-later queue, and bookmarks. It
        started life as a standalone app and now lives here as a feature of
        the blog.
      </p>
      <p>
        If you want to get in touch, email works best. I read everything, even
        when I am slow to reply.
      </p>
    </Body>

    <Facts>
      <div>
        <dt>Currently</dt>
        <dd>Software engineer, large-scale consumer web</dd>
      </div>
      <div>
        <dt>Stack</dt>
        <dd>Vue, React, TypeScript, GraphQL, Node</dd>
      </div>
      <div>
        <dt>Projects</dt>
        <dd>Custom Color Palette, this site and its news reader</dd>
      </div>
      <div>
        <dt>Based</dt>
        <dd>Assam, India</dd>
      </div>
    </Facts>
  </PageContainer>
);

export default About;

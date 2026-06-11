import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { AUTHOR } from '../../data/blogPosts';

const PageContainer = styled.div`
  padding: 4rem 1.5rem;
  max-width: 760px;
  margin: 0 auto;
`;

const Kicker = styled.p`
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1.5rem;
`;

const Title = styled.h1`
  font-size: clamp(3rem, 8vw, 5.5rem);
  line-height: 1;
  letter-spacing: -0.04em;
  margin-bottom: 3rem;
`;

const Body = styled.div`
  p {
    font-size: 1.15rem;
    line-height: 1.8;
    margin-bottom: 1.75rem;
    color: ${({ theme }) => theme.text};
  }

  a {
    color: ${({ theme }) => theme.accent};
    font-weight: 700;
    border-bottom: 2px solid transparent;
    transition: border-color 0.2s;

    &:hover {
      border-color: ${({ theme }) => theme.accent};
    }
  }
`;

const About = () => (
  <PageContainer>
    <Kicker>About</Kicker>
    <Title>Hello, I'm {AUTHOR.name.split(' ')[0]}.</Title>
    <Body>
      <p>{AUTHOR.bio}</p>
      <p>
        This site has two halves. The blog — the part you are reading now — is
        where I publish essays and notes on engineering, design, reading, and
        life. It is deliberately small and deliberately mine.
      </p>
      <p>
        The other half is the <Link to="/news">News section</Link>: a reader I
        built for my own daily information diet, with curated sources,
        political-bias labels, a capped read-later queue, and bookmarks. It
        started life as a standalone app and now lives here as a feature of the
        blog.
      </p>
      <p>
        If you want to get in touch, the best way is email. I read everything,
        even if I am slow to reply.
      </p>
    </Body>
  </PageContainer>
);

export default About;

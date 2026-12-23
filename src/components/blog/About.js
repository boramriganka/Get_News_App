import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { Wrap, Split, Facts } from '../ui/editorial';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AUTHOR } from '../../data/blogPosts';

const Page = styled(Wrap)`
  padding-block: clamp(32px, 4vw, 64px);

  h1 {
    font-size: clamp(40px, 7vw, 116px);
    font-weight: 420;
    line-height: 0.95;
    letter-spacing: -0.035em;
    margin: 10px 0 clamp(36px, 5vw, 80px) -0.03em;
  }
`;

const Body = styled.div`
  font: 400 clamp(19px, 1.5vw, 23px)/1.55 var(--font-read);

  p { max-width: 62ch; }
  p + p { margin-top: 0.9em; }

  a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
  }
`;

const About = () => {
  useDocumentTitle('About');

  return (
  <Page>
    <h1>
      Hello, I am <em>{AUTHOR.name.split(' ')[0]}</em>.
    </h1>
    <Split $even>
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
    </Split>
  </Page>
  );
};

export default About;

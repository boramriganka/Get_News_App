import React, { useContext, useEffect, useRef, useState } from 'react';
import styled, { ThemeContext, ThemeProvider } from 'styled-components';
import { benchTheme } from '../../Themes';
import { Wrap, TextLink } from '../../ui/editorial';
import { parseBlocks } from '../../../utils/richText';
import { clockText } from '../../../explainers/stories/walk';
import { Btn, Row } from '../interactives/kit';
import { Inline } from '../SectionRenderer';
import Companion from './Companion';
import Ink from './Ink';
import { PALETTE_PIECES } from './PalettePieces';
import { PIECES } from './Pieces';

const ALL = { ...PIECES, ...PALETTE_PIECES };

const Hero = styled(Wrap)`
  min-height: calc(100vh - 57px);
  padding-block: 28px 130px;
  display: flex;
  flex-direction: column;

  nav { display: flex; gap: 10px; font: 480 15px/1.4 var(--font-sans); }

  time {
    margin: auto 0 0 -0.04em;
    font: 300 clamp(104px, 27vw, 440px)/0.82 var(--font-serif);
    letter-spacing: -0.06em;
    font-variant-numeric: tabular-nums lining-nums;
  }

  h1 {
    margin: clamp(22px, 3vw, 46px) 0 0;
    font-size: clamp(30px, 3.6vw, 60px);
    font-weight: 420;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  &[data-plain='true'] {
    min-height: 0;
    padding-bottom: clamp(28px, 3.4vw, 56px);
    h1 { max-width: 13ch; margin-block: clamp(36px, 7vw, 110px) clamp(18px, 2vw, 32px); font-size: clamp(46px, 8vw, 132px); font-weight: 400; line-height: 0.95; letter-spacing: -0.045em; }
  }
`;

const Words = styled.div`
  max-width: 34em;
  font: 400 clamp(19px, 1.5vw, 23px)/1.55 var(--font-read);
  p + p { margin-top: 0.8em; }
  code { font: 0.84em/1.4 var(--font-mono); overflow-wrap: anywhere; }
  pre { margin: 1.1em 0; padding: 16px 18px; overflow-x: auto; background: ${({ theme }) => theme.surface}; }
  pre code { font-size: clamp(14px, 1.05vw, 16.5px); line-height: 1.6; overflow-wrap: normal; }
`;

const Scene = styled.section`
  scroll-margin-top: 80px;
  padding-block: clamp(44px, 5.6vw, 96px);

  > h2 {
    max-width: 18ch;
    margin-bottom: clamp(16px, 2vw, 30px);
    font-size: clamp(34px, 4.6vw, 76px);
    font-weight: 400;
    line-height: 0.95;
    letter-spacing: -0.04em;
  }
`;

const Bench = styled.div`
  margin: clamp(26px, 3.4vw, 54px) calc(var(--gut) * -1);
  padding: clamp(18px, 2.6vw, 40px) var(--gut) clamp(22px, 2.8vw, 44px);
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  color-scheme: dark;

  > div { max-width: 1080px; margin: 0 auto; }
`;

const Picture = styled.figure`
  margin: clamp(26px, 3.4vw, 54px) calc(var(--gut) * -1);
  img { display: block; width: 100%; height: auto; }
`;

const Notes = styled.ul`
  margin: clamp(26px, 3.4vw, 54px) 0;
  padding: 0;
  list-style: none;

  li {
    padding: 12px 0;
    border-top: 1px solid ${({ theme }) => theme.border};
    font: 400 italic clamp(22px, 2.5vw, 40px)/1.2 var(--font-serif);
    letter-spacing: -0.015em;
  }
`;

const Under = styled.details`
  max-width: 44em;
  margin-top: clamp(24px, 2.6vw, 40px);
  border-block: 1px solid ${({ theme }) => theme.border};

  summary { min-height: 48px; padding: 13px 0; cursor: pointer; font: 540 17px/1.3 var(--font-sans); }
  > div { padding-bottom: 22px; font: 400 18px/1.6 var(--font-read); }
  p + p { margin-top: 0.8em; }
`;

const Yours = styled(Scene)`
  padding-bottom: 190px;
  figure { margin: 34px 0; }
`;

const Say = ({ children }) => (
  <Words>{children.flatMap(parseBlocks).map((b, i) => (b.type === 'code' ? <pre key={i} tabIndex={0}><code>{b.text}</code></pre> : <p key={i}><Inline parts={b.parts} /></p>))}</Words>
);

// Counts down like any other, on purpose.
const Countdown = () => {
  const [end] = useState(() => Date.now() + 25 * 60 * 1000);
  const [left, setLeft] = useState(25 * 60);
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.round((end - Date.now()) / 1000)), 250);
    return () => clearInterval(id);
  }, [end]);
  return <time aria-hidden="true">{clockText(left)}</time>;
};

// The reader's own sentence, from when they came and how long they stayed. Written when they get here.
const Ending = ({ ending, start }) => {
  const box = useRef(null);
  const canvas = useRef(null);
  const [minutes, setMinutes] = useState(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      setMinutes(Math.max(1, Math.round((Date.now() - start) / 60000)));
    }, { threshold: 0.35 });
    eye.observe(box.current);
    return () => eye.disconnect();
  }, [start]);

  useEffect(() => {
    if (minutes === null || p >= 1) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setP(1); return undefined; }
    const id = setTimeout(() => setP((x) => Math.min(1, x + 0.0045)), 33);
    return () => clearTimeout(id);
  }, [minutes, p]);

  const save = () => {
    const from = canvas.current;
    const to = document.createElement('canvas');
    to.width = from.width; to.height = from.height;
    const g = to.getContext('2d');
    g.fillStyle = '#c9d4d3'; g.fillRect(0, 0, to.width, to.height); g.drawImage(from, 0, 0);
    const a = document.createElement('a');
    a.download = 'my-sentence.png'; a.href = to.toDataURL('image/png'); a.click();
  };

  const when = new Date(start);
  return (
    <>
      <Say>{ending.say}</Say>
      <figure ref={box} style={{ minHeight: 'min(90vw, 560px)' }}>
        {minutes !== null && <Ink canvasRef={canvas} session={{ start, minutes, kind: 'learning' }} p={p} fine={0.5} label="Your sentence: a ring of ink" />}
      </figure>
      {minutes !== null && (
        <Row>
          <Btn type="button" $on={p >= 1} disabled={p < 1} onClick={save}>Keep it</Btn>
          <span>{when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}, {when.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}, {minutes} {minutes === 1 ? 'minute' : 'minutes'}</span>
        </Row>
      )}
      <Words style={{ marginTop: 40 }}>
        <p>{ending.then}</p>
        <p><a className="prose-link" href={ending.link[1]} target="_blank" rel="noopener noreferrer">{ending.link[0]}</a></p>
      </Words>
    </>
  );
};

const StoryPage = ({ story, topic }) => {
  const theme = useContext(ThemeContext);
  const [start] = useState(() => Date.now());
  const from = useRef(null);
  const to = useRef(null);
  const plain = story.look === 'plain';

  return (
    <article ref={from}>
      <Hero as="header" data-plain={plain}>
        <nav aria-label="You are here">
          <TextLink to="/">Explainers</TextLink><span aria-hidden="true">/</span><TextLink to={`/topic/${topic.id}`}>{topic.short}</TextLink>
        </nav>
        {!plain && <Countdown />}
        <h1>{story.title}</h1>
        {plain && <Words><p>{story.promise}</p></Words>}
      </Hero>
      <Wrap>
        <Scene aria-label="How it began" style={{ paddingTop: 0 }}><Say>{story.opening}</Say></Scene>
        {story.scenes.map((s) => {
          const Piece = ALL[s.piece];
          return (
            <Scene key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`}>{s.title}</h2>
              <Say>{s.say}</Say>
              {s.notes && <Notes>{s.notes.map((n) => <li key={n}>{n}</li>)}</Notes>}
              {s.image && <Picture><img src={s.image.src} width={s.image.w} height={s.image.h} alt={s.image.alt} loading="lazy" /></Picture>}
              {Piece && <ThemeProvider theme={benchTheme}><Bench><div><Piece /></div></Bench></ThemeProvider>}
              {s.then && <Say>{s.then}</Say>}
              {s.under && (
                <Under>
                  <summary>{s.under[0]}</summary>
                  <div>{parseBlocks(s.under[1]).map((b, i) => <p key={i}><Inline parts={b.parts} /></p>)}</div>
                </Under>
              )}
            </Scene>
          );
        })}
        <Yours id="yours" aria-labelledby="yours-t">
          <h2 id="yours-t" ref={to}>{story.ending.title}</h2>
          {plain ? (
            <>
              <Say>{[...story.ending.say, story.ending.then]}</Say>
              <Words style={{ marginTop: 20 }}><p><a className="prose-link" href={story.ending.link[1]} target="_blank" rel="noopener noreferrer">{story.ending.link[0]}</a></p></Words>
            </>
          ) : <Ending ending={story.ending} start={start} />}
        </Yours>
      </Wrap>
      {!plain && <Companion from={from} to={to} ink={theme.text} />}
    </article>
  );
};

export default StoryPage;

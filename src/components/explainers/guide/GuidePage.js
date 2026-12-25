import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styled, { ThemeProvider } from 'styled-components';
import { parseBlocks, parseInline } from '../../../utils/richText';
import { loadGuide } from '../../../explainers/guides';
import { useGuideProgress } from '../../../hooks/useGuideProgress';
import { benchTheme } from '../../Themes';
import { Btn, Label, Row } from '../interactives/kit';
import { Bench, Inline, Prose } from '../SectionRenderer';
import Play, { PLAY_TITLES } from './Plays';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

const Bar = styled.div`
  position: sticky;
  top: 57px;
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px 18px;
  padding: 10px 0;
  background: ${({ theme }) => theme.body};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font: 480 15px/1.3 var(--font-sans);

  progress { grid-column: 1 / -1; width: 100%; height: 4px; appearance: none; border: 0; background: ${({ theme }) => theme.border}; }
  progress::-webkit-progress-bar { background: ${({ theme }) => theme.border}; }
  progress::-webkit-progress-value { background: ${({ theme }) => theme.accent}; }
  progress::-moz-progress-bar { background: ${({ theme }) => theme.accent}; }

  select {
    width: 116px;
    min-height: 40px;
    padding: 4px 8px;
    font: inherit;
    color: ${({ theme }) => theme.text};
    background: ${({ theme }) => theme.body};
    border: 1px solid ${({ theme }) => theme.borderStrong};
    text-overflow: ellipsis;
  }
`;

const Chapter = styled.section`
  scroll-margin-top: 140px;
  padding: clamp(36px, 5vw, 76px) 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  > h2 {
    max-width: 22ch;
    margin-bottom: clamp(18px, 2vw, 30px);
    font-size: clamp(30px, 4vw, 58px);
    font-weight: 420;
    line-height: 1;
    letter-spacing: -0.03em;
  }
  > h2 small { display: block; margin-bottom: 10px; font: 480 15px/1.3 var(--font-sans); letter-spacing: 0; color: ${({ theme }) => theme.accent}; }
`;

const Guess = styled.div`
  max-width: 720px;
  margin-bottom: 28px;
  padding: 18px 20px 20px;
  border: 1px solid ${({ theme }) => theme.borderStrong};

  p { font: 400 clamp(19px, 1.5vw, 22px)/1.4 var(--font-read); }
  > div { display: grid; gap: 8px; margin-top: 14px; }
`;

const Option = styled(Btn).withConfig(noTransient)`
  text-align: left;
  font-size: 16px;
  line-height: 1.4;
  border-color: ${({ theme, $state }) => ($state === 'right' ? theme.text : theme.borderStrong)};
  background: ${({ theme, $state }) => ($state === 'right' ? theme.text : 'transparent')};
  color: ${({ theme, $state }) => ($state === 'right' ? theme.body : $state === 'other' ? theme.textSecondary : theme.text)};
  &:disabled { opacity: 1; }
  ${({ $state }) => $state === 'wrong' && 'text-decoration: line-through;'}
`;

const Note = styled.aside`
  max-width: 66ch;
  margin-top: 26px;
  padding-left: 18px;
  border-left: 3px solid ${({ theme }) => theme.accent};
  > h3 { margin-bottom: 6px; font: 600 16px/1.4 var(--font-sans); letter-spacing: 0; }
`;

const Fold = styled.details`
  max-width: 66ch;
  margin-top: 18px;
  summary { min-height: 32px; padding: 6px 0; cursor: pointer; font: 560 16px/1.4 var(--font-sans); }
  pre { padding: 14px 16px; overflow-x: auto; background: ${({ theme }) => theme.surface}; }
  pre code { font: 400 15px/1.55 var(--font-mono); }
`;

const Waiting = styled.p`
  min-height: 100vh;
  padding: 40px 0;
  font: 420 16px/1.5 var(--font-sans);
`;

const Card = styled.div`
  max-width: 720px;
  min-height: 210px;
  padding: 22px 24px;
  background: ${({ theme }) => theme.surface};
  p { font: 400 clamp(20px, 2vw, 27px)/1.35 var(--font-read); }
  p + p { margin-top: 16px; padding-top: 16px; border-top: 1px solid ${({ theme }) => theme.border}; font-size: 18px; line-height: 1.5; }
`;

const Text = ({ children, folded }) => parseBlocks(children).map((b, i) => {
  if (b.type !== 'code') return <p key={i}><Inline parts={b.parts} /></p>;
  const code = <pre key={i} tabIndex={0}><code>{b.text}</code></pre>;
  return folded ? <Fold key={i}><summary>Show the code</summary>{code}</Fold> : code;
});

const Ask = ({ ask, picked, onPick }) => {
  const answered = picked !== undefined;
  const state = (i) => (!answered ? 'open' : i === ask.answer ? 'right' : i === picked ? 'wrong' : 'other');
  return (
    <Guess>
      <Label>Guess before you read</Label>
      <p><Inline parts={parseBlocks(ask.q)[0].parts} /></p>
      <div role="group" aria-label="Your guess">
        {ask.options.map((o, i) => (
          <Option key={o} type="button" $state={state(i)} disabled={answered} onClick={() => onPick(i)}>
            <Inline parts={parseBlocks(o)[0].parts} />
          </Option>
        ))}
      </div>
      <div aria-live="polite">
        {answered && <p><strong>{picked === ask.answer ? 'Right. ' : 'Not quite. '}</strong><Inline parts={parseBlocks(ask.why)[0].parts} /></p>}
      </div>
    </Guess>
  );
};

const Recall = ({ cards }) => {
  const [queue, setQueue] = useState(() => cards.map((_, i) => i));
  const [open, setOpen] = useState(false);
  const known = cards.length - queue.length;

  const next = (knew) => {
    const [first, ...others] = queue;
    setQueue(knew ? others : [...others, first]);
    setOpen(false);
  };

  if (!queue.length) {
    return (
      <Card>
        <p>All {cards.length} from memory.</p>
        <p>Come back in a few days and try again. That second time is what makes it stick.</p>
        <Row style={{ marginTop: 20 }}><Btn type="button" onClick={() => setQueue(cards.map((_, i) => i))}>Go again</Btn></Row>
      </Card>
    );
  }
  const [q, a] = cards[queue[0]];
  return (
    <>
      <Card aria-live="polite"><p><Inline parts={parseInline(q)} /></p>{open && <p><Inline parts={parseInline(a)} /></p>}</Card>
      <Row style={{ marginTop: 14 }}>
        {open ? (
          <>
            <Btn type="button" $on onClick={() => next(true)}>I knew it</Btn>
            <Btn type="button" onClick={() => next(false)}>Ask me again later</Btn>
          </>
        ) : <Btn type="button" $on onClick={() => setOpen(true)}>Show the answer</Btn>}
        <span>{known} of {cards.length} known</span>
      </Row>
    </>
  );
};

const GuideBody = ({ guide, mode }) => {
  const { read, answers, answer, toggleRead, reset } = useGuideProgress(guide.slug);
  const { chapters } = guide;
  const cards = chapters.flatMap((c) => c.cards);
  const asked = chapters.filter((c) => c.ask && answers[c.id] !== undefined);
  const right = asked.filter((c) => answers[c.id] === c.ask.answer).length;
  const resume = chapters.find((c) => !read.includes(c.id));

  const go = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView();
    el.focus({ preventScroll: true });
  };

  // The chapters arrive after the page does, and search can point at another
  // chapter of the guide you are already in, so links are followed here.
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash) go(decodeURIComponent(hash.slice(1)));
  }, [hash, key]);

  return (
    <>
      <Bar>
        <span>
          {read.length === 0 ? `${chapters.length} chapters` : `${read.length} of ${chapters.length} done`}
          {asked.length > 0 && `, ${right} of ${asked.length} guesses right`}
        </span>
        <select value="" aria-label="Jump to a chapter" onChange={(e) => go(e.target.value)}>
          <option value="" disabled>Jump to</option>
          {chapters.map((c, i) => <option key={c.id} value={c.id}>{read.includes(c.id) ? '✓ ' : ''}{i + 1}. {c.title}</option>)}
          <option value="recall">From memory</option>
        </select>
        <progress max={chapters.length} value={read.length} aria-label="Chapters done" />
      </Bar>

      {read.length > 0 && resume && (
        <Row style={{ marginTop: 20 }}>
          <Btn type="button" $on onClick={() => go(resume.id)}>Carry on with {resume.title}</Btn>
          <Btn type="button" onClick={reset}>Start over</Btn>
        </Row>
      )}

      {chapters.map((c, i) => {
        const done = read.includes(c.id);
        const after = chapters[i + 1];
        return (
          <Chapter key={c.id} id={c.id} tabIndex={-1} aria-labelledby={`${c.id}-title`}>
            <h2 id={`${c.id}-title`}><small>Chapter {i + 1} of {chapters.length}</small>{c.title}</h2>
            {c.ask && <Ask ask={c.ask} picked={answers[c.id]} onPick={(n) => answer(c.id, n)} />}
            <Prose><Text folded={mode === 'simple'}>{c.body}</Text></Prose>
            {[c.play, c.also].filter(Boolean).map((play) => (
              <ThemeProvider key={play.type} theme={benchTheme}>
                <Bench as="div">
                  <h3>{PLAY_TITLES[play.type]}</h3>
                  <div><Play play={play} mode={mode} /></div>
                </Bench>
              </ThemeProvider>
            ))}
            {c.trap && <Note><h3>Where people slip</h3><Prose><Text>{c.trap}</Text></Prose></Note>}
            {c.interview && (
              <Fold key={mode} open={mode === 'interview'}>
                <summary>If you are asked this in an interview</summary>
                <Prose><Text>{c.interview}</Text></Prose>
              </Fold>
            )}
            <Row style={{ marginTop: 28 }}>
              <Btn type="button" $on={!done} aria-pressed={done} onClick={() => { toggleRead(c.id); if (!done) go(after ? after.id : 'recall'); }}>
                {done ? 'Done. Undo' : after ? `Got it. Next: ${after.title}` : 'Got it. Now from memory'}
              </Btn>
            </Row>
          </Chapter>
        );
      })}

      <Chapter id="recall" tabIndex={-1} aria-labelledby="recall-title">
        <h2 id="recall-title"><small>{cards.length} questions</small>From memory</h2>
        <Prose style={{ marginBottom: 22 }}><p>Say the answer out loud before you look. Being unsure for a few seconds is what makes you remember it.</p></Prose>
        <Recall cards={cards} />
      </Chapter>
    </>
  );
};

const GuidePage = ({ slug, mode }) => {
  const [guide, setGuide] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let wanted = true;
    setGuide(null);
    setFailed(false);
    loadGuide[slug]().then((m) => { if (wanted) setGuide(m.default); }).catch(() => { if (wanted) setFailed(true); });
    return () => { wanted = false; };
  }, [slug]);

  if (failed) return <Waiting role="alert">The chapters did not load. Check your connection and reload the page.</Waiting>;
  if (!guide) return <Waiting>Loading the chapters</Waiting>;
  return <GuideBody key={slug} guide={guide} mode={mode} />;
};

export default GuidePage;

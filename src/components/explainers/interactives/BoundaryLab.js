import React, { useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Label, Row, Stack } from './kit';

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch() { this.props.onCatch(); }

  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const Page = styled.div`
  display: grid;
  gap: 10px;
  min-height: 190px;
  align-content: start;
  padding: 14px;
  background: ${({ theme }) => theme.surface};
  font: 520 15px/1.4 var(--font-sans);
  > div { padding: 12px 14px; border: 1px solid ${({ theme }) => theme.border}; }
  > div[data-broken='true'] { border-color: ${({ theme }) => theme.accent}; }
`;

const Weather = ({ broken, onFail, passOn }) => {
  const [, setError] = useState(null);
  if (broken === 'render') throw new Error('Weather broke while rendering');
  const later = () => Promise.reject(new Error('Weather broke in a promise')).catch((e) => {
    if (passOn) setError(() => { throw e; }); else onFail();
  });
  return <div>Weather: 24 degrees {broken === 'async' && <Btn type="button" onClick={later}>Refresh it</Btn>}</div>;
};

const NOTE = {
  simple: 'Break the weather and see how much of the page goes with it. Then move the wall.',
  dev: 'The boundary here is a real one, and the errors are really thrown. Your console will show them.',
  interview: 'With "in a promise", the boundary hears nothing until the error is thrown again from a state update. That one line joins the two nets.',
};

const BoundaryLab = ({ mode = 'simple' }) => {
  const [wall, setWall] = useState('page');
  const [broken, setBroken] = useState(null);
  const [passOn, setPassOn] = useState(false);
  const [round, setRound] = useState(0);
  const [said, setSaid] = useState('Everything works.');

  const start = (change) => { change(); setRound((r) => r + 1); setSaid('Everything works.'); };
  const caught = () => setSaid(wall === 'page' ? 'The wall is around the page, so the page is gone.' : 'Only the weather is gone. The rest still works.');
  const weather = <Weather broken={broken} passOn={passOn} onFail={() => setSaid('The refresh failed and nobody was told. The page looks fine and is out of date.')} />;
  const gone = <div data-broken="true">The weather is not available right now.</div>;

  return (
    <Stack>
      <Row role="group" aria-label="Where the boundary is">
        <span>Boundary around</span>
        <Btn type="button" $on={wall === 'page'} aria-pressed={wall === 'page'} onClick={() => start(() => setWall('page'))}>the whole page</Btn>
        <Btn type="button" $on={wall === 'widget'} aria-pressed={wall === 'widget'} onClick={() => start(() => setWall('widget'))}>the weather only</Btn>
      </Row>
      <Row role="group" aria-label="How the weather breaks">
        <span>The weather breaks</span>
        <Btn type="button" $on={!broken} aria-pressed={!broken} onClick={() => start(() => setBroken(null))}>not at all</Btn>
        <Btn type="button" $on={broken === 'render'} aria-pressed={broken === 'render'} onClick={() => start(() => setBroken('render'))}>while rendering</Btn>
        <Btn type="button" $on={broken === 'async'} aria-pressed={broken === 'async'} onClick={() => start(() => setBroken('async'))}>in a promise</Btn>
      </Row>
      {broken === 'async' && (
        <Row><Btn type="button" $on={passOn} aria-pressed={passOn} onClick={() => start(() => setPassOn(!passOn))}>Pass the error on to React</Btn></Row>
      )}
      <Boundary key={round} onCatch={caught} fallback={<Page><p>Something went wrong.</p></Page>}>
        <Page>
          <div>Your messages: 3 new</div>
          {wall === 'widget' ? <Boundary onCatch={caught} fallback={gone}>{weather}</Boundary> : weather}
          <div>Calendar: lunch at one</div>
        </Page>
      </Boundary>
      <Label aria-live="polite">{said}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default BoundaryLab;

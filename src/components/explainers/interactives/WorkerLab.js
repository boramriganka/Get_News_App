import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Label, Row, Stack } from './kit';

// A real calculation, on the page's own thread, in pieces, or in a real worker.
const count = (from, to) => {
  let primes = 0;
  for (let n = Math.max(2, from); n < to; n += 1) {
    let prime = true;
    for (let d = 2; d * d <= n; d += 1) if (n % d === 0) { prime = false; break; }
    if (prime) primes += 1;
  }
  return primes;
};
const LIMIT = 3000000;
const SOURCE = `const count = (from, to) => {
  let primes = 0;
  for (let n = Math.max(2, from); n < to; n += 1) {
    let prime = true;
    for (let d = 2; d * d <= n; d += 1) if (n % d === 0) { prime = false; break; }
    if (prime) primes += 1;
  }
  return primes;
};
onmessage = (e) => postMessage(count(0, e.data));`;

const Track = styled.div`
  position: relative;
  height: 34px;
  background: ${({ theme }) => theme.surface};
  i { position: absolute; top: 5px; width: 24px; height: 24px; background: #e9b949; }
`;

const NOTE = {
  simple: 'The yellow box moves as long as the page can breathe. Watch it while each version is counting.',
  dev: 'This is your browser, not Node, but the rule is the same: one thread for your code, and it cannot do two things. The longest pause is measured on your device.',
  interview: 'In pieces, the total is longer and the pauses are short. In a worker, the page is free and the total stays about the same, plus the time to start the worker.',
};

const WAYS = [['here', 'on this thread'], ['pieces', 'in small pieces'], ['worker', 'in a worker']];

const WorkerLab = ({ mode = 'simple' }) => {
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useState(null);
  const box = useRef(null);
  const last = useRef(0);
  const gap = useRef(0);
  const alive = useRef(true);
  const worker = useRef(null);

  useEffect(() => {
    alive.current = true;
    let id;
    const tick = (t) => {
      if (last.current) gap.current = Math.max(gap.current, t - last.current);
      last.current = t;
      if (box.current) box.current.style.left = `${50 + 45 * Math.sin(t / 500)}%`;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { alive.current = false; cancelAnimationFrame(id); if (worker.current) worker.current.terminate(); };
  }, []);

  const inPieces = async () => {
    let primes = 0;
    const size = 20000;
    for (let from = 0; from < LIMIT && alive.current; from += size) {
      primes += count(from, Math.min(LIMIT, from + size));
      await new Promise((r) => { setTimeout(r); });
    }
    return primes;
  };
  const inWorker = () => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([SOURCE], { type: 'text/javascript' }));
    const w = new Worker(url);
    worker.current = w;
    w.onmessage = (e) => { w.terminate(); URL.revokeObjectURL(url); resolve(e.data); };
    w.onerror = () => { w.terminate(); URL.revokeObjectURL(url); reject(new Error('worker')); };
    w.postMessage(LIMIT);
  });

  const start = async (way) => {
    setBusy(way);
    setResult(null);
    await new Promise((r) => { setTimeout(r, 80); });
    gap.current = 0;
    const began = performance.now();
    try {
      const primes = way === 'here' ? count(0, LIMIT) : await (way === 'pieces' ? inPieces() : inWorker());
      const took = performance.now() - began;
      await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); });
      if (alive.current) setResult({ way, primes, took: Math.round(took), gap: Math.round(gap.current) });
    } catch {
      if (alive.current) setResult({ failed: true });
    }
    if (alive.current) setBusy(null);
  };

  return (
    <Stack>
      <Row role="group" aria-label="Where to calculate">
        <span>Count the primes below 3 million</span>
        {WAYS.map(([id, label]) => <Btn key={id} type="button" $on={busy === id} disabled={busy !== null} onClick={() => start(id)}>{label}</Btn>)}
      </Row>
      <Track aria-hidden="true"><i ref={box} /></Track>
      <Label aria-live="polite">
        {busy ? 'Counting.' : result === null ? 'Pick one.' : result.failed ? 'Your browser did not allow a worker here.'
          : `${result.primes.toLocaleString('en-US')} primes, ${WAYS.find(([id]) => id === result.way)[1]}, in ${result.took.toLocaleString('en-US')} ms. The page stood still for ${result.gap.toLocaleString('en-US')} ms at the longest.`}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default WorkerLab;

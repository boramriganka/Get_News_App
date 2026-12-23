import { SCENARIOS, run, caption, lineText } from './eventLoopModel';
import { DEPTHS } from './depths';

const order = (name) => run(SCENARIOS[name].program).at(-1).out;

it('prints in the order a real engine would', async () => {
  expect(order('plain')).toEqual(['bread', 'water', 'salt', 'steak']);
  expect(order('busy')).toEqual(['bread', 'water', 'salt', 'steak']);
  expect(order('nested')).toEqual(['bread', 'water', 'salt', 'pepper', 'steak']);

  // the same program, on the engine running this test
  const real = [];
  await new Promise((done) => {
    real.push('bread');
    setTimeout(() => { real.push('steak'); done(); }, 0);
    Promise.resolve().then(() => { real.push('salt'); queueMicrotask(() => real.push('pepper')); });
    real.push('water');
  });
  expect(real).toEqual(order('nested'));
});

it('has words for every state and line at every depth', () => {
  for (const { program } of Object.values(SCENARIOS)) {
    for (const { id } of DEPTHS) {
      program.forEach((step) => expect(lineText(step, id)).toBeTruthy());
      run(program).forEach((state) => {
        expect(caption(state, id)).toMatch(/\w/);
        expect(caption(state, id)).not.toMatch(/undefined|[—–]/);
      });
    }
  }
});

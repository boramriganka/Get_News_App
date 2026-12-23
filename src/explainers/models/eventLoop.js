// A tiny event loop. It runs a real little program and records every state, so
// the figure can be scrubbed in both directions. No React in here: the
// homepage, the explainer, the prerender script and the tests all use it.

const say = (id) => ({ op: 'log', id });

export const SCENARIOS = {
  plain: {
    label: { simple: 'Leave it alone', dev: 'As written', interview: 'As written' },
    program: [say('bread'), { op: 'timeout', id: 'steak' }, { op: 'micro', id: 'salt' }, say('water')],
  },
  busy: {
    label: { simple: 'Keep the cook busy', dev: 'Block the thread', interview: 'Block the thread' },
    program: [say('bread'), { op: 'timeout', id: 'steak' }, { op: 'busy', id: 'potatoes' }, { op: 'micro', id: 'salt' }, say('water')],
  },
  nested: {
    label: { simple: 'Put a note inside a note', dev: 'Nest a microtask', interview: 'Nest a microtask' },
    program: [say('bread'), { op: 'timeout', id: 'steak' }, { op: 'micro', id: 'salt', then: 'pepper' }, say('water')],
  },
};

export const lineText = (step, depth) => {
  if (depth === 'simple') {
    return {
      log: `Put the ${step.id} on the table`,
      timeout: `Put the ${step.id} in the oven`,
      micro: step.then ? `Note: ${step.id}, then ${step.then}` : `Note: add ${step.id}`,
      busy: 'Peel a hundred potatoes',
    }[step.op];
  }
  return {
    log: `log('${step.id}')`,
    timeout: `setTimeout(() => log('${step.id}'), 0)`,
    micro: step.then
      ? `Promise.resolve().then(() => {\n  log('${step.id}')\n  queueMicrotask(() => log('${step.then}'))\n})`
      : `Promise.resolve().then(() => log('${step.id}'))`,
    busy: 'peelPotatoes(100) // slow, synchronous',
  }[step.op];
};

export function run(program) {
  const states = [];
  let now = { line: -1, stack: ['main'], timers: [], micro: [], tasks: [], out: [] };
  const record = (event, id, change = {}) => {
    now = { ...now, ...change };
    states.push({ ...now, event, id });
  };
  const ring = (event) => record(event, now.timers[0], { tasks: [...now.tasks, ...now.timers], timers: [] });

  record('start');
  program.forEach((step, line) => {
    const { op, id } = step;
    if (op === 'log') record('log', id, { line, out: [...now.out, id] });
    if (op === 'timeout') record('timeout', id, { line, timers: [...now.timers, id] });
    if (op === 'micro') record('micro', id, { line, micro: [...now.micro, id] });
    if (op === 'busy') {
      record('busy', id, { line, stack: ['main', id] });
      if (now.timers.length) ring('ringBusy');
      now = { ...now, stack: ['main'] };
    }
  });
  if (now.timers.length) ring('ring');
  record('empty', undefined, { line: -1, stack: [] });

  while (now.micro.length) {
    const [id, ...rest] = now.micro;
    const { then } = program.find((s) => s.op === 'micro' && s.id === id) || {};
    record(then ? 'microNested' : 'microRun', id, {
      micro: then ? [...rest, then] : rest,
      out: [...now.out, id],
    });
  }
  while (now.tasks.length) {
    const [id, ...rest] = now.tasks;
    record('taskRun', id, { tasks: rest, out: [...now.out, id] });
  }
  record('end');
  return states;
}

const Cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const CAPTIONS = {
  start: {
    simple: () => 'The cook starts at the top of the list.',
    dev: () => 'The script starts. Its code runs on the call stack, one line at a time.',
    interview: () => 'The script itself is the first task. It runs to the end before anything queued gets a turn.',
  },
  log: {
    simple: (id) => `${Cap(id)} goes on the table. Quick jobs get done on the spot.`,
    dev: (id) => `log('${id}') runs straight away.`,
    interview: () => 'A synchronous call: pushed, run, popped.',
  },
  timeout: {
    simple: (id) => `The ${id} goes in the oven with a timer. The cook does not stand there and watch it.`,
    dev: () => 'setTimeout hands the callback to the browser and returns at once.',
    interview: () => 'The callback goes to the host environment. 0 ms is the least it will wait, not a promise.',
  },
  micro: {
    simple: (id) => `A sticky note: "${id}". Notes get done before any new order.`,
    dev: () => 'The promise is already resolved, so its callback joins the microtask queue.',
    interview: () => 'A handler on a settled promise is queued as a microtask immediately.',
  },
  busy: {
    simple: () => 'A hundred potatoes. Until they are peeled, nobody else gets anything.',
    dev: () => 'A long loop holds the stack. Clicks, timers and painting all wait.',
    interview: () => 'Long synchronous work blocks the loop: nothing queued can run and the page cannot paint.',
  },
  ringBusy: {
    simple: (id) => `Ding. The ${id} is ready, but the cook is still peeling.`,
    dev: () => 'The timer is up and its callback is queued, but the stack is still busy.',
    interview: () => 'The timer fired on time. The callback is late. This is why setTimeout is not a clock.',
  },
  ring: {
    simple: (id) => `Ding. The ${id} is ready and waits on the counter.`,
    dev: () => 'The timer is up. Its callback joins the task queue.',
    interview: () => 'The timer expires and its callback is queued as a task. Queued is not running.',
  },
  empty: {
    simple: () => 'The list is done. Notes first, then the counter.',
    dev: () => 'The stack is empty. Microtasks go before tasks.',
    interview: () => 'Microtask checkpoint: that queue is emptied completely before the next task.',
  },
  microRun: {
    simple: (id) => `${Cap(id)}. That note is done.`,
    dev: (id) => `The microtask runs and logs '${id}'.`,
    interview: (id) => `'${id}' prints before the timer, even though the timer was set first.`,
  },
  microNested: {
    simple: () => 'This note says to write another note. The new one still goes ahead of the counter.',
    dev: () => 'This microtask queues another. That one also runs before the timer.',
    interview: () => 'New microtasks join the same drain. An endless chain of them would starve every task.',
  },
  taskRun: {
    simple: (id) => `Now the ${id}. It has been ready for a while, but it had to wait its turn.`,
    dev: (id) => `The loop takes one task from the queue: '${id}'.`,
    interview: () => 'One task per turn of the loop, then microtasks are checked again.',
  },
  end: {
    simple: (_, out) => `${Cap(out.join(', '))}. One cook, and nothing burned.`,
    dev: (_, out) => `Logged: ${out.join(', ')}. All on one thread.`,
    interview: (_, out) => `Answer: ${out.join(', ')}. Synchronous code, then microtasks, then tasks.`,
  },
};

export const caption = (state, depth) => CAPTIONS[state.event][depth](state.id, state.out);

export const STATIONS = {
  stack: { simple: 'The cook', dev: 'Call stack', interview: 'Call stack' },
  timers: { simple: 'The oven', dev: 'Timers', interview: 'Host timers' },
  micro: { simple: 'Sticky notes', dev: 'Microtask queue', interview: 'Microtask queue' },
  tasks: { simple: 'The counter', dev: 'Task queue', interview: 'Task queue' },
  out: { simple: 'On the table', dev: 'Console', interview: 'Console' },
};

export const IDEA = {
  simple: {
    title: 'JavaScript is a kitchen with one cook',
    text: 'One cook, one job at a time. So how does the steak get done while the bread goes out? Press play, then try to break it.',
  },
  dev: {
    title: 'One thread, and queues for the rest',
    text: 'Your code runs on a single call stack. Anything slow is handed off, and its callback comes back through a queue.',
  },
  interview: {
    title: 'What does this print, and in what order?',
    text: 'Say your answer out loud first. Then press play and explain why the 0 ms timer comes last.',
  },
};

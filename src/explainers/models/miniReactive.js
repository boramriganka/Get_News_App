// Vue's idea in forty lines: remember who read what, and wake only them.
// Real Vue adds computed values, batching, collections and years of care.

export function createReactivity(log = () => {}) {
  let active = null;
  const readers = new Map(); // key -> Set of effects

  const state = (target) => new Proxy(target, {
    get(obj, key) {
      if (active) {
        if (!readers.has(key)) readers.set(key, new Set());
        readers.get(key).add(active);
        active.deps.add(key);
      }
      return obj[key];
    },
    set(obj, key, value) {
      if (Object.is(obj[key], value)) return true;
      obj[key] = value;
      const woken = [...(readers.get(key) || [])];
      log({ key, woke: woken.map((e) => e.name) });
      woken.forEach((e) => e.run());
      return true;
    },
  });

  const effect = (name, fn) => {
    const e = {
      name,
      deps: new Set(),
      runs: 0,
      run() {
        // Forget last time's reads: what matters is what this run touches.
        e.deps.forEach((key) => readers.get(key).delete(e));
        e.deps.clear();
        const outer = active;
        active = e;
        try { e.value = fn(); } finally { active = outer; }
        e.runs += 1;
      },
    };
    e.run();
    return e;
  };

  return { state, effect };
}

const reactVsVue = {
  slug: 'react-vs-vue-mental-models',
  title: 'React vs Vue: The Mental Models',
  promise: 'React and Vue solve the same problem with different philosophies. Here is what each one asks you to believe.',
  category: 'vue',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'ReactVueCompare',
  sections: [
    {
      type: 'what',
      content: 'React and Vue are both component-based frameworks for building user interfaces. React treats your UI as a pure function of state. Vue treats your UI as a reactive data binding layer. Both produce the same result: components that update when their data changes. The difference is in how you think about and write the code.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'React is like a whiteboard: every time something changes, you describe the entire picture from scratch. You do not erase and redraw yourself (React handles that). You just describe what the board should look like now. Vue is more like a spreadsheet: cells automatically update when the cells they depend on change. You define the relationships once, and Vue handles the updates automatically. Both approaches work. The whiteboard model is more explicit; the spreadsheet model feels more automatic.',
        dev: 'React\'s model: UI = f(state). Component functions are (ideally) pure functions that return JSX describing the UI given the current state. Re-renders are explicit: you call setState or a hook setter. Vue\'s model: the template is a declarative binding to reactive state. When reactive data changes, Vue\'s reactivity system automatically determines which parts of the template need updating and does so. State mutation is the trigger; Vue tracks dependencies at runtime.',
        interview: 'React implements a unidirectional data flow model with manual re-render triggering through the useState/useReducer APIs. Vue implements a reactive programming model using JavaScript Proxies (Vue 3) to intercept reads and writes to reactive state. Vue\'s compiler transforms templates into render functions with built-in optimizations (static hoisting, patch flag hints). React\'s compiler (React Compiler / Forget) applies similar optimizations retroactively. The mental model difference manifests in how each framework handles dependency tracking: explicit deps in React hooks vs automatic tracking in Vue\'s watchEffect.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Knowing both mental models makes you a better developer with either framework. It also helps you make an informed choice for new projects. React\'s explicit model is easier to test and reason about for complex state. Vue\'s reactive model produces less boilerplate for simple state. Understanding the differences helps you understand when the other framework\'s approach might be the right answer, and how to write better code in the one you are using.',
        dev: 'The choice between React and Vue is often a team and ecosystem question, not a technical one. React has a larger ecosystem, more job postings, and better alignment with TypeScript. Vue has a gentler learning curve, better built-in patterns for common UI problems (v-model, directives), and a tighter official ecosystem. Both perform comparably on benchmarks. The mental model difference is more important for your day-to-day experience than any performance or ecosystem consideration.',
        interview: 'Understanding framework mental models signals architectural maturity in an interview. The key insight: React optimizes for correctness and predictability (explicit data flow, no hidden magic). Vue optimizes for developer ergonomics and less boilerplate (reactivity system handles dependency tracking). These are different points on the trade-off curve between explicit control and automatic convenience. Modern frameworks (SolidJS, Svelte) explore further points on this spectrum. Demonstrating that you understand the trade-offs is more impressive than advocating for one over the other.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'In React, you change state by calling a setter function. This tells React to re-run your component function with the new state, producing a new UI description. React compares the old and new descriptions and updates the DOM. In Vue, you modify a reactive variable directly (count++). Vue intercepts that modification via Proxy, notes which parts of the template depend on count, and updates only those parts. You did not tell Vue to update; it figured it out.',
        dev: 'React\'s hooks model: useState returns [value, setter]. Each call to setter schedules a re-render. The component function runs again from top to bottom, producing new JSX. Hook order must be stable (no hooks in conditions) because React tracks hook state by call order. Vue\'s Composition API: ref() wraps a value in a reactive container. Reading .value inside a watchEffect or template adds it to the effect\'s dependency set. Writing .value triggers re-execution of all effects that read it. No explicit setter needed; the Proxy intercepts all reads and writes.',
        interview: 'React\'s fiber reconciler compares previous and next fiber trees. Vue\'s template compiler statically analyzes templates and emits optimized render functions with patch flags indicating which parts can change. Vue 3\'s compiler can hoist static sub-trees and mark dynamic nodes, skipping comparison for static content entirely. React Compiler (released 2024) applies similar static analysis to React components, automatically memoizing values and callbacks to prevent unnecessary re-renders. The compilers are converging on similar optimizations from different starting architectures.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'The comparison above shows the same counter in React and Vue. Both work the same way for the user. In React, you must call setCount explicitly. In Vue, you write count++ and Vue handles the update. For a simple counter, the Vue version feels simpler. For complex state logic that needs to be tested in isolation, the React pattern is often easier to reason about because all state transitions happen through explicit function calls.',
        dev: 'The difference becomes more pronounced with derived state. In React, you use useMemo or just compute inline: const doubled = count * 2. In Vue, you use computed: const doubled = computed(() => count.value * 2). Vue\'s computed is automatically memoized and only recomputes when dependencies change. React\'s useMemo is explicit memoization. For simple cases, React\'s inline computation (without useMemo) is fine. For expensive calculations, both require explicit memoization, just with different syntax.',
        interview: 'The v-model directive in Vue is a compile-time sugar that combines :modelValue prop binding and @update:modelValue event handling. React has no equivalent built-in; two-way binding is implemented manually with value prop + onChange handler. This represents Vue\'s philosophy of providing common patterns as built-in sugar. React\'s philosophy: provide primitives, let the community build patterns. The consequence: Vue has more built-in patterns (v-model, v-for, v-if as directives), React has more ecosystem libraries for specialized patterns (form libraries, state management, animation).',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'A common confusion when switching between them: in React, you cannot mutate state directly. const [arr, setArr] = useState([]); then arr.push(item) does not work. You must setArr([...arr, item]). In Vue, mutation is the intended pattern: reactive arrays are proxied, so arr.push(item) triggers updates automatically. This trips up React developers who try Vue (they write computed setters they do not need) and Vue developers who try React (they mutate state and wonder why nothing updates).',
        dev: 'A subtle cross-framework confusion: Vue\'s ref().value unwrapping rules in templates vs scripts. In script setup, you access count.value. In templates, Vue automatically unwraps refs, so you write just count. This is convenient but creates a mental model mismatch: the same variable behaves differently in two contexts. React\'s model is simpler here: count is count, setCount is setCount, no automatic unwrapping anywhere. The simplicity has a cost: more explicit code. The magic has a cost: more cases to memorize.',
        interview: 'The "reactivity gotchas" in Vue 3 vs Vue 2 are a common interview topic. Vue 3 uses Proxy instead of Object.defineProperty. Proxy intercepts all property accesses on an object, including new properties. This fixes Vue 2\'s limitation where dynamically added properties were not reactive (requiring Vue.set()). However: reactive(obj).newProp = value is now reactive; ref({}).value.newProp = value is also reactive because Proxy covers all property paths. The gotcha: destructuring reactive objects loses reactivity: const { count } = reactive({ count: 0 }) creates a non-reactive copy. Use toRefs() to destructure while preserving reactivity.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'React says: tell me explicitly when something changes, and I will update the UI. Vue says: tell me what your data is, and I will figure out when to update. Both work. React requires more explicit code; Vue requires understanding its reactivity magic. If you are starting out, Vue\'s model often feels more intuitive for simple UIs. If you are building complex, testable state logic, React\'s explicit model is often easier to reason about. Most professional developers learn both eventually, and each one makes you better with the other.',
        dev: 'The practical takeaways: in React, never mutate state directly, always use setters. In Vue, mutation is intended for reactive state, assignment-to-ref-dot-value is the setter. In React, dependency arrays are the escape hatch from the render cycle; get them right or you have stale closures. In Vue, computed and watchEffect automatically track dependencies; the escape hatch is explicit watch() with manual dependency lists when automatic tracking causes performance problems.',
        interview: 'The synthesis: React and Vue represent different points on the explicit-vs-magical spectrum. React maximizes explicitness at the cost of boilerplate. Vue maximizes ergonomics at the cost of hidden behavior. Both converge on similar capabilities: Suspense, streaming SSR, concurrent rendering (React), server-side components (both), compiler-based optimization (both). The interesting frontier is the compiler taking over what developers used to manage manually, which is what React Compiler and Vue\'s compile-time optimizations are doing.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Ryan Carniato (SolidJS creator) has written extensively on the reactivity model spectrum, from React\'s pull-based model to Solid\'s fine-grained push-based model. The Vue 3 RFC for the Composition API explains the design decisions in detail, including why it is additive rather than replacing the Options API. For React, the "Thinking in React" documentation section remains the clearest explanation of the React mental model.',
      links: [
        { label: 'Vue Composition API RFC', url: 'https://github.com/vuejs/rfcs/blob/master/active-rfcs/0013-composition-api.md' },
        { label: 'Thinking in React', url: 'https://react.dev/learn/thinking-in-react' },
      ],
    },
  ],
};

export default reactVsVue;

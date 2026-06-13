const reactReRenders = {
  slug: 'react-re-renders-visualized',
  title: 'React Re-renders, Visualized',
  promise: 'React re-renders are not magic. They are a deterministic consequence of state and props changing. Here is the exact logic.',
  category: 'react',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: true,
  premium: false,
  interactiveId: 'RenderTree',
  sections: [
    {
      type: 'what',
      content: 'A re-render is React running your component function again to produce an updated description of the UI. It happens when state or props change. Understanding when React re-renders, and when it does not, is the key to writing performant React applications.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Think of each React component as a chef who makes one specific dish. When the restaurant gets an order, the head chef (your App component) calls the sous chefs (child components). If only the dessert order changes, ideally only the pastry chef (the dessert component) should run back to the kitchen. But without optimization, the head chef calls all the sous chefs just in case anyone is affected. React.memo and smart state placement are how you tell React: "only call the pastry chef for dessert changes."',
        dev: 'React\'s rendering model: a component re-renders when (1) its state changes via setState or a hook, (2) its parent re-renders (by default), or (3) a context it consumes changes. The key insight is "parent re-renders -> child re-renders" by default, regardless of whether the child\'s props changed. This propagates re-renders down the component tree, which is fine for small trees but problematic for large ones where most components are unaffected by the change.',
        interview: 'React\'s reconciliation algorithm compares the previous and next virtual DOM trees (fiber tree in React 18) to determine the minimal set of DOM operations. Component functions run (re-render) to produce new virtual DOM nodes. The reconciler then diffs the result against the previous output. Re-rendering is cheap; DOM mutation is expensive. The goal is to minimize DOM mutations, but first we should minimize unnecessary re-renders to keep the diffing fast.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Understanding re-renders is what separates a slow React app from a fast one. Every re-render runs code: your component function, the hooks inside it, the JSX transformation. In a large app with hundreds of components, unnecessary re-renders add up. The developer who understands the re-render model can structure state to minimize wasted computation. The developer who does not ends up with sluggish UIs and reaches for useMemo everywhere, often solving symptoms rather than the cause.',
        dev: 'The re-render model is also what makes React predictable. A component\'s output is a pure function of its props and state (ideally). If you know what changed, you can predict exactly which parts of the UI update. This predictability is what makes React apps debuggable. The tricky part is that the "parent re-renders -> child re-renders" default can make performance hard to reason about in complex trees.',
        interview: 'React\'s rendering model is central to performance optimization interviews. The key concepts: (1) render is not the same as commit (render produces the fiber tree; commit applies DOM updates), (2) React 18 introduces concurrent rendering where work can be interrupted and resumed, (3) React.memo prevents re-render only if props are shallowly equal, so object and function props created inline still trigger re-renders, (4) useCallback and useMemo memoize values but add memory overhead and complexity, and should only be used for demonstrably expensive computations or stable callback references passed to memo-wrapped children.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'When you call a state setter (like setCount), React marks that component as "needs updating." On the next render cycle, React calls your component function again. The function runs and returns new JSX. React compares the new JSX to the previous output and updates only the parts of the DOM that changed. But here is the part people miss: React also calls all the child components by default, because they might depend on the changed state through props or context. You can prevent this with React.memo, which tells React to skip re-rendering a child if its props did not change.',
        dev: 'The re-render propagation rule: when a component re-renders, all its descendants re-render unless they are wrapped in React.memo (or are PureComponent in class components). React.memo does a shallow prop comparison by default. This means: if a prop is a primitive (number, string, boolean), reference equality works. If a prop is an object or function created inline in the parent render, it is a new reference every render, and React.memo will not help. Fix: lift the object/function creation out of the render (to module scope, or use useMemo/useCallback).',
        interview: 'React Fiber\'s work loop processes units of work (fiber nodes) in priority order. In concurrent mode, the scheduler can pause rendering to handle higher-priority events (user input). useTransition and useDeferredValue mark state updates as lower priority, allowing React to interrupt them and keep the UI responsive. Key optimization techniques: (1) state colocation (move state as close to where it is used as possible to avoid propagating re-renders up), (2) component composition (pass children as JSX to avoid re-rendering parent when children\'s props change), (3) Context splitting (separate frequently-changing state into a different context from infrequently-changing state).',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'The visualization above shows a component tree. In step 2, a button in Counter is clicked, but the state is in App via prop drilling. All components re-render, even Header and Footer which have nothing to do with the counter. In step 3, Counter owns its own state, so only Counter re-renders. Same result on screen, dramatically less work. This is state colocation: keep state as close to where it is used as possible.',
        dev: 'A real-world version: a data table component that re-renders the entire table when any row is selected. The fix is to not pass the full selected set to every row. Instead, each row component receives only its own data and a callback to select itself, plus a boolean isSelected prop. With React.memo wrapping the row component, only the row whose isSelected changed re-renders. The rest are skipped. This scales O(1) with table size for selection changes, instead of O(n).',
        interview: 'Profiling re-renders: use the React DevTools Profiler to record renders and identify which components render, how often, and why. Common findings: (1) Context consumers re-rendering on every context value change, even when the consumed value did not change, (2) parent components passing new object references as props on every render, (3) list items without keys causing full list re-renders instead of targeted updates. The Profiler shows "why did this render?" for each component: state change, props change, context change, or parent render.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'Re-rendering does not mean the DOM updates. React re-renders produce a new virtual DOM description, which React then compares to the previous description. If nothing changed in the actual DOM structure or values, no DOM update happens. The re-render was "wasted" computation, but it produced no visible change. This is why re-renders matter primarily in components with expensive computations, not in simple display components. A simple component that re-renders 100 times per second but only produces two lines of JSX is usually not a problem.',
        dev: 'The useMemo/useCallback trap: many developers reach for these hooks at the first sign of a performance issue, wrapping every value and callback in memoization. This often does not help and sometimes hurts. useMemo has overhead: it runs a comparison on every render. If the computation it prevents is cheaper than the comparison, you gain nothing. The correct approach: profile first, optimize based on measurements, not assumptions. The most impactful optimizations are almost always structural: state colocation and React.memo on genuinely expensive components.',
        interview: 'A common interview confusion: React.memo prevents the component function from running, but not the reconciler from checking whether to run it. The shallow comparison in React.memo itself has a cost. Additionally, React.memo only helps if the component would otherwise re-render unnecessarily due to parent renders. If the component re-renders because its own state changes, React.memo does nothing. The tool is specifically for preventing re-renders caused by parent re-rendering when props have not changed.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'React re-renders happen when state or props change. By default, a parent re-rendering causes all its children to re-render. You can prevent this with React.memo and smart state placement. The two most powerful optimization strategies are: (1) put state as close as possible to where it is actually used, and (2) wrap genuinely expensive components in React.memo and ensure their props are stable references. Start with understanding the model before reaching for optimization tools.',
        dev: 'The re-render mental model: state change -> component re-renders -> all descendants re-render (unless memo). Three tools to control this: (1) colocate state to minimize the re-render blast radius, (2) React.memo to bail out of re-rendering if props are unchanged, (3) useCallback/useMemo to produce stable references for memo-wrapped children. Profile before optimizing. Premature memoization adds complexity without benefit.',
        interview: 'Re-render optimization is about minimizing the work React does for each state change. The decision tree: Can state be colocated to a smaller subtree? If yes, move it. After colocation, is re-rendering still too broad? Wrap the expensive component with React.memo. Is React.memo not helping because props are new object references? Use useCallback or useMemo to stabilize them. Is context causing broad re-renders? Split the context. Profile at each step to confirm the optimization actually helped.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Dan Abramov\'s "Before You memo()" article makes the case that structural changes (like composition) are more effective than memoization for solving most re-render problems. The React documentation\'s "Preserving and Resetting State" section explains how component identity in the tree affects when state is preserved or reset. For concurrent mode internals, the React 18 working group notes explain how Suspense, transitions, and concurrent features interact with the rendering model.',
      links: [
        { label: 'Before You memo() by Dan Abramov', url: 'https://overreacted.io/before-you-memo/' },
        { label: 'React Compiler docs', url: 'https://react.dev/learn/react-compiler' },
      ],
    },
  ],
};

export default reactReRenders;

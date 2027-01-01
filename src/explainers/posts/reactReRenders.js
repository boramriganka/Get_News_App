const reactReRenders = {
  slug: 'react-re-renders-visualized',
  title: "Why React Re-renders",
  promise: "State changed, or a parent rendered. What runs again, what does not, and when to care.",
  category: 'react',
  publishedAt: '2026-06-01',
  featured: true,
  interactiveId: 'RenderTree',
  sections: [
    {
      type: 'what',
      content: "When something changes, React runs your component again to see what the page should look like now. That’s a re-render. It’s normal and usually fast. It only becomes a problem when a small change makes a big part of the page run again.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Think of a family tree. When a parent runs again, all the children do too, and their children. It doesn’t matter whether anything changed for them. So the higher up a change happens, the more has to run.",
        dev: "Two things start it: state that changes in the component, or in any of its parents. A changed context does it as well. The simplest cure is to move state down, to the component that needs it:\n\n```\nfunction Page() {\n  return <><Counter /><BigTable /></>;   // the count lives in Counter\n}\n```\n\nNow a click on the counter leaves the table alone.",
        interview: "`React.memo` skips a child if its props are the same by reference. An object or function created during the render is new every time, so it defeats that. Passing expensive parts as `children` also works, because they were created further up and keep their identity.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, click the counter with the state at the top, and then with the state moved down. The result on the page is the same. The amount of work isn’t.",
        dev: "Selecting one row makes a table of a thousand rows slow. Give each row only its own data and `isSelected`, and wrap it in `memo`. Two rows run again and the others don’t.",
        interview: "\"How would you find out?\" Measure first. The React profiler shows what ran and why. Then move state, then split components, and use memo last.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Running again doesn’t mean that the page is redrawn. React compares the old result with the new one and only touches what’s different.",
        dev: "Don’t put `memo` and `useCallback` everywhere. They cost something too, and they make the code harder to read. Most re-renders don’t matter.",
        interview: "\"Props changed\" isn’t what makes a child render. Its parent rendered. Changed props only matter once there’s a `memo`.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Keep changing things close to where they’re used.",
        dev: "Measure, move the state down, and only then think about memo.",
        interview: "State, parents and context cause renders. References decide whether memo helps.",
      },
    },
  ],
};

export default reactReRenders;

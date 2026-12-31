const whereState = {
  slug: 'where-to-keep-state',
  title: "Where You Keep State Decides What Runs",
  promise: "Opening a menu should not redraw a chart. Moving one line of code usually fixes it, before memo comes into it.",
  category: 'react',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'StatePlaceLab',
  sections: [
    {
      type: 'what',
      content: "When a piece of state changes, React runs the component that owns it again, and by default everything that component renders. So where the state lives decides how much work each change causes. [Why React re-renders](/explained/react-re-renders-visualized) explains the rule. This is about using it.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A light switch in the hall that turns on every lamp in the house works. It is just in the wrong place. You do not need better lamps. You need the switch in the room it belongs to.",
        dev: "Think of state as the top of a blast radius that points down. Everything beneath it is hit, unless something stops it. Move the state down and the radius shrinks.",
        interview: "There are three tools, in order of preference: put state lower, pass finished elements through, and only then compare props with `memo`. The first two remove work. The third adds a check in the hope of skipping work.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It is the difference between an app that answers when you type and one that feels sticky, with the same components in both.",
        dev: "`memo` is easy to add and easy to break. Someone passes a new object a month later, nothing fails, and the page is slow again. Structure does not wear off like that.",
        interview: "Candidates often go straight to `useMemo`. Starting with \"who owns this state, and who really needs it?\" is a better opening, and frequently the end of the matter.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Find the smallest part of the page that cares about the thing that changes, and keep it there. If only the menu needs to know whether it is open, the menu should hold that, not the page.",
        dev: "When the state has to wrap something heavy, pass the heavy part in:\n\n```\nfunction Page() {\n  return <Shell><Chart /></Shell>;\n}\nfunction Shell({ children }) {\n  const [open, setOpen] = useState(false);\n  return <div>…{children}</div>;\n}\n```\n\n`Page` creates the `<Chart />` element. When `Shell` runs again, `children` is the very same object, and React skips it.",
        interview: "React can stop early when the element it gets is identical to the last one, with no change in context or state below. That is why `children` works: the reference is unchanged because its creator did not run. `memo` replaces the identity check with a shallow comparison of props, so one inline object or function defeats it.\n\nContext goes past all of this. Every component that reads a context runs again when its value changes, `memo` or not. Keep the value stable and split what changes often from what does not.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Open and close the menu in the demo. With the state at the top, Chart runs every time. Moved down, or passed in, it runs once and then never again.",
        dev: "The last option is worth a look. The chart is wrapped in `memo`, and it still runs each time, because it is given `{ color: 'red' }` written inline. That is a new object on each run, and React compares by identity.",
        interview: "The counts are real: each box counts its own calls in this page. To find the same thing in your app, record with the React Profiler and turn on \"record why each component rendered\".",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Running again is not the same as redrawing. React may run the chart's code and find nothing to change on the page. It is still time spent.",
        dev: "A custom hook is not a wall. State inside `useMenu()` belongs to whichever component calls it, and that component runs again even if it ignores the value.",
        interview: "The React Compiler adds much of this memoization for you, and it is worth using. It does not decide where your state should live, so a context that changes on every keystroke still wakes up all its readers.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Keep each piece of state as close as you can to the thing that uses it.",
        dev: "Move it down, pass it through, and only then memo. If you do use memo, check that the props really are stable.",
        interview: "State placement sets the work, element identity sets what is skipped, and memo is a comparison you have to keep true.",
      },
    },
    {
      type: 'deeperDive',
      content: "The same rules decide whether state survives at all. [How React decides what to change](/explained/react-reconciliation-fiber) has that half, with keys.",
      links: [
        { label: "React: Choosing the state structure", url: 'https://react.dev/learn/choosing-the-state-structure' },
        { label: "React: memo", url: 'https://react.dev/reference/react/memo' },
      ],
    },
  ],
};

export default whereState;

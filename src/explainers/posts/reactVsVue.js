const reactVsVue = {
  slug: 'react-vs-vue-mental-models',
  title: "React and Vue Think Differently",
  promise: "React runs your component again. Vue watches what you read. Most other differences follow from that.",
  category: 'vue',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'ReactVueCompare',
  sections: [
    {
      type: 'what',
      content: "React and Vue build the same kinds of pages. They differ in one basic question: when something changes, how does the framework find out what to update? If you know that, most of the other differences make sense.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "React asks everybody. Something has changed, so it runs the component again and looks at what’s different. Vue takes notes. It remembers who read which value, and when that value changes it tells exactly those.",
        dev: "The same counter in both:\n\n```\n// React                                // Vue\nconst [n, setN] = useState(0);          const n = ref(0);\nconst double = n * 2;                   const double = computed(() => n.value * 2);\nsetN(n + 1);                            n.value++;\n```\n\nA React component runs from top to bottom every time. A Vue setup function runs once.",
        interview: "It follows that React needs stable hook order, dependency lists and sometimes memoisation, since everything is created again on each render. Vue tracks dependencies through proxies, so it needs none of that. In return, you can lose the tracking when you copy a value out of its object.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "You have a list and add an item. In Vue you add it, and the page shows it. In React you make a new list with the item in it, because React notices a new list and not a changed one.",
        dev: "`items.push(x)` is right in Vue and a silent bug in React. People who switch make exactly this mistake, in both directions.",
        interview: "Which one is faster? For most pages you won’t notice a difference. Vue avoids unnecessary work by itself, and React gives you the tools to do it. What the team knows matters more.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Neither one is for beginners and neither one is for professionals. Large products are built with both.",
        dev: "Hooks and the Composition API look alike and behave differently. A hook runs on every render, a setup function once.",
        interview: "\"React has a virtual DOM and Vue doesn’t\" is wrong. Both use one. The difference is how they decide which component has to run.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "React runs things again. Vue keeps track.",
        dev: "Replace values in React. Change them in Vue.",
        interview: "Start from how each one detects a change, and derive the rest.",
      },
    },
  ],
};

export default reactVsVue;

const vueReactivityInternals = {
  slug: 'vue-reactivity-internals',
  title: "How Vue Knows What Changed",
  promise: "You never tell Vue what depends on what. It watches what your code reads, and that turns out to be enough.",
  category: 'vue',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'ReactivityLab',
  sections: [
    {
      type: 'what',
      content: "In Vue you change a value and the right parts of the page update. There is no list of dependencies to maintain. Vue wraps your data so that it notices every read and every write. While a piece of code runs, Vue notes what it reads. When one of those things changes, Vue runs that code again.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Imagine a librarian who writes down who borrowed which book. When a book gets a new edition, she writes to exactly those people. Nobody signed up for updates. Borrowing the book was the sign-up.",
        dev: "It is publish and subscribe where the subscribing happens by accident. Reading `cart.price` inside a render subscribes that render to `price`. Writing it publishes. You never call either one yourself.",
        interview: "Describe a graph with two kinds of nodes: properties, and the functions that read them. Reading adds an edge, writing follows the edges, and each run of a function redraws its own.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "You cannot forget to update something, because you never had to remember. And Vue does not redo the whole page to find one changed number.",
        dev: "It removes a chore React leaves to you. There is no dependency array to get wrong, and much less need for memoization, because a component only runs again when something it read has changed. [React and Vue think differently](/explained/react-vs-vue-mental-models) compares the two.",
        interview: "The cost is moved, not removed. Every read goes through a Proxy, and the graph takes memory. In return, an update costs about as much as the number of things that depend on it, not the size of the tree.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Vue puts a thin wrapper around your object. When code reads through the wrapper, Vue notes who is asking. When something is changed through the wrapper, Vue looks up who asked and runs them again.",
        dev: "The core fits in a few lines:\n\n```\nlet active = null;\nconst readers = {};\n\nconst reactive = (obj) => new Proxy(obj, {\n  get(o, key) {\n    if (active) (readers[key] ??= new Set()).add(active);\n    return o[key];\n  },\n  set(o, key, value) {\n    o[key] = value;\n    readers[key]?.forEach((run) => run());\n    return true;\n  },\n});\n```\n\nA component's render is one of those functions. So is every `computed` and `watch`. Vue adds batching: changes made together lead to one update, in a microtask.",
        interview: "`track` records the active effect against a target and key, `trigger` finds the effects for a key and queues them. A `computed` is lazy: when a source changes it is only marked as possibly out of date, and it recalculates when next read. Ten readers cause one calculation, and no readers cause none.\n\nThe data structures changed in Vue 3.5. Sets and dirty flags gave way to linked lists and version numbers, mainly to save memory. The behavior described here is the same, but say which version you mean if you go into detail.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, change the price: the total and the price tag run, the heading does not. Now hide the total and change the price again. The total stays quiet, because it no longer looks at the price.",
        dev: "That last step is the one to remember. The total is a function with an `if` in it:\n\n```\nshowTotal ? price * qty : 'hidden'\n```\n\nWhile hidden, it reads only `showTotal`, so that is its whole dependency list. Show it again and the other two come back. The list belongs to the last run, not to the source code.",
        interview: "Trace a change out loud. `price` is written. Its readers are the computed total and the price tag. The computed is marked stale and passes the news to whatever read it. In the next microtask the queued renders run, the first read of `total` recalculates it, and the DOM is patched. The heading was never on the list.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "If you copy a value out, the copy is only a copy. Vue can see you use the wrapper. It cannot see what you do with a number after you have taken it.",
        dev: "So destructuring breaks the link:\n\n```\nconst state = reactive({ count: 0 });\nconst { count } = state;           // a plain 0\nconst { count: c } = toRefs(state); // still connected\n```\n\nThe exception is `defineProps` in `<script setup>`: since Vue 3.5 the compiler keeps destructured props reactive.",
        interview: "Know where refs unwrap. A top-level ref in a template needs no `.value`, and neither does a ref stored as a property of a reactive object. A ref inside a reactive array or Map does. Also, Vue is precise to the component, not the DOM node: when a template's dependency changes, that component's whole render function runs, with compiler hints to skip the static parts.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Vue remembers what you looked at. Keep looking through the wrapper and it keeps you up to date.",
        dev: "When something will not update, look for the place where the value left the reactive object: a destructure, a copy, or a variable you replaced and did not mutate.",
        interview: "Dependencies are collected at run time and rebuilt every run. Computeds are lazy and cached. Updates are batched. Everything is an effect with a different idea of when to run.",
      },
    },
    {
      type: 'deeperDive',
      content: "Vue's own guide builds a small version of this and is worth following with an editor open. After that, the reactivity package can be used without the rest of Vue, which makes it pleasant to experiment with. The demo above runs on a forty-line version in this site's source.",
      links: [
        { label: "Vue: Reactivity in Depth", url: 'https://vuejs.org/guide/extras/reactivity-in-depth.html' },
        { label: "The @vue/reactivity package", url: 'https://github.com/vuejs/core/tree/main/packages/reactivity' },
      ],
    },
  ],
};

export default vueReactivityInternals;

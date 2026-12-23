const reactReconciliationFiber = {
  slug: 'react-reconciliation-fiber',
  title: "How React Decides What to Change",
  promise: "React compares what you returned last time with what you returned this time. Two simple rules do most of the work, and one of them is up to you.",
  category: 'react',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'KeysLab',
  sections: [
    {
      type: 'what',
      content: "When state changes, React calls your component again and gets a new description of the page. It compares that with the previous description and changes only what differs. The comparison is called reconciliation. Fiber is the name of the engine that does it: it keeps track of the work in small pieces, so React can stop partway and come back.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You are updating a seating chart. You could clear the room and seat everyone again, or you could compare the old chart with the new one and move the few people who changed places. React does the second. It works much better if the guests have name cards.",
        dev: "It resembles a diff between two versions of a file, with shortcuts. React does not search for the smallest possible edit. It compares position by position, gives up on a subtree when the type changes, and trusts your keys to say which list items are the same.",
        interview: "Keep three things apart. Elements are the description your component returns. Reconciliation is comparing two descriptions. Fiber is the data structure and scheduler that lets that comparison be paused.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "You get to describe the page as it should be, not the steps to get there. And because React keeps the parts that did not change, the text you typed and the box you scrolled stay as they were.",
        dev: "It explains bugs that otherwise look random. State disappears because a wrapper changed from `div` to `section`. A note jumps to the wrong row because the key was an index. Both follow directly from how the comparison works.",
        interview: "Comparing two arbitrary trees optimally takes roughly cubic time. React uses rules that make it linear and accepts that it will sometimes do more work than needed. Fiber addresses a different problem: a long render used to block typing, because a recursive walk cannot be paused.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "React looks at each spot on the page. If the same kind of thing is there, it keeps it and updates the details. If a different kind of thing is there, it throws the old one away and builds a new one. For lists it asks for a name tag, called a key, so it can tell who is who.",
        dev: "There are two rules. A different element type at the same position means the old subtree is unmounted, along with its state. Children of a list are matched by `key`, or by position if there is none.\n\nThe work happens in two phases. The render phase calls your components and works out the changes, touching nothing on the page. The commit phase applies them in one go. React may run the render phase more than once, so it has to be free of side effects.",
        interview: "React keeps two trees of fibers, the current one and a work-in-progress copy. Each fiber points to its child, sibling and parent, so the walk is a loop over linked nodes and not a recursion on the call stack. That is what makes it possible to stop between nodes.\n\nChanges are recorded as flags on the fibers. Commit walks the flagged subtrees, mutates the DOM synchronously, then the work-in-progress tree becomes current. Not every update is interruptible: a click handler's `setState` normally renders straight through, while work inside `startTransition` can be paused or thrown away.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, Rice has a note. With the position as the key, add Eggs to the top and the note is now next to Milk. React thinks row two is still row two. Switch to `item.id` and the note stays with Rice.",
        dev: "The node numbers in the demo show what happened. With `key={index}`, adding to the top creates the new DOM node at the bottom and rewrites the text in every other row. With `key={item.id}`, the new node is at the top and the others are left alone.\n\n```\n{items.map((item) => (\n  <Row key={item.id} item={item} />\n))}\n```",
        interview: "A good follow-up: does moving the last item to the front cost one DOM move? Not in React. It walks the new list and moves any node whose old position is behind the furthest one it has passed, so [A, B, C] to [C, A, B] keeps C in place and moves A and B. The result is right, but it is not the smallest set of operations. That is the trade the heuristic makes.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "Rendering again does not mean the page was rebuilt. It means React asked the question again. Often the answer is that nothing changed. [Why React re-renders](/explained/react-re-renders-visualized) covers that half of the story.",
        dev: "The virtual DOM is not faster than the DOM. It is extra work, done so you can write simple code. A random key such as `Math.random()` is worse than an index: every row is new on every render, so nothing is ever kept.",
        interview: "Older articles describe an effect list that commit walks through. Recent versions of React dropped it and use flags that bubble up the tree. If you mention it, mention that. And do not claim React finds the minimal set of DOM changes. It finds a reasonable one quickly.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Give list items a name that belongs to the item, not to its place in the line.",
        dev: "Same type and same position means state is kept. Different type or different key means it starts over. You can use that on purpose: change a component's `key` to reset it.",
        interview: "Linear comparison by type and key, a pausable render phase, an unpausable commit. Everything else, including why render must be pure, follows from those.",
      },
    },
    {
      type: 'deeperDive',
      content: "The React docs on preserving and resetting state cover the rules you use every day. Andrew Clark's notes on Fiber explain why the rewrite happened. They are from 2016, so read them for the reasoning and not for current internals.",
      links: [
        { label: "React docs: Preserving and Resetting State", url: 'https://react.dev/learn/preserving-and-resetting-state' },
        { label: "React docs: Render and Commit", url: 'https://react.dev/learn/render-and-commit' },
        { label: "Andrew Clark: React Fiber Architecture", url: 'https://github.com/acdlite/react-fiber-architecture' },
      ],
    },
  ],
};

export default reactReconciliationFiber;

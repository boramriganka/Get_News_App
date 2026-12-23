const closuresAndScope = {
  slug: 'closures-and-scope',
  title: "Why Functions Remember",
  promise: "A function keeps hold of the variables it was written next to, even after the code around it has finished. That is all a closure is.",
  category: 'javascript',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'ClosureLab',
  sections: [
    {
      type: 'what',
      content: "A closure is a function together with the variables that were around it when it was created. In JavaScript every function works this way. You notice it when the function outlives the place it came from: the outer code has returned, yet the inner function can still read and change those variables.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Think of a tea stall that keeps your tab on a slip of paper. You leave, come back the next day, and your total is still there, because the stall owner kept the slip. Another customer has another slip. A closure is a function that kept its slip.",
        dev: "Think of an object with one method and a private field. `makeCounter()` returns a function, and `count` is the field only that function can reach. You did not write a class, but you got the same thing: state plus the code allowed to touch it.",
        interview: "Say this first: a closure is a function plus a reference to the environment it was defined in. Then add the part people miss. It is a reference to the variables, not a copy of their values.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It lets a function have a memory of its own. A button can remember which row it belongs to. A counter can keep its count where nothing else can reset it by accident.",
        dev: "You use closures whether or not you name them. An event handler that knows its item id, a debounce that holds a timer, a React callback that sees this render's props: all of them are functions reading variables from where they were written.",
        interview: "Two practical reasons. Closures give you privacy without classes, and they decide how long things stay in memory. Anything a reachable closure can see cannot be collected, which is why a forgotten event listener can keep a large object alive.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "When JavaScript needs a variable, it looks in the function that is running. If the name is not there, it looks in the code around that function, then further out. What counts as \"around\" is where the function was written, not where it was called from.",
        dev: "Creating a function stores a link to the current scope. Calling it creates a new scope whose parent is that stored link, and names are looked up by walking the chain.\n\n```\nfunction makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst a = makeCounter();\nconst b = makeCounter();\na(); a(); // 2\nb();      // 1\n```\n\nEach call to `makeCounter` makes a new `count`, so `a` and `b` never meet.",
        interview: "Every function object has an internal `[[Environment]]` slot pointing at the environment record where it was created. A call creates a new record whose outer reference is that slot, and identifiers resolve outward from there.\n\nFor `for (let ...)`, the spec copies the loop variable into a fresh environment for each iteration and then runs the increment in the new one. With `var` there is one binding for the whole function.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo above, a loop makes three functions. With `var`, all three answer 3. They share one variable, and the loop had already finished counting when you asked. With `let`, they answer 0, 1 and 2, because each has its own.",
        dev: "The version you will meet at work is the stale closure in React:\n\n```\nuseEffect(() => {\n  const id = setInterval(() => setCount(count + 1), 1000);\n  return () => clearInterval(id);\n}, []);\n```\n\nThe interval was created in the first render, so it reads that render's `count` forever and the counter sticks at 1. Use `setCount((c) => c + 1)`, which does not need the captured value.",
        interview: "The usual question: what does this print?\n\n```\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}\n```\n\n3, 3, 3. The timers run after the loop ends (see [how the event loop works](/explained/javascript-event-loop)) and all read the same `i`. Change `var` to `let` and you get 0, 1, 2. Before `let`, people wrapped the body in a function call to get a new scope each time.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "People expect the function to remember the value from when it was made. It remembers the variable. If the variable changes later, the function sees the change.",
        dev: "Closures and `this` are separate systems. Variables come from where a function was written. [`this`](/explained/javascript-this-keyword) comes from how it was called, except in arrow functions, which take `this` from the surrounding code as if it were a variable.",
        interview: "Be careful with \"a closure only keeps the variables it uses\". Engines do drop variables that no inner function mentions, but functions created in the same scope usually share one environment. If one of them uses a large array, the array can stay alive because of a different function that is still reachable.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Where you write a function decides what it can see, for as long as it exists.",
        dev: "When a value is out of date, ask which variable the function captured and when. When memory grows, ask which long-lived function can still see the big object.",
        interview: "A function plus its defining environment. It captures bindings, not values. It keeps what it captures alive. If you can explain the `var` loop with those three sentences, you have it.",
      },
    },
    {
      type: 'deeperDive',
      content: "MDN's page is the best next read, with more examples of private state. The specification's section on environment records is dense but short, and it settles arguments about what the loop does.",
      links: [
        { label: "MDN: Closures", url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures' },
        { label: "ECMAScript specification: Environment Records", url: 'https://tc39.es/ecma262/#sec-environment-records' },
      ],
    },
  ],
};

export default closuresAndScope;

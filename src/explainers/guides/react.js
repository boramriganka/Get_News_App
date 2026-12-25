/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/10-react.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "react-from-the-inside",
  "title": "React From the Inside",
  "category": "react",
  "promise": "Fifteen chapters on what React is really doing: why things run, what gets kept, when effects fire, and what to do when it goes wrong. Guess first, then find out.",
  "chapters": [
    {
      "id": "what-makes-a-component-run",
      "title": "What makes a component run",
      "ask": {
        "q": "A parent re-renders. A child inside it takes no props at all. What does the child do?",
        "options": [
          "Nothing. It has no props, so nothing about it changed",
          "It runs only if it has state",
          "It runs again too"
        ],
        "answer": 2,
        "why": "React does not look at props to decide this. The parent ran, so everything the parent renders runs as well, unless something specific stops it."
      },
      "body": "Picture a modal on a busy dashboard. You click \"Open\" and there is a pause before it appears. The modal is tiny. So what was slow?\n\nEverything else was. The `isOpen` flag was stored at the top of the page, and changing it ran the whole page again: the table, the chart, the sidebar. The modal waited in line behind them.\n\nHere is the rule that explains it. Exactly one thing starts a render after the first one: a state update. A component calls its setter, React runs that component's function again, and then it runs the functions of everything that component renders, all the way down. Changes in a context value and in an external store arrive the same way, as an update to whichever component is listening.\n\nRenders only travel downwards. A parent never runs because its child did, and neither does a sibling. So the place where a piece of state lives is the top of the area that will run.\n\nThis is where the most common myth about React comes from. People say \"a component re-renders when its props change\". Look at what really happens: props are created by the parent, during the parent's render. If the props are new, the parent must have run, and that alone is enough. Without `memo`, React never even compares them.\n\n```\nfunction Page() {\n  const [open, setOpen] = useState(false);   // the top of the blast radius\n  return (\n    <>\n      <button onClick={() => setOpen(true)}>Open</button>\n      {open && <Modal onClose={() => setOpen(false)} />}\n      <SlowTable />   {/* takes nothing from Page, runs every time anyway */}\n    </>\n  );\n}\n```\n\nOne more thing before you worry: running is not the same as redrawing. React calls your function, gets a description of the page, compares it with the last one, and touches the real page only where they differ. A component that runs and produces the same output costs you the time of running it. Usually that is nothing. In a big enough tree it is everything.",
      "trap": "A custom hook is not a wall. If `useWindowSize()` keeps state inside, that state belongs to the component that called the hook. It runs on every resize, even if it throws the returned value away, and even if the hook is buried three hooks deep. Hooks hide state. They do not contain it.",
      "interview": "Say it in two sentences. \"A state update starts every re-render, and it flows down to all descendants. Props only matter once memo is involved, because without it React does not compare them.\" Then offer the consequence: the first fix for a slow render is moving the state, not memoizing the child.",
      "play": {
        "type": "sort",
        "prompt": "Which of these can start a new render?",
        "buckets": [
          "Starts one",
          "Does not"
        ],
        "items": [
          [
            "Calling a state setter with a new value",
            0,
            "The one true starting point."
          ],
          [
            "Changing a plain variable, `count = 5`",
            1,
            "React has no idea it happened. The screen stays as it was."
          ],
          [
            "Writing to `ref.current`",
            1,
            "Refs are for values React should not react to."
          ],
          [
            "A context value changing",
            0,
            "For every component that reads that context."
          ],
          [
            "Editing a prop object in place",
            1,
            "Nothing is told. The change appears only if something else causes a render."
          ],
          [
            "Calling a setter with the value it already has",
            1,
            "React compares with `Object.is` and stops. It may run the component once more to be sure, and then leaves its children alone."
          ]
        ]
      },
      "cards": [
        [
          "What starts a re-render?",
          "A state update. Context and external stores count, because they update the components that listen to them."
        ],
        [
          "Do changed props cause a re-render?",
          "Not by themselves. Without `memo`, a child runs because its parent ran, whatever its props are."
        ],
        [
          "Which direction do renders travel?",
          "Only down, from the component whose state changed to everything it renders."
        ]
      ]
    },
    {
      "id": "move-the-state-not-the-mountain",
      "title": "Move the state, not the mountain",
      "ask": {
        "q": "Opening a menu makes a heavy chart run again. What is the first thing to try?",
        "options": [
          "Put the menu's state in a small component of its own",
          "Wrap the menu handler in `useCallback`",
          "Wrap the chart in `memo`"
        ],
        "answer": 0,
        "why": "If the chart is not underneath the state, it never enters the picture. There is nothing to compare and nothing to keep stable."
      },
      "body": "Once you know that renders fall downwards from the state, the cheapest fix is obvious. Lower the state.\n\nTake the button and the modal, together with the flag they share, and put them in one small component. Now the flag changes and only that component runs. The slow table did not get faster. It simply is not involved any more. This is often called moving state down, and it needs no special API.\n\nSometimes you cannot, because the state has to wrap the heavy part. A scroll container is the classic case. It tracks its scroll position in state, and the whole page is inside it. You cannot put the state beneath the page if the page is what scrolls.\n\nThere is a second move for that. Let the component that owns the state receive the heavy part from outside, as `children`:\n\n```\nfunction Scroller({ children }) {\n  const [top, setTop] = useState(0);\n  return (\n    <div onScroll={(e) => setTop(e.currentTarget.scrollTop)}>\n      <Progress at={top} />\n      {children}\n    </div>\n  );\n}\n\nfunction Page() {\n  return <Scroller><SlowTable /></Scroller>;\n}\n```\n\nOn every scroll, `Scroller` runs. `SlowTable` does not. That looks like it breaks the rule from the last chapter, since the table is inside the scroller. The next chapter explains why it does not. For now, notice who wrote `<SlowTable />`. It was `Page`, and `Page` did not run.\n\nIn the demo below, five little apps differ only in where the menu's state lives. The counters are real.",
      "trap": "People split a component into pieces and expect it to help. It does not matter how many files you have. What matters is whether the heavy part is still underneath the state.",
      "interview": "When asked to fix a slow component, ask where the state is and who really needs it before you mention `useMemo`. Then go in order: move the state down, pass the heavy part through as children, and only after that reach for `memo`. The first two remove work. The third tries to skip it and has to be kept true by everyone who edits the file later.",
      "play": {
        "type": "lab",
        "lab": "StatePlaceLab"
      },
      "cards": [
        [
          "State wraps something heavy and cannot move down. What now?",
          "Pass the heavy part in as `children` or another prop. It is created by a parent that does not run, so React skips it."
        ],
        [
          "Why prefer moving state over `memo`?",
          "Moving it removes the work for good. `memo` depends on every prop staying stable, which the next edit can break without anyone noticing."
        ]
      ]
    },
    {
      "id": "components-elements-and-the-sleight-of-hand",
      "title": "Components, elements, and the sleight of hand",
      "ask": {
        "q": "`const footer = <Footer />;` has just run. Has `Footer` rendered?",
        "options": [
          "Yes, writing JSX renders the component",
          "Only in development",
          "No, this only created an object that mentions it"
        ],
        "answer": 2,
        "why": "JSX makes a description. `Footer` runs later, and only if that description ends up in something React renders."
      },
      "body": "Two words that sound alike explain most of React.\n\nA component is a function. `Footer` is a component. An element is a plain object that says \"I would like a `Footer` here, with these props\". `<Footer />` is an element. JSX is only a shorter way to write that object:\n\n```\n<Footer year={2026} />\n// is roughly\n{ type: Footer, props: { year: 2026 } }\n```\n\nCreating an element is as cheap as creating any small object. Your function has not been called. You can store the element in a variable, pass it around, or never use it. React calls the function when it finds the element in the output of something it is rendering.\n\nNow the trick from the last chapter has an explanation. When a component runs again, React compares each element it returned with the one that was there before. If it is the very same object, identical by `Object.is`, React knows nothing inside can have changed from above and skips that branch.\n\nUsually it is never the same object, because the component that ran has just written new JSX. But with `children`, the element came from outside. `Scroller` ran again and returned the same `children` object it was handed the first time. Same object, so React skips it.\n\nAnd `children` is not special. It is a prop with a convenient spelling. These two lines mean the same:\n\n```\n<Scroller><SlowTable /></Scroller>\n<Scroller children={<SlowTable />} />\n```\n\nSo any prop can carry an element: `left`, `footer`, `icon`. All of them get the same protection. It also gives you a tidy way to configure things. Instead of a button that takes `iconName`, `iconColor`, `iconSize` and next month `iconSpin`, take the icon itself:\n\n```\n<Button icon={<Spinner size=\"small\" />}>Save</Button>\n```\n\nThe person using the button decides everything about the icon, and the button stays small for ever.",
      "trap": "\"I pass the element down, so it renders even when I hide it.\" No. An element in a variable costs nothing until it is part of what gets rendered. `const footer = <Footer />` followed by `open ? <Dialog footer={footer} /> : null` never runs `Footer` while the dialog is closed.",
      "interview": "If you can explain why `children` does not re-render, you understand elements. The line to have ready: \"The element was created by a parent that did not run, so its reference is unchanged, and React bails out when the element is identical.\"",
      "play": {
        "type": "sort",
        "prompt": "Component or element?",
        "buckets": [
          "Component",
          "Element"
        ],
        "items": [
          [
            "`Footer`",
            0,
            "The function itself."
          ],
          [
            "`<Footer />`",
            1,
            "An object describing one."
          ],
          [
            "`() => <p>Hi</p>`",
            0,
            "A function that returns an element."
          ],
          [
            "`<p>Hi</p>`",
            1,
            "The type can be a string too."
          ],
          [
            "`props.children` in `<Card>Hello <b>you</b></Card>`",
            1,
            "Here it is an array: some text and one element."
          ],
          [
            "`memo(Footer)`",
            0,
            "Still something you render with JSX, only wrapped."
          ]
        ]
      },
      "cards": [
        [
          "What is the difference between a component and an element?",
          "A component is a function. An element is the object `<Component />` creates, describing what should be rendered."
        ],
        [
          "When does the function behind an element get called?",
          "When React meets that element while rendering, not when the JSX is written."
        ],
        [
          "Why does `children` skip re-rendering when its container updates?",
          "The container returns the same element object it was given. React sees an identical reference and stops there."
        ]
      ]
    },
    {
      "id": "memo-and-why-it-so-often-does-nothing",
      "title": "Memo, and why it so often does nothing",
      "ask": {
        "q": "`<Chart options={{ color: 'red' }} />`, and `Chart` is wrapped in `memo`. The parent runs. What happens?",
        "options": [
          "`Chart` runs again",
          "`memo` sees equal props and skips it",
          "React warns about the inline object"
        ],
        "answer": 0,
        "why": "Each render writes a new object. It looks the same and it is not the same, and `memo` asks only whether it is the same."
      },
      "body": "In JavaScript, two objects with identical contents are not equal. `{} === {}` is false. So is `[1] === [1]`, and so are two functions with the same code. They are compared by identity, by which object it is, not by what is inside.\n\nReact uses that comparison in two places: in dependency arrays, and in `memo`. Memoization in React is not mainly about avoiding slow calculations. It is about handing over the same object twice, so that this comparison can say yes.\n\nThere are three tools.\n\n`memo(Component)` tells React: when the parent runs, compare each prop with last time, and if every one is identical, skip this component. If the component's own state changes, or a context it reads, it runs regardless.\n\n`useCallback(fn, deps)` keeps the same function between renders until a dependency changes. `useMemo(() => value, deps)` keeps the same value. The inline function you pass in is created on every render either way. The hook just decides whether to give you the new one or the old one.\n\nUsed alone, `useCallback` does nothing for speed. A stable function handed to a component that does not check is wasted effort. It pays off in two situations: the receiver is wrapped in `memo`, or the value is used in somebody's dependency array.\n\n```\nconst Chart = memo(function Chart({ options, onSelect }) { /* slow */ });\n\nfunction Page() {\n  const [open, setOpen] = useState(false);\n  const options = useMemo(() => ({ color: 'red' }), []);\n  const onSelect = useCallback((id) => save(id), []);\n  return <Chart options={options} onSelect={onSelect} />;\n}\n```\n\nIt takes one mistake to undo all of it. One inline object, one arrow function, one array built on the fly, or one piece of JSX passed as `children`, and `memo` compares every prop, finds the new one, and runs the component anyway. You now pay for the comparison and the render.\n\nAs for expensive calculations, measure before you wrap them. Sorting a few hundred items takes well under a millisecond. Rendering the rows that show them takes far longer.",
      "trap": "Children catch everyone. `<Row><b>Hi</b></Row>` breaks `memo` even though it does not look like you passed a prop at all.\n\nValues that arrive as props may not be stable either. If you put `options` from your own props into `useCallback`'s dependencies, your callback is only as stable as whatever your parent does.",
      "interview": "A good answer names the order: composition first, `memo` last. And mention the React Compiler. It adds this memoization at build time, so much of the hand-written kind is going away. The understanding is not, because the compiler does not choose where your state lives.",
      "play": {
        "type": "sort",
        "prompt": "`Row` is wrapped in `memo`. Does each prop keep it from re-running?",
        "buckets": [
          "Keeps it stable",
          "Breaks it"
        ],
        "items": [
          [
            "`title=\"Tea\"`",
            0,
            "Strings are compared by value."
          ],
          [
            "`onClick={() => open(id)}`",
            1,
            "A new function every time."
          ],
          [
            "`style={{ margin: 0 }}`",
            1,
            "A new object every time."
          ],
          [
            "`count={items.length}`",
            0,
            "Numbers are compared by value."
          ],
          [
            "`onClick={handleOpen}`, from `useCallback` with stable deps",
            0,
            "The same function until a dependency changes."
          ],
          [
            "`<Row><Icon /></Row>`",
            1,
            "`children` is a prop, and `<Icon />` is a new object."
          ]
        ]
      },
      "cards": [
        [
          "How does React compare props in `memo` and dependency arrays?",
          "One by one with `Object.is`. Objects, arrays and functions count as equal only if they are the same reference."
        ],
        [
          "`useCallback` versus `useMemo`?",
          "`useCallback` keeps the function you pass. `useMemo` calls it and keeps the result."
        ],
        [
          "When is `useCallback` worth it?",
          "When the function goes to a component wrapped in `memo`, or into a dependency array."
        ],
        [
          "Name four things that silently break `memo`.",
          "An inline object, an inline function, an array built during render, and JSX passed as children."
        ]
      ]
    },
    {
      "id": "how-react-decides-what-to-keep",
      "title": "How React decides what to keep",
      "ask": {
        "q": "You define `Child` inside `Parent`'s function body, with an input in it. You type a letter that updates `Parent`. What happens to the input?",
        "options": [
          "It keeps its text, since the code is the same",
          "It is destroyed and rebuilt, and loses focus",
          "React throws an error"
        ],
        "answer": 1,
        "why": "Every run of `Parent` creates a new `Child` function. To React that is a different type of component at that place, so the old one is removed and a new one mounted."
      },
      "body": "After each render React has two descriptions of the page, the old and the new. It walks through both and asks the same question at each position: is this the same kind of thing as before?\n\nIf the type matches, it keeps what is there, updates the props, and moves on. State survives, focus survives, the DOM node survives. If the type differs, it unmounts the old one with everything inside it and builds the new one from scratch.\n\nPosition means place among the siblings. Here is a bug that looks like magic until you see it that way:\n\n```\n{isCompany\n  ? <Input placeholder=\"Company number\" />\n  : <Input placeholder=\"Your name\" />}\n```\n\nType something, switch the checkbox, and your text is still there, now in the wrong field. A ternary takes up one position, both branches put an `Input` in it, so React sees one `Input` whose placeholder changed. The same happens with state inside your own components.\n\nYou can fix it in two ways. Give the branches different positions, by writing two separate `&&` lines, since an empty slot still counts as a slot. Or give each a different `key`, which says outright that these are not the same thing.\n\nKeys do this job in lists too. In a list, positions mean little, because items get added, removed and sorted. A key says \"this is the same item as before, wherever it is now\". If you use the index as the key, you have told React that identity is the position, which is what it assumed anyway. Then deleting the first row makes every row inherit its neighbour's state.\n\nIt is also a tool. Change the key on purpose and React discards the component and starts it fresh:\n\n```\n<ProfileForm key={userId} userId={userId} />\n```\n\nSwitch user and every bit of the form's state is reset, with no effect and no clean-up code.\n\nAnd it explains the question at the top. A component defined inside another is a new function on each render, so a new type, so everything under it is torn down each time. Define components at the top level of a file.",
      "trap": "`Math.random()` as a key silences the warning and does the worst possible thing. Every row is a new item on every render, so nothing is ever kept.\n\nAn index is fine when the list never changes order, never loses a row from the middle, and its rows hold no state. A static footer menu qualifies. Most lists do not.",
      "interview": "State it as two rules. Same type in the same position keeps state. A different type or a different key starts over. Then show that you use the second one deliberately: `key={id}` to reset a form.",
      "play": {
        "type": "lab",
        "lab": "KeysLab"
      },
      "cards": [
        [
          "What are React's two rules for keeping state?",
          "Same type at the same position: keep and update. Different type or different key: unmount and start fresh."
        ],
        [
          "Why must components not be defined inside other components?",
          "Each render makes a new function, so a new type. React unmounts and remounts it, losing state and focus."
        ],
        [
          "How do you reset a component's state on purpose?",
          "Give it a different `key`."
        ],
        [
          "What goes wrong with `key={index}`?",
          "Identity becomes position, so after an insert or delete, state stays with the row number and not with the item."
        ]
      ]
    },
    {
      "id": "context-without-the-slowdown",
      "title": "Context without the slowdown",
      "ask": {
        "q": "A provider gets `value={{ user, theme }}`, written inline. The provider's parent re-renders, and `user` and `theme` are unchanged. Which consumers run?",
        "options": [
          "None, the values are the same",
          "Only those that use what changed",
          "All of them"
        ],
        "answer": 2,
        "why": "The object is new, so the context value has changed as far as React can tell. Every component that reads it runs, and `memo` cannot prevent that."
      },
      "body": "Context lets a component at the top hand something directly to a component far below, without every layer in between having to pass it on. That has a performance benefit people forget. The layers in between do not receive the value, so they need not run when it changes.\n\nThe cost is at the other end. When the value changes, every component that reads that context runs. There is no way to say \"I only care about `user.name`\". Wrapping the consumer in `memo` does not help, because context goes round props entirely.\n\nSo the craft is in keeping values stable and separate.\n\nFirst, never write the value inline. Memoize it, so that it changes only when its contents do.\n\nSecond, split by how often things change. A sidebar has a state, `isOpen`, and an API, `open`, `close` and `toggle`. Plenty of buttons need only the API. Put the two in different contexts and those buttons never run when the sidebar opens.\n\n```\nconst StateCtx = createContext(null);\nconst ApiCtx = createContext(null);\n\nfunction SidebarProvider({ children }) {\n  const [isOpen, dispatch] = useReducer(reducer, false);\n  const api = useMemo(() => ({\n    open: () => dispatch('open'),\n    close: () => dispatch('close'),\n    toggle: () => dispatch('toggle'),\n  }), []);                       // dispatch never changes, so neither does api\n  return (\n    <ApiCtx.Provider value={api}>\n      <StateCtx.Provider value={isOpen}>{children}</StateCtx.Provider>\n    </ApiCtx.Provider>\n  );\n}\n```\n\nThe reducer matters here. With `useState`, a `toggle` function has to know the current value, so it changes whenever the value does. (Passing an updater function to the setter also avoids that.) With a reducer, `dispatch` is the same function for the life of the component, and all the logic sits on the other side of it.\n\nThird, note that `children` arrives from outside. The provider can update without running the whole app beneath it, for the reason you met in chapter three.\n\nIf you need components to subscribe to small slices of a large, busy object, you have outgrown context. That is what stores such as Redux and Zustand do: a component gives a selector, and it runs only when the selected value changes.",
      "trap": "\"Context is slow\" is the wrong lesson. Context with an inline value at the top of an app, holding everything, is slow. A theme that changes twice a year is not.",
      "interview": "Two sentences carry this one: \"Every consumer re-renders when the value changes, and memo cannot stop it. So I memoize the value, split state from actions, and move to a store with selectors when the data is large and changes often.\"",
      "play": {
        "type": "sort",
        "prompt": "Same context or a separate one?",
        "buckets": [
          "Keep together",
          "Split off"
        ],
        "items": [
          [
            "A theme name and its colours",
            0,
            "They change at the same time, so nothing is gained by splitting."
          ],
          [
            "`isOpen` and the functions that change it",
            1,
            "Many components need only the functions, which never change."
          ],
          [
            "The signed-in user and the text in a search box",
            1,
            "One changes once a day, the other on every key press."
          ],
          [
            "`x` and `y` of the same pointer",
            0,
            "Whoever wants one wants both."
          ]
        ]
      },
      "cards": [
        [
          "Can `memo` stop a context consumer from re-rendering?",
          "No. Context bypasses props. Every consumer runs when the value changes."
        ],
        [
          "Why split state and API into two contexts?",
          "Components that only call actions then never run when the state changes."
        ],
        [
          "Why does `useReducer` suit context well?",
          "`dispatch` keeps the same identity for ever, so an API built on it never changes."
        ]
      ]
    },
    {
      "id": "refs-a-box-react-does-not-watch",
      "title": "Refs: a box React does not watch",
      "ask": {
        "q": "You write `ref.current = 5` and show `{ref.current}` on the page. What does the screen show?",
        "options": [
          "Whatever it showed before, until something else causes a render",
          "5, straight away",
          "An error"
        ],
        "answer": 0,
        "why": "Changing a ref tells React nothing. The value is there, but the screen is only updated by a render."
      },
      "body": "State is for things the screen depends on. Everything else you need to remember between renders can go in a ref: a timer id, the previous value, whether something has already been sent.\n\nA ref is an object with one property, `current`, that React keeps for you. Writing to it happens at once, and nobody is told. Those are the two differences from state, which is updated a moment later and always leads to a render.\n\nSo if you store what someone types in a ref, your code can read it any time, but a character counter next to the field will sit at zero. That is the test for choosing. Does anything on screen depend on it? State. Is it only for handlers and effects? Ref.\n\nThe other job of refs is reaching a real element on the page. Put `ref={inputRef}` on an input, and after React has created it, `inputRef.current` is the DOM node. Now you can focus it, measure it or scroll to it.\n\n```\nconst inputRef = useRef(null);\nconst onError = () => inputRef.current.focus();\nreturn <input ref={inputRef} />;\n```\n\nIt is filled in after rendering, so during the first render it is still `null`. Read it in an effect or in an event handler, never while rendering.\n\nIf you want a parent to reach an input inside your own component, let the ref through. From React 19 on, `ref` is an ordinary prop. In earlier versions you wrap the component in `forwardRef`, and it arrives as a second argument. You will see that in a lot of code.\n\nHanding out the whole DOM node lets a parent do anything to it. Often you would rather offer two or three actions. `useImperativeHandle` does that:\n\n```\nuseImperativeHandle(ref, () => ({\n  focus: () => inputRef.current.focus(),\n  shake: () => setShaking(true),\n}), []);\n```\n\nThe parent calls `ref.current.shake()` and need not know how shaking works. This is handy for actions that are not states: focus, scroll, play, shake. If you can say it as a prop, such as `isOpen`, prefer the prop.",
      "trap": "Reading or writing `ref.current` while rendering makes the output depend on when React happened to run. React may render without showing the result, or twice. Keep refs in handlers and effects.",
      "interview": "If they ask why not use a ref instead of state to avoid re-renders: \"Because the re-render is the point. A ref is right only when nothing on screen depends on the value.\"",
      "play": {
        "type": "sort",
        "prompt": "State or ref?",
        "buckets": [
          "State",
          "Ref"
        ],
        "items": [
          [
            "The text shown in a live preview",
            0,
            "The screen depends on it."
          ],
          [
            "The id returned by `setInterval`",
            1,
            "Only needed to cancel it."
          ],
          [
            "Whether a menu is open",
            0,
            "It decides what is drawn."
          ],
          [
            "The element you want to scroll into view",
            1,
            "A DOM node."
          ],
          [
            "Whether the \"viewed\" event has already been sent",
            1,
            "Nobody sees it."
          ],
          [
            "The number of unread messages in a badge",
            0,
            "Visible."
          ]
        ]
      },
      "cards": [
        [
          "Two differences between a ref and state?",
          "A ref changes immediately and causes no render. State is applied for the next render and always asks for one."
        ],
        [
          "When is `ref.current` a DOM node?",
          "After React has committed the element to the page. During the first render it is still `null`."
        ],
        [
          "What is `useImperativeHandle` for?",
          "Giving a parent a few chosen actions, such as `focus()`, and not the whole DOM node."
        ]
      ]
    },
    {
      "id": "old-values-in-new-clicks",
      "title": "Old values in new clicks",
      "ask": {
        "q": "A callback made with `useCallback(() => console.log(count), [])` is clicked after `count` has reached 5. It prints:",
        "options": [
          "5",
          "0",
          "undefined"
        ],
        "answer": 1,
        "why": "The empty array keeps the function from the first render for ever, and that function can only see the variables of the first render, where `count` was 0."
      },
      "body": "Every function remembers the variables around it at the place where it was created. In React, that place is a render. Each render has its own `count`, a constant that never changes. A function made during that render sees that `count` and no other.\n\nNormally this is just what you want. You click a button, and the handler sees what was on the screen when you clicked.\n\nIt goes wrong when a function outlives its render. `useCallback` with a missing dependency, an interval started in an effect with `[]`, or a function stored in a ref once and never replaced: all of these keep an old function, with old variables, and call it later. It works perfectly and gives you last week's answer. This is called a stale closure.\n\nThe usual fix is to be honest in the dependency array. List everything the function reads, and React makes a new one when any of it changes. The lint rule for hooks does this for you. Do not silence it.\n\nIf you are only calculating the next state from the previous one, you do not need the old value at all. Ask for it: `setCount((c) => c + 1)`.\n\nNow and then you need both: a function whose identity never changes, and the latest values. A ref can bridge the two. The ref object is always the same. What it holds can be replaced after each render:\n\n```\nconst latest = useRef(null);\nuseEffect(() => { latest.current = () => save(text); });   // no array: every time\n\nconst stableSave = useCallback(() => latest.current(), []); // never changes\n```\n\n`stableSave` was created once, so its closure is as old as can be. But what it closed over is the ref, and through the ref it reaches this render's function. Recent versions of React have this idea built in, as `useEffectEvent`, for functions you call from effects.",
      "trap": "\"It captured the value.\" Almost. It captured the variable. In React the difference is hard to see, because each render makes new constants. In a plain loop with `var` it is the whole puzzle.",
      "interview": "Give the pattern a name and a cause: \"A stale closure. The function was created in an earlier render and still sees that render's variables.\" Then three fixes in order: correct dependencies, an updater function, and a ref holding the latest callback when identity must stay fixed.",
      "play": {
        "type": "lab",
        "lab": "ClosureLab"
      },
      "cards": [
        [
          "What does a function created during a render see?",
          "That render's props and state, for as long as the function exists."
        ],
        [
          "Three ways out of a stale closure?",
          "List the real dependencies, use an updater like `setCount(c => c + 1)`, or keep the latest function in a ref."
        ],
        [
          "Why does the ref trick work?",
          "The ref object never changes, but its content does. An old function reads the new content through it."
        ]
      ]
    },
    {
      "id": "debounce-that-really-waits",
      "title": "Debounce that really waits",
      "ask": {
        "q": "You call `debounce(save, 500)` in the body of a component and pass it to `onChange`. The component stores the text in state. What happens while someone types?",
        "options": [
          "One save, half a second after they stop",
          "No saves at all",
          "One save per letter, each half a second late"
        ],
        "answer": 2,
        "why": "Every letter sets state, so the component runs and makes a new debounced function with its own timer. Each of them waits patiently and then fires."
      },
      "body": "Two ways to do something less often. Debounce waits until things go quiet: type ten letters, and it runs once, after you stop. Throttle runs at a steady maximum rate: scroll for three seconds, and it runs perhaps five times a second all the while. Autosave when someone pauses: debounce. Updating a position while scrolling: throttle.\n\nBoth work by keeping a timer between calls. That is the trouble in React. If you create the debounced function inside the component, each render creates another one, with another timer, and none knows about the others. Nothing has been debounced. It has only been delayed.\n\nSo it must be created once and kept. `useMemo` with an empty array does that. And now you walk into the previous chapter: the one function you kept can only see the first render's text.\n\nYou want a timer that lives as long as the component, and a callback that is always up to date. Put together the two things you already know:\n\n```\nfunction useDebounced(callback, ms) {\n  const latest = useRef(callback);\n  useEffect(() => { latest.current = callback; });      // always fresh\n\n  const debounced = useMemo(\n    () => debounce((...args) => latest.current(...args), ms), // one timer\n    [ms],\n  );\n  useEffect(() => () => debounced.cancel(), [debounced]);  // tidy up on the way out\n  return debounced;\n}\n```\n\nThe last effect matters more than it looks. Without it, leaving the page with a timer pending means a save fires for a component that is gone. (`cancel` is what lodash calls it.) For an autosave you may prefer `flush`, which runs the pending call at once so that nothing is lost.\n\nIf all you want is to keep a slow list from blocking the typing, you may not need any of this. `useDeferredValue` lets React show the new letter first and update the list when it has time.",
      "trap": "Debouncing a drag feels broken, because nothing moves until the hand stops. Streams of movement get throttled, results get debounced.",
      "interview": "The question is a trap about identity. \"The debounced function owns a timer, so it has to survive renders. If I memoize it once, it holds a stale closure, so I call the latest callback through a ref.\"",
      "play": {
        "type": "sort",
        "prompt": "Debounce or throttle?",
        "buckets": [
          "Debounce",
          "Throttle"
        ],
        "items": [
          [
            "Saving a draft while someone writes",
            0,
            "Wait for a pause."
          ],
          [
            "Drawing a shape under a moving finger",
            1,
            "It has to keep up all the way. Once per frame is ideal."
          ],
          [
            "Checking whether a username is free",
            0,
            "No point asking about half a name."
          ],
          [
            "Working out the layout after the window is resized",
            0,
            "Only the final size matters."
          ],
          [
            "Recording how far someone has scrolled",
            1,
            "You want samples along the way."
          ]
        ]
      },
      "cards": [
        [
          "Debounce versus throttle in one line each?",
          "Debounce runs once after things go quiet. Throttle runs at most every so often while they are busy."
        ],
        [
          "Why does creating `debounce()` during render not work?",
          "Every render makes a new function with a new timer, so calls are delayed and not merged."
        ],
        [
          "What do you do with a pending debounced call when the component unmounts?",
          "Cancel it, or flush it if losing it would lose the user's work."
        ]
      ]
    },
    {
      "id": "before-paint-after-paint",
      "title": "Before paint, after paint",
      "ask": {
        "q": "A tooltip appears, measures itself in `useEffect`, and moves so that it fits. What does the user see?",
        "options": [
          "Only the final position",
          "Nothing until they scroll",
          "A flash at the wrong place, then the right one"
        ],
        "answer": 2,
        "why": "`useEffect` usually runs after the browser has drawn the page. The wrong position was real for a moment, and eyes are very good at noticing that."
      },
      "body": "Some layouts cannot be known in advance. How many menu items fit on this line? Is there room for the tooltip above the button? You have to draw it, measure, and correct.\n\nWhat matters is when the correction happens. When React updates the page, it goes in this order. It runs your components. It changes the DOM. It runs `useLayoutEffect`. The browser paints. Then `useEffect` runs.\n\nThe browser cannot paint while JavaScript is running. `useLayoutEffect` runs in the same uninterrupted stretch as the DOM change, so if you measure there and set state, React renders again immediately, and only the corrected version reaches the screen. The first version existed, but nobody saw it.\n\n`useEffect` normally comes after the paint. That is right for most effects. Fetching data, sending statistics and subscribing should not hold up the picture. But a measurement made there is a correction made in public.\n\n```\nconst ref = useRef(null);\nconst [fits, setFits] = useState(items.length);\n\nuseLayoutEffect(() => {\n  setFits(howManyFit(ref.current));   // measured and fixed before anyone looks\n}, [items]);\n```\n\nThe price is that the paint waits for you. Put something slow in a layout effect and the page feels stuck. Use it for measuring and for nothing else.\n\nOn a server there is no layout to measure, so neither kind of effect runs there. The visitor gets the uncorrected HTML first and sees the jump anyway, until JavaScript arrives. For those parts, send a neutral placeholder and draw the real thing after mounting.\n\nAnd ask whether CSS can do it. A container query, `flex-wrap`, or anchor positioning measures without any of this.",
      "trap": "`useEffect` is not guaranteed to run after paint. If the update came from a click, React may run it earlier. Never rely on it to be early or late. If it must be before paint, say so with `useLayoutEffect`.",
      "interview": "Name the pipeline: render, commit, layout effects, paint, effects. Then the rule: measure in layout effects, everything else in effects. Then the limit: neither runs on the server.",
      "play": {
        "type": "order",
        "prompt": "A state update leads to a measured correction in `useLayoutEffect`. Put the steps in order.",
        "items": [
          "Your component function runs",
          "React changes the DOM",
          "`useLayoutEffect` measures and sets state",
          "React renders again and updates the DOM",
          "The browser paints",
          "`useEffect` runs"
        ]
      },
      "cards": [
        [
          "When does `useLayoutEffect` run?",
          "After the DOM has changed and before the browser paints."
        ],
        [
          "When would you choose it over `useEffect`?",
          "When you measure the page and change it as a result. Otherwise the user sees a flicker."
        ],
        [
          "What is the cost of a slow layout effect?",
          "The paint waits for it, so the whole page feels stuck."
        ]
      ],
      "also": {
        "type": "lab",
        "lab": "FlickerLab"
      }
    },
    {
      "id": "escaping-the-box-portals",
      "title": "Escaping the box: portals",
      "ask": {
        "q": "A dropdown has `z-index: 9999` and still appears behind the next card. Why?",
        "options": [
          "9999 is above the browser's limit",
          "Its parent card forms its own layer, and that layer is below the next card's",
          "`z-index` only works on fixed elements"
        ],
        "answer": 1,
        "why": "z-index is only compared inside the same stacking context. The dropdown is on top of everything within its card, and the card as a whole is lower."
      },
      "body": "Two different things swallow a dropdown. It helps to tell them apart.\n\nThe first is clipping. A parent has `overflow: hidden` or scrolls, and your menu is cut off at its edge. `position: absolute` does not save you if the clipping parent is also the one you are positioned against. `position: fixed` usually does, because it is placed relative to the window. Usually, since an ancestor with a `transform`, a `filter` or similar becomes the reference for it again.\n\nThe second is the stacking context, and there is no way out of that one from the inside. Think of a stack of folders. A sheet can be on top within its folder. It can never be above a sheet in a higher folder. Many things create a folder: a positioned element with a `z-index`, `opacity` below 1, `transform`, `filter`, a sticky header. Inside one, your 9999 is only a rank among neighbours.\n\nSo the element has to live somewhere else. A portal renders it into another place in the DOM, usually at the end of `body`, while it stays where it was in React:\n\n```\nreturn (\n  <>\n    <button onClick={open}>Options</button>\n    {isOpen && createPortal(<Menu />, document.body)}\n  </>\n);\n```\n\nNow there are two trees, and it pays to know which rule follows which. React matters follow the React tree: context still reaches the menu, it re-renders with its parent, and a click inside it bubbles to the React parent's `onClick`. Browser matters follow the DOM tree: inherited CSS, `event.target.closest()`, native listeners, and whether a button inside submits the form it seems to be in.\n\nA portal moves pixels. It does not move the keyboard. You still have to put focus in the dialog, keep it there, and give it back when it closes.\n\nBefore you write one, look at what the browser offers. `<dialog>` with `showModal()` and the `popover` attribute both draw in a special top layer, above every stacking context, with no portal needed. The dialog looks after focus as well.",
      "trap": "A click inside a modal also triggers the click handler of the card that opened it, since React events bubble through portals. If the card navigates on click, your modal does too.",
      "interview": "Do not say \"portals fix overflow hidden\". Say \"clipping can often be solved with fixed positioning, stacking contexts cannot, and that is what portals are for\". Then mention the top layer, which shows you have kept up.",
      "play": {
        "type": "sort",
        "prompt": "A menu is rendered through a portal into `body`. Which tree decides?",
        "buckets": [
          "React tree",
          "DOM tree"
        ],
        "items": [
          [
            "Whether it can read the theme context",
            0,
            "Context does not care where the DOM is."
          ],
          [
            "Which font it inherits from CSS",
            1,
            "It is now a child of `body`."
          ],
          [
            "Whether a click reaches the parent's React `onClick`",
            0,
            "This surprises people. It does bubble."
          ],
          [
            "Whether `overflow: hidden` on the card cuts it off",
            1,
            "It has left the card."
          ],
          [
            "Whether a submit button in it submits the surrounding form natively",
            1,
            "It is no longer inside the form element."
          ]
        ]
      },
      "cards": [
        [
          "What is a stacking context?",
          "A group of layers compared as one unit. A child's z-index only counts inside it."
        ],
        [
          "What does a portal change and what does it keep?",
          "It changes the place in the DOM. Context, re-rendering and React event bubbling still follow the React tree."
        ],
        [
          "Which browser features draw above every stacking context?",
          "The top layer: `<dialog>` opened with `showModal()`, and `popover`."
        ]
      ],
      "also": {
        "type": "lab",
        "lab": "PortalLab"
      }
    },
    {
      "id": "fetching-without-the-staircase",
      "title": "Fetching without the staircase",
      "ask": {
        "q": "A page shows a post, its author and its comments. Each component fetches its own data and shows a spinner first, then renders its children. Each request takes 1 second. How long until everything is there?",
        "options": [
          "About 1 second",
          "About 3 seconds",
          "It depends on the browser"
        ],
        "answer": 1,
        "why": "Each request starts only when the component above has finished waiting. Nobody planned a queue, but the tree made one."
      },
      "body": "There is no such thing as fast data fetching in general. There is what the reader needs first, and whether anything was made to wait for no reason.\n\nThe usual reason is a waterfall. The page fetches, and shows a spinner. When the data arrives, the comments component mounts for the first time and starts its own fetch. When that arrives, the avatars mount. The requests did not depend on each other. They were only started by components that could not exist yet.\n\nThere are several cures, and they are all the same idea: start earlier.\n\nStart them together, higher up. If you know a page needs three things, ask for all three at the top. `Promise.all` waits for everything. If you would rather show each part as it comes, start all three and let each part wait for its own.\n\n```\n// one after another: 3 s\nconst post = await getPost(id);\nconst author = await getAuthor(authorId);\nconst comments = await getComments(id);\n\n// together: 1 s\nconst postP = getPost(id);\nconst authorP = getAuthor(authorId);\nconst commentsP = getComments(id);\nconst [post2, author2, comments2] = await Promise.all([postP, authorP, commentsP]);\n```\n\nStart before rendering. A router can begin loading data when a link is clicked, or even hovered, before the new page's code has run. Frameworks with loaders and server components go further, and start on the server, next to the database.\n\nIf a request truly needs the answer to another, no cleverness in the browser removes the wait. Join them on the server, where the round trip is a millisecond and not a hundred.\n\nThere is one limit to know. Over HTTP/1.1, browsers open about six connections per host. The seventh request waits for a free one, so a flood of unimportant calls can delay the important one. HTTP/2 lifts that by sharing one connection, but the bandwidth is still shared.\n\nDo you need a library? `fetch` in an effect is ten lines. Then you add caching, removing duplicates, retrying, cancelling, and refreshing when the tab comes back, and you have written a library. Most teams should use one.",
      "trap": "`await` inside a loop is a waterfall too. If the calls are independent, build an array of promises and await them together. If there are five hundred, limit how many run at once.",
      "interview": "Draw the timeline. Interviewers want to see you find the dependency that is not real. \"These two do not need each other, so I would start both when the route changes.\"",
      "play": {
        "type": "compare",
        "prompt": "The same three requests, started at different moments.",
        "items": [
          [
            "Fetch when rendered",
            "Each component fetches in an effect. Easiest to write and to move around. Nested components queue up behind each other, so the total is the sum."
          ],
          [
            "Fetch, then render",
            "One place starts everything and waits for all of it. The total is the slowest request. Nothing appears until then."
          ],
          [
            "Render while fetching",
            "Everything starts at once, before or during the first render, and each part appears when its own data is there. With Suspense, React shows a fallback for the parts still waiting."
          ],
          [
            "Fetch on the server",
            "The same requests over a network a hundred times shorter. The browser gets finished HTML, or a stream of it. You need a server that renders."
          ]
        ]
      },
      "cards": [
        [
          "What is a request waterfall?",
          "Requests that run one after another only because each is started by something that waited for the one before."
        ],
        [
          "Name three ways to flatten one.",
          "Start all requests together higher up, start them on navigation before rendering, or combine them on the server."
        ],
        [
          "How many connections does a browser open per host over HTTP/1.1?",
          "About six. Further requests wait."
        ]
      ]
    },
    {
      "id": "when-the-answers-come-back-in-the-wrong-order",
      "title": "When the answers come back in the wrong order",
      "ask": {
        "q": "You switch quickly from Profile A to Profile B. A's answer is slow and arrives last. What is on the screen?",
        "options": [
          "B, because you asked for it last",
          "A's data on B's page",
          "An error about unmounted components"
        ],
        "answer": 1,
        "why": "Both answers called the same setter, and the last call wins. The setter does not know which question you meant."
      },
      "body": "A promise is a value that will arrive later. Two promises will arrive later in whatever order they like. If both finish by calling `setProfile`, the page shows whichever finished last, and that need not be the one you asked for last.\n\nNothing crashes. The data is real. It just belongs to a different question. This is a race condition, and it hides well, because on your machine every answer comes back in a few milliseconds and in order.\n\nThere are four cures, and each puts the missing check in a different place.\n\nThrow the component away. With `<Profile key={id} />`, switching profile unmounts the old component, and an answer meant for it has nowhere to go. It is simple, and it also discards everything else in there.\n\nCompare. When the answer arrives, check that it belongs to the current id. You need the current id in a ref, since the closure knows only its own.\n\nIgnore the old. An effect's cleanup runs right before the next effect. Set a flag there:\n\n```\nuseEffect(() => {\n  let wanted = true;\n  getProfile(id).then((p) => { if (wanted) setProfile(p); });\n  return () => { wanted = false; };\n}, [id]);\n```\n\nEach run has its own `wanted`. When the id changes, the old run's flag goes down, and its answer is dropped at the door. Here a closure is doing you a favour.\n\nCancel. Pass an `AbortController`'s signal to `fetch` and call `abort()` in the cleanup. The answer is dropped and the connection is freed. You have to catch the `AbortError`, because being cancelled counts as a rejection.\n\nWriting it with `async` and `await` changes none of this. It is the same promise in nicer clothes.",
      "trap": "Debouncing the input makes the race rarer. It does not remove it. Rarer bugs are worse, because they survive until production.",
      "interview": "Mention that data libraries avoid this by keying the cache: the answer for A is stored under A and never shown for B. It shows that you see the general principle, which is to tie an answer to its question.",
      "play": {
        "type": "lab",
        "lab": "SearchRaceLab"
      },
      "cards": [
        [
          "What causes a race in data fetching?",
          "Several requests end by setting the same state, and the last to arrive wins, whichever was asked last."
        ],
        [
          "The simplest correct fix inside an effect?",
          "A flag set to false in the cleanup, checked before setting state."
        ],
        [
          "What does `AbortController` add over a flag?",
          "It stops the request as well, freeing the connection. You must handle the `AbortError`."
        ]
      ]
    },
    {
      "id": "when-a-component-breaks",
      "title": "When a component breaks",
      "ask": {
        "q": "A component throws while rendering, and you have no error boundary. What does the user see?",
        "options": [
          "A gap where that component was",
          "A blank page",
          "The last good version of it"
        ],
        "answer": 1,
        "why": "Since version 16, React removes the entire tree if a render error is not caught. The reasoning was that showing wrong data is worse than showing nothing."
      },
      "body": "One undefined property in a sidebar widget can take down the whole page. So the question is not whether something will break but how much goes with it.\n\n`try/catch` covers part of it. It works in event handlers and around `await`. It cannot catch an error in a child component, because writing `<Child />` does not run the child. React runs it later, when your `try` has long finished. It does not work around `useEffect` either, for the same reason.\n\nAn error boundary covers the other part. It is a component that catches errors thrown while rendering anything beneath it, and shows something else in its place. It is still the one thing that needs a class:\n\n```\nclass Boundary extends React.Component {\n  state = { failed: false };\n  static getDerivedStateFromError() { return { failed: true }; }\n  componentDidCatch(error, info) { report(error, info.componentStack); }\n  render() { return this.state.failed ? this.props.fallback : this.props.children; }\n}\n```\n\nIt does not catch errors in event handlers, in timers, or in promises. React was not running at the time, so there is nothing for it to catch.\n\nThey cover for each other almost exactly. What one misses, the other gets. To send everything to one place, catch the async error and throw it again from inside a state update, which React does run:\n\n```\nconst [, rethrow] = useState();\nconst load = () => getData().catch((e) => rethrow(() => { throw e; }));\n```\n\nMost projects use the small `react-error-boundary` package, which has this built in along with a way to retry.\n\nThen decide where to put boundaries. One around the whole app is the safety net. One around each part that makes sense on its own keeps the damage local: the page, the sidebar, each widget. Not around every button. Ask what you would want to keep using if this piece were gone.",
      "trap": "A boundary that has failed stays failed. When the user moves to another page, give it a new `key`, or it will go on showing the error over a page that works.",
      "interview": "Draw the two circles: boundaries for rendering, `try/catch` for events and promises. Then the bridge between them, and then where you would place boundaries in the product in front of you.",
      "play": {
        "type": "sort",
        "prompt": "Who catches it?",
        "buckets": [
          "Error boundary",
          "try/catch",
          "Neither"
        ],
        "items": [
          [
            "A child reads `user.name` when `user` is undefined, during render",
            0,
            "Thrown while React is rendering."
          ],
          [
            "A click handler calls a function that throws",
            1,
            "React is not rendering at that moment."
          ],
          [
            "`await fetch(url)` rejects inside an async function",
            1,
            "As long as the `await` is inside the `try`."
          ],
          [
            "A `setTimeout` callback throws, and nothing in it catches",
            2,
            "It goes to the window's error event. Put a `try` inside the callback."
          ],
          [
            "An effect throws straight away when it runs",
            0,
            "Errors thrown synchronously in effects do reach the boundary."
          ],
          [
            "The boundary's own fallback throws",
            2,
            "A boundary cannot catch itself. The next one up gets it, if there is one."
          ]
        ]
      },
      "cards": [
        [
          "What happens to an uncaught render error?",
          "React unmounts the whole tree, and the page goes blank."
        ],
        [
          "What do error boundaries not catch?",
          "Errors in event handlers, timers and promises, and errors in the boundary itself."
        ],
        [
          "How do you get an async error to a boundary?",
          "Catch it and throw it again inside a state updater, so that it happens during rendering."
        ]
      ],
      "also": {
        "type": "lab",
        "lab": "BoundaryLab"
      }
    },
    {
      "id": "older-patterns-you-will-still-meet",
      "title": "Older patterns you will still meet",
      "ask": {
        "q": "You open a file and find `export default withRouter(withTheme(Profile))`. What is it?",
        "options": [
          "A routing library's config",
          "Functions that wrap a component in another component to hand it extra props",
          "Two hooks combined"
        ],
        "answer": 1,
        "why": "Higher-order components. Before hooks, this was the way to share behaviour between components."
      },
      "body": "Hooks arrived in 2019. A great deal of code is older than that, and some of the ideas are still the best tool for a particular job.\n\nHigher-order components. You hand a component to a function and get back a wrapped version that adds something and then renders yours:\n\n```\nconst withLogging = (Component) => function Logged(props) {\n  useEffect(() => { log('opened', props.id); }, [props.id]);\n  return <Component {...props} />;\n};\n```\n\nThey can inject data, run something on mount, or intercept events before they reach the component. The trouble starts when you stack four of them. Which one supplied `data`? What if two of them pass a prop with the same name? With a hook you can read the answer: `const data = useData()`.\n\nThey still have a use where you want to wrap from outside without touching the component: logging, permissions, blocking key presses that leave a dialog.\n\nRender props. Instead of an element, you pass a function that returns one, and the component calls it with its own data:\n\n```\n<Hover>{(isOver) => <Icon bright={isOver} />}</Hover>\n```\n\nIt solves a real limit of passing plain elements. `<Hover icon={<Icon />} />` gives `Hover` no way to tell the icon anything. A function has parameters. Hooks replaced most of these as well: `const [ref, isOver] = useHover()`. They live on in libraries that own some markup and let you draw the inside, such as virtual lists and tables.\n\n`cloneElement`. It copies an element and adds props to it. You find it in older component kits, giving default sizes to an icon passed as a prop. It breaks quietly when somebody wraps the icon in a `div`, because the props now land on the `div`. A render prop or context does the job in the open.\n\nYou do not need to rewrite any of this on sight. It works. When you are in there anyway, a hook is usually shorter and easier to follow.",
      "trap": "Calling a higher-order component inside another component's body creates a new type on each render. From chapter five you know what follows: everything below it is remounted every time. Call it once, at the top of the file.",
      "interview": "If asked whether you would still use them: \"Hooks for sharing logic. Render props when a library owns the markup and I draw the inside. Higher-order components for cross-cutting wrappers, and to read older code.\"",
      "play": {
        "type": "compare",
        "prompt": "One feature, sharing \"is the pointer over it?\", written three ways.",
        "items": [
          [
            "Hook",
            "`const [ref, isOver] = useHover();` You can see where the value comes from, name it as you like, and use two at once. The default choice today."
          ],
          [
            "Render prop",
            "`<Hover>{(isOver) => <Icon bright={isOver} />}</Hover>` The shared component can own a wrapper element. Several of them nest into a staircase."
          ],
          [
            "Higher-order component",
            "`export default withHover(Icon);` The icon receives an `isOver` prop from nowhere visible. Good for adding behaviour from outside to many components at once."
          ]
        ]
      },
      "cards": [
        [
          "What is a higher-order component?",
          "A function you give a component to. It hands back a wrapped version with something added."
        ],
        [
          "What can a render prop do that an element prop cannot?",
          "Receive data from the component that renders it."
        ],
        [
          "Why is `cloneElement` fragile?",
          "It adds props to whatever element it is given. Wrap that element, and the props land on the wrapper."
        ]
      ],
      "also": {
        "type": "lab",
        "lab": "PatternsLab"
      }
    }
  ]
};

export default guide;

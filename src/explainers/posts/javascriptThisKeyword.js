const javascriptThisKeyword = {
  slug: 'javascript-this-keyword',
  title: "What 'this' Means in JavaScript",
  promise: "It depends on how a function was called, not where it was written. The rules, in order of priority.",
  category: 'javascript',
  publishedAt: '2026-06-17',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "In JavaScript, `this` is a word whose meaning depends on how a function was called. The same function can mean a different object each time. That’s why a button that worked yesterday says \"cannot read property of undefined\" today.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Think of the word \"here\". It means a different place depending on who says it. In JavaScript, the one who says it is whatever stands before the dot. In `dog.bark()`, `this` is the dog.",
        dev: "Look at the call, in this order:\n\n```\nnew Dog()           // the new object\nbark.call(cat)      // cat, because you said so\ndog.bark()          // dog, before the dot\nbark()              // undefined in modules and strict code\n```\n\nArrow functions don’t follow any of these. They use the `this` of the place where they were written.",
        interview: "An arrow function has no `this` of its own, so `call`, `apply` and `bind` can’t change it. `bind` on a normal function returns one whose `this` is fixed, and a second `bind` doesn’t move it. `new` still wins over `bind`.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "You hand someone a recipe that says \"use my oven\". In their kitchen, \"my oven\" is a different oven. That’s what happens when you pass a method on to somebody else.",
        dev: "This is the bug nearly everybody meets:\n\n```\nbutton.addEventListener('click', this.open);         // this = the button\nbutton.addEventListener('click', () => this.open()); // this = what you meant\n```",
        interview: "Typical question: `const f = dog.bark; f()`. The dog is gone, because only the function was copied. The dot has to be there when it’s called.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "`this` isn’t \"the function itself\", and it isn’t \"the file I’m in\". It’s about the call.",
        dev: "Arrow functions aren’t always better. As a method on a plain object, an arrow doesn’t see the object.",
        interview: "Don’t recite four rules and stop. Say that the call decides, and that arrows are the exception because they look outward.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Look at what’s before the dot when it’s called.",
        dev: "If you pass a method along, wrap it in an arrow function.",
        interview: "`new`, then explicit, then the dot, then the default. Arrows stand outside that list.",
      },
    },
  ],
};

export default javascriptThisKeyword;

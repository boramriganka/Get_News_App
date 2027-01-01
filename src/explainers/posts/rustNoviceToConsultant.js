const rustNoviceToConsultant = {
  slug: 'novice-to-consultant-rust-roadmap',
  title: "Learning Rust in Six Stages",
  promise: "Rust feels strict at first. An order that gets you from the first page to a working web service, an hour or two a week.",
  category: 'case-studies',
  publishedAt: '2026-06-19',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "Rust is a programming language that refuses to run many of the mistakes other languages let through. That’s why people love it, and also why the first weeks are hard. Most who give up do so because they start with a project that’s too big. This order avoids that.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "It’s like a driving teacher who stops the car whenever you do something dangerous. Annoying at first, and then you notice that you’ve stopped doing it. Read a little, fix small broken programs, then build something of your own.",
        dev: "Four steps. Read the first ten chapters of the free Rust book. Do Rustlings, small programs that don’t compile until you fix them. Solve a few easy puzzles with lists and text, so that you get used to ownership. Then build a small web service and put it online.",
        interview: "The idea to understand is ownership. Every value has one owner. You can lend it to many readers or to one writer, and never to both at once. Almost every early error message is about this rule. To go further, learn traits, lifetimes and, much later, unsafe code.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "The compiler says \"value used after move\". In plain words: you gave this away and now you want to use it. Other languages would let you, and it might crash later.",
        dev: "Here it is:\n\n```\nlet a = String::from(\"hi\");\nlet b = a;\nprintln!(\"{a}\");   // error: a was moved to b\n```\n\nLend it with `&a`, or copy it with `a.clone()`. In the beginning, clone without shame.",
        interview: "For work, show one service with tests and a note on why Rust was worth it there. \"It’s fast\" isn’t enough. Something that has to be correct, or that runs on very little memory, is.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "You don’t need to know C first. You need patience with error messages, and the ones in Rust are good.",
        dev: "Don’t fight the compiler with more and more symbols. If it keeps saying no, usually the structure is wrong, not the syntax.",
        interview: "You don’t need Rust for everything. Many web services spend their time waiting for a database, and there another language is just as quick.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Small steps, broken programs, then one thing of your own.",
        dev: "Learn ownership first. Nearly everything else gets easier.",
        interview: "Be able to say where Rust pays off and where it doesn’t.",
      },
    },
    {
      type: 'deeperDive',
      content: "Everything you need for the first three steps is free.",
      links: [
        { label: "The Rust book", url: "https://doc.rust-lang.org/book/" },
        { label: "Rustlings", url: "https://github.com/rust-lang/rustlings" },
        { label: "Exercism’s Rust track", url: "https://exercism.org/tracks/rust" },
      ],
    },
  ],
};

export default rustNoviceToConsultant;

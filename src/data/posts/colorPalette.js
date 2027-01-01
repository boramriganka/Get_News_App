// Short posts from building CustomColors. Each is for somebody who has never heard of it: one
// problem they could have too, and what helped.

const p = (text) => ({ type: 'p', text });
const h = (text) => ({ type: 'h2', text });
const code = (text) => ({ type: 'code', text });

const colorPalettePosts = [
  {
    slug: 'designing-a-bento-grid-that-demos-itself',
    title: 'My Home Page Was About Me',
    excerpt: 'It took me four versions to notice that it never said what the thing was for.',
    date: '2027-01-02',
    tags: ['Case Study', 'Design'],
    content: [
      p('I have a small tool that shows you your brand colours on real designs. Its home page has been a wall of colours, then a grid of moving demos, then a kite that flew across the screen and repainted whatever it touched.'),
      p('The kite was fun. It was also the biggest thing on the page, and somebody who landed there had no way of knowing what the site did. Nothing on the screen said so.'),
      p('That was true of every version. Each one showed off how nicely the tool was made. None of them answered the only question a visitor has in the first few seconds: what can this do for me?'),
      h('What changed'),
      p('The page now asks for two things, your brand name and your colour. A moment later you see both on a website, an app and a poster. There’s no need to explain what the tool does, because you’ve just watched it work on something you care about.'),
      h('A test you can use'),
      p('Show your home page to somebody for five seconds, take it away, and ask what the site is for. If they describe how it looks, you have the same problem I had.'),
    ],
  },
  {
    slug: 'every-line-of-color-math-is-chroma-js',
    title: 'Why Nice Colours Can Be Impossible to Read',
    excerpt: 'Picking five colours that look good together is easy. Then you put text on one of them.',
    date: '2027-01-02',
    tags: ['Case Study', 'Color Palette'],
    content: [
      p('My colour tool used to make palettes the way most of them do: take some random colours, avoid the very grey and the very dark ones, and show five pretty stripes. People don’t use stripes, though. They need a background, some text and a button, and nothing made sure that any two of those five could be read on top of each other.'),
      h('The number that misleads you'),
      p('You’d think it’s enough to make one colour light and one dark. In HSL, the system behind most colour pickers, every colour has a lightness. Pure yellow and pure blue both have 50 percent. Put them on white and you can read the blue easily and the yellow not at all. The number says they’re equal and your eyes say they aren’t.'),
      p('There’s a newer system called OKLCH, where lightness is much closer to what you see. Browsers support it in CSS, so you can use it today:'),
      code('color: oklch(0.55 0.15 250);  /* lightness, strength, hue */'),
      h('Jobs first, colours second'),
      p('The bigger change was the order. The tool no longer picks five colours and hopes. It starts with the background, then looks for a text colour that can be read on it, then a button that stands out from both. Every new colour has to work with the ones already there.'),
      p('You can do the same by hand. Before you choose a colour, decide what it’s for, and check it against whatever it will sit on. There’s a demo of this in [When Nobody Can Read Your Brand Colour](/explained/custom-color-palette-case-study).'),
    ],
  },
  {
    slug: 'the-jss-keyframes-bug-that-changed-how-i-ship-animation',
    title: 'The Bug My Tests Couldn’t See',
    excerpt: 'Every test passed, and the page had collapsed. Automated tests check what your page contains, and not what it looks like.',
    date: '2027-01-02',
    tags: ['Case Study', 'CSS'],
    content: [
      p('I changed one line of CSS to fix a layout on phones. All 152 tests passed. On a computer, the main part of the page had shrunk to a fraction of its size.'),
      p('The line was meant to set a height, with a fallback for older browsers. The tool that turned my code into CSS put both values on one line:'),
      code('height: 100vh, 100dvh;'),
      p('That isn’t valid CSS. Browsers don’t complain about CSS they don’t understand. They skip it, so there was no height at all, and no error anywhere.'),
      h('Why the tests were happy'),
      p('Most tests for web pages run without a real browser. They can tell you that a button exists and what happens when you click it. They have no idea how big it is, or whether it can be seen. To them, a page that has collapsed is the same as one that looks right.'),
      h('What helps'),
      p('Look at the page. It sounds too simple, but it’s the step that goes missing when all the lights are green. I now take a screenshot at phone size and at desktop size after every layout change, and that alone would have caught this. If something looks wrong and there’s no error, open the browser’s inspector and check whether your CSS is crossed out.'),
    ],
  },
  {
    slug: 'same-tool-two-devices-designing-the-split',
    title: 'Where a Button Belongs on a Phone',
    excerpt: 'It covered the content, then the phone’s own controls got in the way. The answer was to stop floating it.',
    date: '2027-01-02',
    tags: ['Case Study', 'Design'],
    content: [
      p('My colour tool has one important button: make a new palette. On a computer it’s easy, you press the space bar. On a phone it took me several tries to find a place for it.'),
      p('First it floated in the middle of the screen, where your thumb reaches it easily. It also covered the colours you were trying to look at. So I moved it to the bottom corner, and there it sat partly under the strip that phones use for going back to the home screen. Some taps went to the phone.'),
      h('What worked'),
      p('I stopped floating it. There’s now a fixed bar along the bottom with the button in it, and the content ends above the bar. Nothing is covered, and it’s where your thumb already is.'),
      p('If you build one, this line keeps it clear of the phone’s own strip:'),
      code('padding-bottom: env(safe-area-inset-bottom);'),
      h('What I’d do first next time'),
      p('I had designed for a computer and then squeezed it onto a phone, and every fix was a repair to that. It’s quicker to pick up a phone, hold it the way you normally do, and see where your thumb is. Put the most important button there and arrange everything else around it.'),
    ],
  },
  {
    slug: 'custom-color-palette-a-local-first-color-tool',
    title: 'You May Not Need a Login',
    excerpt: 'For a small tool, the address bar and the browser can do the job of accounts and a database.',
    date: '2027-01-02',
    tags: ['Case Study', 'Engineering'],
    content: [
      p('When you open a tool to do one quick thing, a sign-up form is the fastest way to make you leave. So my colour tool doesn’t have one. That raised a question: where does your work go?'),
      h('Into the link'),
      p('The colours you’re working on are in the address itself:'),
      code('customcolors.in/generate/EB3D30-1E8FEB-45A749'),
      p('That one decision gives you a lot for free. Sharing is copying the link. Bookmarks work, the back button works, and if the page crashes you reload it and everything is still there.'),
      h('Into the browser'),
      p('What you save stays on your own device. There’s no database to pay for, and no personal data that could leak, because I never receive any.'),
      h('When not to do this'),
      p('The price is that your work lives in one place. If you clear your browser’s data, it’s gone, and your phone doesn’t know what you saved on your laptop. For a handful of colours that’s fine, since you can always keep the link. For a diary or a customer list it wouldn’t be.'),
      p('A good question to ask before you build a login: what would somebody lose if this disappeared tomorrow? If the answer is "two minutes", leave it out.'),
    ],
  },
];

export default colorPalettePosts;

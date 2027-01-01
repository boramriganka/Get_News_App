// How CustomColors grows a palette. The figures come from running the tool itself.
const palette = {
  slug: 'custom-color-palette-case-study',
  kind: 'story',
  look: 'plain',
  title: 'When Nobody Can Read Your Brand Colour',
  promise: 'Some colours look great on a logo and can’t be read on a website. Here’s what to do about it.',
  category: 'case-studies',
  publishedAt: '2026-06-01',
  featured: true,
  sections: [],
  opening: [
    'I built CustomColors, a tool that turns a brand colour into all the colours a website needs. Bright ones are the hardest. Try to read the link below.',
  ],
  scenes: [
    {
      id: 'lightness', title: 'Make it darker, but keep it yours',
      say: ['This yellow on white is nearly invisible. Move the slider until you can read it, or let the computer find the closest colour that works.'],
      piece: 'Fit',
      then: [
        'Readability comes down to one number, the contrast between text and background. The web’s accessibility guidelines ask for 4.5. This yellow has 1.28.',
        'The search is simple. Keep the hue, change only the lightness, and stop at the first colour that passes, because that’s the one closest to yours. It works best in a colour system called OKLCH, where "lightness" means what your eye sees. In HSL, the one most people know, pure yellow and pure blue are equally light, and you can read only one of them on white.',
        'The result looks more like mustard than yellow. That’s the honest limit: a yellow dark enough to read on white isn’t yellow any more.',
      ],
    },
    {
      id: 'the-original', title: 'Use the real colour where you can',
      say: ['You don’t need the dark version everywhere. On a button you read the label, and black on yellow is easy to read. So the button keeps your exact colour, and only links and small text get the darker one.'],
      piece: 'Grown',
      then: ['Look at the dark side as well. On a dark page the yellow is easy to read and doesn’t have to change at all, and now it’s the blue that needs help. A brand colour is rarely wrong. It’s wrong in certain places.'],
    },
    {
      id: 'charts', title: 'Charts are where it gets unfair',
      say: ['Six evenly spaced colours look tidy. But about one man in twelve sees some colours differently. Switch to "Can’t see green" and try to follow a single line.'],
      piece: 'SeenAs',
      then: ['If colours differ only in hue, they fall together for somebody who can’t see that hue. What works for everyone is a difference in lightness too. So the tool picks each new colour by asking which one is hardest to confuse with the others, for the person who sees them worst.'],
    },
    {
      id: 'takeaway', title: 'If you remember one thing',
      say: ['Check your colours in the place where they’ll be used. A colour that looks good on its own tells you very little. Put the text on the background, look at the number, and change only what fails.'],
    },
  ],
  ending: {
    title: 'Try it with your colour',
    say: ['CustomColors shows it on a website, an app and a poster, and tells you what can’t be read.'],
    then: 'You don’t need an account.',
    link: ['Open CustomColors', 'https://customcolors.in'],
  },
};

export default palette;

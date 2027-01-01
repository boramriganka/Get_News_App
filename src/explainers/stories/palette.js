// How CustomColors grows a palette. Every figure was taken from the tool itself by running its code.
const palette = {
  slug: 'custom-color-palette-case-study',
  kind: 'story',
  look: 'plain',
  title: 'Building an Interface Out of One Colour',
  promise: 'How my colour tool turns a brand colour into the 41 colours an app needs, and what it does when yours can’t be read.',
  category: 'case-studies',
  publishedAt: '2026-06-01',
  featured: true,
  sections: [],
  opening: [
    'Say your brand colour is `#FFE400`, a strong yellow. Use it for a link on a white page and the contrast between the two is 1.28 to 1. The accessibility guidelines ask for 4.5. Nobody can read that link, and you can’t change the colour either, because it’s the brand.',
    'CustomColors is a tool I built for this kind of problem. You give it a colour, and it works out the rest of the interface around it. This is a description of how it decides, with the parts that matter running on this page.',
  ],
  scenes: [
    {
      id: 'forty-one', title: 'Why five colours aren’t enough',
      say: [
        'Most palette generators hand you five colours. CustomColors starts there too, and gives each one a job: background, text, accent, a second colour, and a soft fill for quiet areas.',
        'Then you try to build a screen with them and run out almost immediately. A card needs to stand off the page. The placeholder in a field should be lighter than the text, but still readable. The button needs a colour for when the pointer is over it and another for when it’s pressed. You need something for errors and something for success, and a chart with six lines needs six colours.',
        'Counted up, an ordinary app comes to 41: four surfaces, three strengths of text, three kinds of line, seven versions of the accent, two for the second colour, sixteen for the four kinds of message, and six for charts. Dark mode needs all of them again. That’s what the tool generates from your five.',
      ],
    },
    {
      id: 'lightness', title: 'Changing a colour without changing it',
      say: [
        'To make the yellow readable it has to get darker, and it should still look like the same yellow. HSL, the usual way to do that in CSS, is bad at it. Pure yellow and pure blue both have a lightness of 50 percent in HSL. Against white, the yellow has a contrast of 1.07 and the blue 8.59.',
        'I use OKLCH, which describes a colour by lightness, chroma (how strong it is) and hue, and where the lightness number matches what you see much more closely. Then the problem turns into a search. Keep the hue and the chroma, and walk away from the original lightness in both directions, half a percent at a time, until something passes:',
        '```\nfor (let step = 0.005; step <= 1; step += 0.005) {\n  for (const l of [original - step, original + step]) {\n    const candidate = fromOklch(l, chroma, hue);\n    if (contrast(candidate, background) >= 4.5) return candidate;\n  }\n}\n```',
      ],
      piece: 'Fit',
      then: [
        'The first colour that passes is also the closest one, so your colour moves no further than it has to. It’s a slow way to search, and it doesn’t matter, because there are at most 400 colours to try.',
        'There’s a complication. A screen can’t show every OKLCH colour, and a dark yellow as strong as `#FFE400` doesn’t exist on one. When the search gets to a colour like that, it lowers the chroma until the screen can show it, and leaves the lightness and the hue alone.',
        'The result for our yellow is `#7E7000`, with a contrast of just under 5 to 1 on white. It looks like mustard. I don’t have a fix for that. A yellow dark enough to read on white stops being yellow, and the best a tool can do is keep it in the family.',
      ],
    },
    {
      id: 'the-original', title: 'Keeping your colour where it works',
      say: [
        'If the tool replaced `#FFE400` everywhere, you’d rightly say it had thrown away your brand. So it only makes a readable version for the places that need one, and the original stays wherever it can do the job.',
        'A button is one of those places. You recognise a button by its label, and dark text on bright yellow is easy to read, so the button keeps the exact colour. What it might lose is its edge against a white page. For that there’s a separate darker version with a contrast of at least 3, used for outlines and icons.',
      ],
      piece: 'Grown',
      then: [
        'Hover and pressed states move the lightness by 4 and 8.5 percent. Normally they get darker, since pressing something should look like pushing it in. But try the orange, `#E4572E`. Its label is dark, and a darker orange would make that label hard to read, so the code notices and goes lighter.',
        'Links, tags and messages use the readable version. Each one is checked against every surface it might end up on, including its own tinted background, and it has to pass on the worst of them.',
      ],
    },
    {
      id: 'dark', title: 'Dark mode starts from the text colour',
      say: [
        'The first idea everybody has for dark mode is to flip the lightness of everything. You get a grey-black page that has nothing to do with the brand.',
        'A palette already contains a very dark colour, though, and that’s the text. So the dark side takes the text colour as its background, holds its lightness between 16 and 24 percent, and turns the chroma down until it’s calm enough to fill a screen. The old background becomes the new text in the same way.',
        'Shadows barely show on a dark page, so a card can’t be lifted with one. It gets lighter: 4.5 percent for a card, 8.5 for something below the surface like a text field.',
      ],
      then: [
        'The accent only moves if it has to. Our yellow has a contrast of 13.55 on the dark page and stays as it is, and there it can be used for links as well. A strong blue like `#1D4ED8` has the opposite problem. It’s fine on white and too dark at night, so it becomes `#265AE4`, which is the closest blue that reaches 3 to 1.',
      ],
    },
    {
      id: 'charts', title: 'Six chart colours nobody mixes up',
      say: [
        'The obvious way to get six chart colours is the colour wheel: take six hues, 60 degrees apart, and keep the lightness the same. It looks neat. Now switch the demo to how somebody with red-green colour blindness sees it. About one man in twelve has some form of it.',
      ],
      piece: 'SeenAs',
      then: [
        'With hue gone, colours of the same lightness collapse into each other. What keeps lines apart for everyone is a difference in lightness, and the wheel gives you none.',
        'So the tool doesn’t use the wheel. It starts with a pool of several hundred colours and removes the ones too faint for the background. Each of them is converted into what it looks like to four kinds of eyes: normal vision and three kinds of colour blindness, which are 3 by 3 matrices applied to the red, green and blue. The distance between two colours is the smallest of the four, which means the person who sees them worst decides.',
        'Then it picks. The first colour is your accent. The next is whichever colour in the pool is furthest from everything already picked, and that repeats until there are six. It’s a greedy method, so it isn’t guaranteed to find the best possible six, but it’s fast enough to run on every change, and the closest pair ends up about ten times further apart than with the wheel.',
      ],
    },
    {
      id: 'checks', title: 'What gets checked, and what doesn’t',
      say: [
        'All of this is code making decisions about colours I’ll never see, so the last step is to check the result. There’s a list of 61 pairs that have to be readable on each side: text on every surface, labels on every button state, each message on its own background. Running it over 500 palettes from the tool’s own generator, in light and dark, gave no failures.',
        'One thing isn’t on that list, because it can’t always be true. In dark mode a button has to be light enough to stand out from the page, with a contrast of 3, and dark enough to read its light label, with 4.5. The page and the label are 15.55 apart, which leaves the button somewhere between 3 and 3.46. `#1D4ED8` lands at 3.04. There’s hardly any room to change when you point at it, and its hover colour drops to 2.55. Across about a thousand palettes, something like this happens on 29 percent of the light and dark sides.',
        'That’s what the thin outline around every button is for. It has a colour of its own that always reaches 3 against the page, so the shape stays visible whatever the fill does. If you take the colours from the tool and leave out the outline, you lose that.',
        'There are also things it can only warn you about. An orange like `#E4572E` is so close to the red used for errors that a normal button can look like a delete button. The tool tells you, and leaves it to you, because picking a different brand colour isn’t its job.',
      ],
    },
  ],
  ending: {
    title: 'Try it with yours',
    say: ['The demos here use a small version of the system that I checked against the real one. The tool shows your colours on a website, a dashboard and a phone app, and exports them for CSS, Tailwind, shadcn/ui and Figma.'],
    then: 'It runs in the browser and there’s no account.',
    link: ['Open CustomColors', 'https://customcolors.in'],
  },
};

export default palette;

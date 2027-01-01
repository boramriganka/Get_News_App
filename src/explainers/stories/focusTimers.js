// A story: sections in order, for the page and for the static HTML. `say` comes before what is
// shown and `then` after it. Both take paragraphs and ``` code. `under` is folded away.
const focusTimers = {
  slug: 'a-timer-with-somebody-in-it',
  kind: 'story',
  title: 'A Timer With Somebody in It',
  promise: 'I built a focus timer where a person walks while you work. Here’s how it works, with the real thing to play with.',
  category: 'case-studies',
  publishedAt: '2026-12-25',
  featured: true,
  sections: [],
  opening: [
    'Most timers show you a number going down. I wanted mine to feel like going somewhere. You start working and somebody starts walking. If you pause, he waits. When your time is up, he has arrived.',
  ],
  scenes: [
    {
      id: 'the-valley', title: 'This is twenty-five minutes',
      say: ['Drag through a session. He’s carrying the post over the mountains.'],
      piece: 'Valley',
      then: ['These are pictures from the real timer, which isn’t a video. A video has one length, and you might want to work for ten minutes or for three hours. So everything in it is drawn live in the browser, and that’s where the interesting problems start.'],
    },
    {
      id: 'the-clock', title: 'Timers are easy to get wrong',
      say: ['The obvious way to build one is to subtract a second every second. Browsers stop doing that when your laptop sleeps. Try it here.'],
      piece: 'Clock',
      then: [
        'The one on the right doesn’t count. It remembers when it has to end, and works out the rest whenever it’s asked:',
        '```\nsecondsLeft = Math.round((endAt - Date.now()) / 1000);\n```',
        'If you ever build a timer, this one line saves you most of the trouble.',
      ],
    },
    {
      id: 'the-feet', title: 'Why some walks look fake',
      say: ['You’ve seen this in games: a character moves forward and the feet slide over the ground. You may not notice the feet, but you notice that something is off. Move the slider to the left.'],
      piece: 'Foot',
      then: ['Usually the body is moved first and the legs are animated on top, and the two never quite match. I did it the other way round. The code first decides where each foot stands, and keeps it there until it’s lifted. The hips follow from the feet and the knees follow from both.'],
    },
    {
      id: 'further', title: 'A longer session is a longer road',
      say: ['He has to arrive exactly when you’re done, whether you work for five minutes or five hours. The easy way is to slow him down until it fits. That’s what you see first.'],
      piece: 'Length',
      then: ['So his speed stays the same and the road gets longer. It’s built in front of him as he walks and taken away behind him, so a long road doesn’t need more memory than a short one.'],
    },
    {
      id: 'the-top', title: 'A fall that ends on the second',
      say: ['In another scene a steel top spins while you work and falls over when the time is up. The fall is real physics, and that’s a problem: a real fall takes as long as it takes, and a timer has to end on time.'],
      piece: 'SpinningTop',
      then: ['The trick is to work backwards. The computer simulates the fall once, before you need it, and measures how long it takes until the rim hits the table. Then it starts the fall exactly that long before the end. When you press Start, the top gets up, and that’s the same fall played in reverse.'],
    },
    {
      id: 'the-sentence', title: 'A drawing that’s never saved',
      say: ['Another scene writes a sentence in an invented language, one for each session. What it looks like depends on when you started, how long you worked and what you did.'],
      piece: 'Sentence',
      then: ['I don’t store these drawings anywhere. Those three facts are turned into one number, and the number decides every random choice in the drawing. The same session always gives the same sentence, so the app can simply draw it again. Games use the same idea to fit a whole world into a short code.'],
    },
    {
      id: 'the-steps', title: 'The day Everest had stairs',
      say: ['When I built a climb up Everest, the smooth snow turned into steps. The map was fine. The graphics chip was rounding.'],
      piece: 'Steps',
      then: ['To save work, the chip stores heights as small numbers with few digits. Near the sea that’s precise enough. At 6,000 metres there aren’t enough digits left, and the nearest heights it can store are four metres apart. The fix was to do that bit of the calculation myself, with bigger numbers.'],
    },
    {
      id: 'the-break', title: 'He takes breaks too',
      say: ['In an early version the timer said "rest" and he just stood there in the rain with his pack on.'],
      piece: 'Rest',
      then: ['Now he looks for a flat spot, sits down and makes something hot to drink. It’s easier to take a break when somebody else does.'],
    },
    {
      id: 'honest', title: 'How I made it',
      say: ['I didn’t type the code myself. I built this with Claude Code: I described what I wanted, looked at the result, and sent it back until it was right. It’s heavy for a website, and on an older computer it may not run smoothly.'],
      under: ['Whose work is in it', 'The heights come from open elevation data (Terrain Tiles on AWS, with data of ArcticDEM, EU-DEM, GMTED2010 and SRTM). One of the characters is mixed from ICT-FaceKit of the USC Institute for Creative Technologies, with a skin scan by Lee Perry-Smith (CC BY 3.0), base meshes of Blender Studio and a walk from mocap.cs.cmu.edu. Some ground uses scans by Poly Haven. Three scenes were inspired by the films Arrival and Inception and the game Death Stranding, and use none of their material.'],
    },
  ],
  ending: {
    title: 'This one is yours',
    say: ['It’s drawn from the moment you opened this page and the time you spent here.'],
    then: 'The timers are part of Dear Memory, my diary app.',
    link: ['Try them while you work', 'https://www.dearmemory.in/focus'],
  },
};

export default focusTimers;

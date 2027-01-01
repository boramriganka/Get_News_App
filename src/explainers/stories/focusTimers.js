// A story: sections in order, for the page and for the static HTML. `say` comes before what is
// shown and `then` after it. Both take paragraphs and ``` code. `under` is folded away.
const P = '/stories/timers/';

const focusTimers = {
  slug: 'a-timer-with-somebody-in-it',
  kind: 'story',
  title: 'A Timer With Somebody in It',
  promise: 'How the seven focus timers in my diary app work: the clock, the walking, a spinning top that has to fall on time, and a bug that put stairs on Everest.',
  category: 'case-studies',
  publishedAt: '2026-12-25',
  featured: true,
  sections: [],
  opening: [
    'Dear Memory is a diary app I built, and it has a focus timer in it. A countdown tells you how much time is left and nothing else. I wanted twenty-five minutes of work to feel like going somewhere, so in most of my timers there is a person who walks while you work. He stops when you pause, and he gets where he’s going when the session ends.',
    'There are seven of these places now. This is how they work, including the parts I got wrong first. Where I could, I put the real thing on the page so you can try it. The figure at the bottom of your screen is a flat version of the same walker. He goes as far as you scroll.',
  ],
  scenes: [
    {
      id: 'a-tree', title: 'One clock, seven places',
      say: [
        'The first version, in June, grew a tree while you worked. In July it was stars, one for every session you finished. In December I tried a painting of Mt Fuji with a light climbing the path, and that was the first one where you could look over and see how far along you were. The painting only lasted two days, but I kept the idea.',
        'The app has a single clock, and every place is just a view of it. On each frame a place is told how much of the session is over, how many seconds are left and whether the clock is running. It can’t start, stop or change anything. So you can switch from a staircase to Everest in the middle of a session and keep your minutes, and a bug in a mountain can’t damage the record of what you did.',
      ],
    },
    {
      id: 'the-clock', title: 'The clock saves when it ends',
      say: [
        'The obvious way to build a timer is to subtract one from a number every second. Browsers slow those ticks down in background tabs, and when the laptop sleeps they stop, so that kind of timer runs late. Mine saves the moment the session is due to end, and each tick works out what’s left from that:',
        '```\nsecondsLeft = Math.round((endAt - Date.now()) / 1000);\n```',
        'Start both of these and close the laptop.',
      ],
      piece: 'Clock',
      then: [
        'Pauses need some care as well. If you store a start and an end, a long lunch counts as focus time. I save a session as a list of stretches, one for every time the clock ran between a start and a pause, and add them up:',
        '```\nconst workedMs = (stretches) =>\n  stretches.reduce((sum, [from, to]) => sum + Math.max(0, to - from), 0);\n```',
        'There’s one case the app can’t work out for itself. If the computer was asleep when the session ended, the time is over but nobody knows whether you were working. When the app notices more than two minutes late, it doesn’t log the session. It asks you, and you can claim it or let it go.',
        'I also left out streaks. If you skip a week, the app doesn’t mention it.',
      ],
    },
    {
      id: 'the-feet', title: 'Why his walk looked wrong',
      say: ['I sent the first walk back because he seemed to weigh nothing. His feet were sliding. It happens when the speed of the body and the movement of the legs are set separately: they never match exactly, and the feet drift over the ground to make up the difference. Move the slider to the left to see it.'],
      piece: 'Foot',
      then: [
        'The fix is to work out the feet first. From the distance he has walked you can tell which stride he’s in and how far into it. For the first 62 percent of a stride the foot is on the ground, and its position doesn’t depend on anything that changes. After that it swings to the next spot:',
        '```\nconst at = distance / strideLength + (isLeft ? 0.5 : 0);\nconst stride = Math.floor(at);\nconst phase = at - stride;\n\nif (phase < 0.62) return plantedAt(stride);\n\nconst swing = ease((phase - 0.62) / 0.38);\nreturn between(plantedAt(stride), plantedAt(stride + 1), swing);\n```',
        'One stride is 1.40 metres, which is two steps. Everything else follows from the feet. The hips sit between them. For the knee you know where the hip and the ankle are, and that the thigh is 44.5 centimetres and the shin 43.5, and the law of cosines gives you the one place where the two bones meet. On a slope each planted foot takes its height from the ground at that spot, so one foot really does stand higher than the other.',
        'He also leans into a climb and slows down by up to a third when it’s steep. Nobody was filmed for this. The woman further down is the exception: her slow walk comes from a motion capture library at Carnegie Mellon.',
      ],
    },
    {
      id: 'the-stairs', title: 'The boy who used to fall',
      say: ['In one place a boy climbs a wooden staircase above the clouds, one step a minute. In the first version he could slip and fall, and there was a net to catch him. I took out both. If you’re trying to finish a chapter, you shouldn’t have to watch somebody fall.'],
      image: { src: `${P}stairs.webp`, w: 1440, h: 900, alt: 'A boy in a yellow jacket climbs a wooden staircase above orange clouds towards a golden tree. The timer reads 11:02, step 14 of 25.' },
      then: ['You can also pick a girl. They share one skeleton, so I only had to make each movement once. Her ponytail is the part that needed its own code: it’s a chain of small weights that hangs from the back of her head and follows a little late, with a check that keeps it out of her shoulders and her backpack. The birds in the tree came out far too big at first, and the commit that fixed it is called "birds as small as birds".'],
    },
    {
      id: 'further', title: 'Making a walk fit any session',
      say: ['A session can be five minutes or eight hours, and he has to arrive exactly when it ends. You could stretch one walk to fit, but then he creeps along in a long session. That’s what this shows first.'],
      piece: 'Length',
      then: [
        'So his speed stays the same and the road gets longer. On the Himalayan Trail there’s a post for every two and a half minutes, which makes ten posts for twenty-five minutes and ninety-six for four hours.',
        'An eight-hour road would be far too much land to keep in memory. The trail is laid ahead of him in pieces and removed behind him, so a long session costs no more than a short one. In the valley the land has to change completely between its five parts, and I do that swap inside thick mist, where you can’t see it happen. On Everest it’s blowing snow.',
      ],
    },
    {
      id: 'the-top', title: 'A spinning top that falls on time',
      say: ['One of the places is a steel top on a walnut table. It spins while you work and falls over when the time is up. I didn’t animate the fall. It’s a physics simulation, and that gave me a scheduling problem, because a real fall takes as long as it takes and a timer has to end on the second.'],
      piece: 'SpinningTop',
      then: [
        'The top starts as an outline, 35 points from the ball it stands on to the knob you’d hold it by. The code cuts that shape into 4,000 thin discs of steel and adds up the mass, the height of its centre, and how hard it is to turn around each axis:',
        '```\nfor (let i = 0; i < 4000; i += 1) {\n  const y = (i + 0.5) * h;\n  const r = radiusAt(y);\n  const dm = 7.8 * Math.PI * r * r * h;    // grams of steel\n\n  m  += dm;\n  up += dm * y;\n  I3 += 0.5 * dm * r * r;                  // around its own axis\n  I0 += dm * (0.25 * r * r + y * y);       // tipping over its foot\n}\n```',
        'That comes to 52 grams, with the centre 2.2 centimetres above the table. From those numbers you also get the speed below which it can’t stay up, which for this top is 37 turns a second. A session starts at about 80 turns a second and wears down to 35, however long it is.',
        'For the fall, the simulation runs once, in steps of a ten-thousandth of a second, and I keep the result as a recording. In that recording the rim hits the table after 0.7 seconds. I play everything five times slower than real life, so the fall needs 3.5 seconds on screen. When the clock has 3.5 seconds left, the recording starts, and the rim touches the table at zero.',
        'When you press Start the top gets up again. That’s the same recording played backwards.',
        'The top on this page runs the physics files from the app, unchanged. Only the drawing is simpler here. In the app the room, the table and the reflections in the steel are ray traced.',
      ],
    },
    {
      id: 'the-sentence', title: 'A drawing I never have to save',
      say: ['Another place writes one sentence in a language that doesn’t exist, in ink, as a ring. Its look depends on when you started, how long the session is and what you were working on. Change those and see.'],
      piece: 'Sentence',
      then: [
        'The three values are turned into one number, and that number seeds the random generator:',
        '```\nconst seed = hash([start, minutes, kind].join("|"));\n```',
        'A seeded generator gives the same "random" values every time, so the same session always produces the same drawing. I don’t store any pictures. When you open an old session, its sentence is drawn again from those three values.',
        'In the app a sentence is made of about two hundred thousand small touches of ink. Each of them has a number between 0 and 1 that says when it appears. To draw the sentence at 40 percent, the code draws every touch with a number below 0.4. It means the drawing doesn’t have to remember what it did before, so pausing, reloading and resizing the window all work without extra code.',
        'What you were working on changes the handwriting. Deep work makes heavier words, learning branches more, and meetings leave a lot of small marks.',
      ],
    },
    {
      id: 'the-valley', title: 'A real valley in a hundred kilobytes',
      say: ['In this one a courier carries the post over the mountains, and the camera follows him without a cut. Drag through a session.'],
      piece: 'Valley',
      then: [
        'The valley is Þórsmörk in the south of Iceland, 26 by 17 kilometres, from open elevation data. Downloading the raw heights would have been slow, so they’re packed into an image of about a hundred kilobytes.',
        'The trick is not to store the heights. For every dot you can guess the height from the dots you already have, as left plus above minus the one diagonally between them. On most ground that guess is nearly right. The image only stores how far off it was, and since that’s close to zero almost everywhere, it compresses very well. To read it back you make the same guess and add the difference.',
        'The moss, the rivers and the rain are computed in the browser from those heights. I could have rendered a video instead, and it would have looked better on a slow phone. But a video has one length, and a session here can be anything up to eight hours, in six kinds of weather. I also cheated a little: the mountains are a third taller than they are in Iceland.',
      ],
    },
    {
      id: 'the-steps', title: 'The bug that put stairs on Everest',
      say: ['When I built Everest, the snow on a Mac came out in terraces, like rice fields. The height data was fine. The numbers were being rounded on their way through the graphics chip.'],
      piece: 'Steps',
      then: [
        'To get the height between two dots I let the chip blend them, which is what texture filtering does. Apple’s chips do that blending in 16 bits. A 16-bit float has 11 binary digits for its value, and between 4,096 and 8,192 those digits can only count in steps of 4. Down in the valley, at 300 metres, the steps are 25 centimetres and easy to miss. At 6,000 metres the ground can only change four metres at a time.',
        'The fix was to stop using the built-in filtering. The shader now fetches the neighbouring dots itself and blends them in 32 bits. The slider above uses the real spacing of 16-bit numbers, so you can see where the steps begin.',
      ],
    },
    {
      id: 'everest', title: 'The climb itself',
      say: ['The route goes up the South Col from Base Camp, with its real heights.'],
      piece: 'Everest',
      then: ['The elevation data comes from a radar mission that flattened sharp peaks, so I corrected five of the summits by hand. Anything above 5,000 metres is drawn a tenth higher than it is. You can also have it show how much oxygen is left compared with sea level. He uses an ice axe with every second step, and it stays in the snow until he pulls it out, for the same reason his feet stay put.'],
    },
    {
      id: 'tea', title: 'Reusing a mountain as a tea garden',
      say: ['The mountain trail had its own engine for ground, walking and camera. When I wanted a tea garden like the ones in Assam, I didn’t want to write all that again, so I pulled the engine out and made both places use it.'],
      image: { src: `${P}tea.webp`, w: 1440, h: 900, alt: 'Rows of tea under a blue sky, tall shade trees, and a small figure walking along an earth lane.' },
      then: [
        'A refactor like that can quietly change how the old place looks. To be sure it hadn’t, three pictures of the mountain were rendered before and after and compared pixel by pixel. They were identical.',
        'The garden is about 862,000 triangles on a desktop and 647,000 on a phone. Plants that look the same are sent to the graphics chip once and drawn many times, which keeps it to 73 draw calls. At the end of a session he climbs the steps of a planter’s house, leans his umbrella on the bench, and there’s a cup of tea waiting.',
      ],
    },
    {
      id: 'the-wait', title: 'Ten seconds of black screen',
      say: ['None of this matters if people leave before it loads. On a slow phone the first version showed a black page for about ten seconds.'],
      piece: 'Wait',
      then: [
        'There were three reasons. Every page of the app, the charts and the text editor were downloaded before anything could show. The app waited for its database to say which theme to use. And the scene, the character and the sky were requested one after the other, when they could have been requested together.',
        'Splitting the code took the first download from 645 kilobytes to 206. A small blurred picture of the place now shows straight away, and the live scene fades in over it. If you’ve been there before, the picture is how you left it.',
        'The live scene itself still takes 5.8 seconds. I measured all of this on a simulated phone, with a 9 megabit connection, 150 milliseconds of delay, a processor slowed down four times and no graphics card.',
      ],
    },
    {
      id: 'the-break', title: 'Giving him something to do on a break',
      say: ['For a while the timer said "rest" and he just stood there in the rain with a full pack on his back. It looked like a bug, and in a way it was.'],
      piece: 'Rest',
      then: ['Now he walks on until the ground is level, puts the pack down, sits on it and makes something hot to drink. The code has to check where he’s allowed to sit: not in the river, not on a ladder, not next to a crevasse. A pause shorter than two seconds is ignored, so he doesn’t start sitting down when you hit pause by mistake. If you were in another tab when the break began, he’s already sitting when you come back.'],
    },
    {
      id: 'her', title: 'The woman at the glass',
      say: ['The place that writes the sentences is a hall with a glass wall, and a woman stands in front of it. Her face took longer than any other part. These are lines from the commit log:'],
      notes: [
        'lids that slide on the eyeball',
        'soft hairline, nothing across the ears',
        'eyes that meet in what she looks at',
        'brows where they belong, smaller ears',
        'a mouth that opens in awe without turning down',
        'the eye stays behind the lid through the whole blink',
      ],
      image: { src: `${P}feelings.webp`, w: 1200, h: 1032, alt: 'The same woman six times: neutral, concentration, apprehension, curiosity, recognition, quiet awe.' },
      then: ['Her head is a mix of several face scans that a university publishes for free, so she doesn’t look like any one person in the set. Her eyelids follow the surface of the eyeball, and both eyes turn towards the same point, which is what stops her from looking past you. In most sessions you only see her from behind.'],
    },
    {
      id: 'the-glass', title: 'How much mist',
      say: ['Behind the glass are large creatures with seven limbs, standing in lit mist. They write the sentence: one of them walks up, puts the end of a limb on the glass, and the ink comes out of it. We went back and forth on the amount of mist for a long time, because with too little of it they look like models and with too much you see nothing.'],
      piece: 'Mist',
      then: ['The slider here is a simple blur over a picture, so you get the idea. In the hall the mist is a volume with light in it, and it moves when something walks through.'],
    },
    {
      id: 'honest', title: 'How I built it, and what’s still wrong',
      say: [
        'I didn’t type this code. I built the timers with Claude Code over three days and more than a hundred and fifty messages. My part was deciding what each place should be, looking at the result and sending it back when something was off. Some of those messages were a page long and some were two words.',
        'It was all made on a machine without a graphics card, so I can’t promise how smooth it is on yours. The hall downloads almost eight megabytes on a first visit, which is too much. And three of the places started from things other people made: the films Arrival and Inception and the game Death Stranding. I didn’t use any of their pictures, sounds or models.',
      ],
      under: ['Whose work is in it', 'The heights come from open elevation data (Terrain Tiles on AWS, with data of ArcticDEM, EU-DEM, GMTED2010 and SRTM). Her head is mixed with ICT-FaceKit of the USC Institute for Creative Technologies, the finest relief of her skin comes from a scan by Lee Perry-Smith (CC BY 3.0), and her body started from the free base meshes of Blender Studio. The new ground uses scans by Poly Haven. The slow walk is from mocap.cs.cmu.edu. The music is played by YouTube from the artists’ own channels.'],
    },
  ],
  ending: {
    title: 'Your sentence',
    say: ['This one is drawn from the time you opened this page and how long you stayed, with the same code as above.'],
    then: 'The timers are part of Dear Memory. They run in the browser.',
    link: ['Open the timers', 'https://www.dearmemory.in/focus'],
  },
};

export default focusTimers;

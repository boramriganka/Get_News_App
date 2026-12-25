// A story: scenes in order, for the page and for the static HTML. `say` comes before what is
// shown and `then` after it. `under` is the engineering, folded away.
const P = '/stories/timers/';

const focusTimers = {
  slug: 'a-timer-with-somebody-in-it',
  kind: 'story',
  title: 'A Timer With Somebody in It',
  promise: 'I wanted twenty-five minutes to feel like going somewhere. Seven focus timers, how they were built, and everything I sent back.',
  category: 'case-studies',
  publishedAt: '2026-12-25',
  featured: true,
  sections: [],
  opening: [
    'Look at a countdown for a while. It takes a second away. Then it takes another one.',
    'So I put somebody in mine. He starts walking when I start working. If I stop, he waits. When the time is up, he has arrived.',
    'He is at the bottom of your screen. He goes as far as you read.',
  ],
  scenes: [
    {
      id: 'a-tree', title: 'First it was a tree',
      say: [
        'That was June. The longer you worked, the more tree there was. In July it was stars, one in the night sky for every session you finished.',
        'They were pretty. You sat outside and watched them fill up.',
        'In December I tried a mountain: a painting of Mt Fuji, and a light that climbed the path while the minutes went by. Halfway through the session it was halfway up. Now you could look over and see where you were.',
      ],
      under: ['One timer, many places', 'Every place is only a view. There is one clock for the whole app, and each place is handed three things: how much of the session is over, how many seconds are left, and whether it is running. That is why you can change from a staircase to Everest in the middle of a session and the minutes do not notice. A new place brings its own land, light and ending, and no clock.'],
    },
    {
      id: 'the-stairs', title: 'Then a boy on some stairs',
      say: ['One step a minute, above the clouds, up to a golden tree. The steps behind him stay lit.', 'In the first version he could fall. There was a net for it. I took out the fall and the net. You are trying to finish a chapter. You do not need to watch somebody fall while you do it.'],
      image: { src: `${P}stairs.webp`, w: 1440, h: 900, alt: 'A boy in a yellow jacket climbs a wooden staircase above orange clouds towards a golden tree. The timer reads 11:02, step 14 of 25.' },
      under: ['The boy, the girl and the birds', 'He and the girl share one skeleton, so every movement was made once. Her ponytail is the exception: it hangs from the back of her head as a chain of small weights that follow late, and it is kept out of her shoulders and her pack. The birds in the tree were too big at first. The commit that fixed it is called "birds as small as birds".'],
    },
    {
      id: 'the-feet', title: 'Something was wrong with his feet',
      say: ['I sent his walk back. He moved along, and he weighed nothing. Watch the ground under him, then move the slider to the left.'],
      piece: 'Foot',
      then: ['A foot that is down stays where it is. In the code that walks the courier, that is the first sentence. The hips follow from the feet, the knees from the hips, and the pack comes a little late.'],
      under: ['How he is put together', 'A foot is on the ground for 62 percent of a stride. One stride is 1.40 metres, two steps of 70 centimetres. Where a foot lands is worked out from the land that is drawn there, so on a slope one foot really stands higher than the other. The knee is wherever a thigh of 44.5 and a shin of 43.5 centimetres leave it. He leans into a climb, slows down by up to a third on a steep one, and breathes harder. The walker on this page follows the same rules.\n\nNobody recorded a person for this. The woman in the hall is different: her slow walk comes from a motion library of Carnegie Mellon University.'],
    },
    {
      id: 'further', title: 'Two hours is further, not slower',
      say: ['A session can be five minutes or eight hours, and he has to arrive exactly at the end. The obvious way is to slow him down until it fits. That is what you see first.'],
      piece: 'Length',
      then: ['So the road is as long as your time. On the Himalayan Trail there is a post for every two and a half minutes, and it lights up when he passes. Ten posts for twenty-five minutes. Ninety-six for four hours.'],
      under: ['Land that never runs out', 'The trail is laid ahead of him in stretches and taken away behind him, so a long session is not a big one. In the valley the five parts follow each other in thick mist, and in there one piece of land is exchanged for the next. On Everest it is blown snow. You never see a cut until he puts down his pack.'],
    },
    {
      id: 'the-clock', title: 'What the clock may not do',
      say: ['Underneath all of it is a clock, and it has manners. Start these two and close the laptop.'],
      piece: 'Clock',
      then: ['Miss a week and nothing happens. No streak breaks, because none is counted. The guide to the app has a line about it: a gap is only a gap.'],
      under: ['Stretches', 'A session is saved as a list of stretches, each from one moment to another, for every time the clock ran between a start and a pause. Focus time is the sum of those and nothing else, so a pause cannot be counted by accident, however long it was. The end is kept as a moment in time, which is why a reload, a sleeping tab or a second window all agree. If two tabs finish the same session, one record is kept.'],
    },
    {
      id: 'tea', title: 'The tea is already poured',
      say: ['A lane of red earth between rows of tea, the way the gardens are in Assam, with tall shade trees whose feet are painted white. At a puddle he looks down, goes round it, and holds on to the strap of his bag.', 'When your time is up he climbs the steps of a planter’s house. He leans his umbrella against the bench. There is a cup waiting for him, and the mist lifts while he drinks it.'],
      image: { src: `${P}tea.webp`, w: 1440, h: 900, alt: 'Rows of tea under a blue sky, tall shade trees, and a small figure walking along an earth lane.' },
      then: ['I wanted the last second of a session to look like that.'],
      under: ['What a garden costs', 'About 862,000 triangles in 73 draw calls on a desktop, 647,000 on a phone. Before this garden, the mountain trail had its own engine. Now they share one for ground, walking and camera. To be sure nothing had changed on the mountain, three pictures of it were taken before and after and compared. Not one dot was different.'],
    },
    {
      id: 'the-top', title: 'It falls on time',
      say: ['Fifty-two grams of steel on a walnut table, spinning while you work. Nobody drew the fall. It has a shape and a weight, and below thirty-seven turns a second a top like this cannot stand.'],
      piece: 'SpinningTop',
      then: ['A real fall takes as long as it takes. A timer has to end on the second. So the fall is worked out first, and the session is counted back from it. The rim touches the table at zero, after five minutes or after two hours.', 'The one you just spun is not a copy for this page. It is the code from the app.'],
      under: ['How to make a top', 'It begins with an outline: 35 points from the ball it stands on to the end you hold. Cut that into 4,000 thin slices of steel and you know its weight, where the middle of it is, and how hard it resists being turned. The critical speed follows from those.\n\nWhile it spins it does what heavy tops do: it leans, goes round slowly, and nods. When it falls it is a rigid body with friction, worked out in steps of a ten-thousandth of a second, once, and kept. Everything is shown five times slower than it would be. When you press Start it gets up the way it fell, because that is the same film, backwards.\n\nOn this page only the drawing is simpler. In the app the room, the table and the reflections are drawn as well, one ray of light for every dot.'],
    },
    {
      id: 'the-sentence', title: 'A sentence that takes as long as you do',
      say: ['Another place writes. The language does not exist. What the sentence looks like depends on when you began, how long you stayed and what you were doing.'],
      piece: 'Sentence',
      then: ['At forty percent you see the ink whose moment has come. In the app a sentence is about two hundred thousand touches of it, and each one knows when it is due. It never gets ahead of you.', 'None of them is saved. The same session writes the same sentence, so it can always be written again.'],
      under: ['The grammar', 'Strands make the ring. Where ink ran together there is a word, and longer sessions have more of them. Deep work writes heavy words, learning branches a lot, meetings leave many small marks, rest lets the ink drift. The ink is carried by a slow current that is worked out once for each sentence, so everything in one ring drifts in the same water.\n\nIt grows out of four to six places at once, in both directions, and the last gap closes at the end.'],
    },
    {
      id: 'the-valley', title: 'One long shot',
      say: ['Somebody carries the post over the mountains. The camera follows him and does not cut until he puts the pack down. Drag through a session.'],
      piece: 'Valley',
      then: ['The valley exists. It is Þórsmörk, in the south of Iceland: 26 by 17 kilometres of real heights, packed into a picture of about a hundred kilobytes. The moss, the rivers and the rain are worked out from that while you watch.'],
      under: ['Heights in a small picture', 'Each dot does not hold a height. It holds how much the ground differs from what the dots to the left and above would make you expect, and that is nearly nothing almost everywhere, so it packs down small. The mountains stand a third higher than they do in Iceland.\n\nA film made in advance would have had one length and one kind of weather. This fits any session and has six. The newest version, not live yet when I wrote this, lays scans of real moss, lava and gravel over the heights.'],
    },
    {
      id: 'the-steps', title: 'The mountain had stairs in it',
      say: ['Then there was Everest, and on a Mac the snow came down in terraces. There was nothing wrong with the snow. It was the numbers.'],
      piece: 'Steps',
      then: ['Apple’s graphics chips keep a mixed height in 16 bits. Down in a valley you would never know. At six thousand metres the smallest step such a number can take is four metres, and he was walking up those.'],
      under: ['Why four metres', 'A 16-bit number has eleven digits, in binary, for its value. Between 4,096 and 8,192 they are spent on the big part, and what is left can only count in fours. The picture asks the chip for a height between two dots, and the chip mixes the neighbours and rounds. The fix is to fetch the neighbours and mix them in our own code, in 32 bits. The slider above uses the real spacing.'],
    },
    {
      id: 'everest', title: 'The second mountain',
      say: ['The painted Fuji lasted two days. Beside this one it looked pale, so it went, all two megabytes of it.'],
      piece: 'Everest',
      then: ['The axe goes into the snow beside every second step and stays there until it is pulled out. He never stands still for long. At the top he sits down by the flags.'],
      under: ['Air', 'The way is the South Col route, from the tents of Base Camp, with its real heights. If you like, it tells you how much air is left compared with the sea. Five of the summits had to be put right by hand, because the radar that measured them made them too low. What stands above 5,000 metres is a tenth higher here than it is there.'],
    },
    {
      id: 'the-wait', title: 'Ten seconds of nothing',
      say: ['All of this is lovely if you get to see it. On a slow phone you looked at a black page first.'],
      piece: 'Wait',
      then: ['Now there is a small, soft picture of the place straight away, and the live one fades in over it. The next time, it is the picture of how you left it.'],
      under: ['Where the time went', 'Every page, the charts and the text editor came down before anything could show. The app waited for its database to say which theme it had. The scene, its character and its sky were asked for one after the other.\n\nBefore the first page there were 645 kilobytes of code to fetch, now there are 206 and the page itself. The times were measured with a simulated phone: 9 megabits, 150 milliseconds of delay, a processor slowed down four times. The live scene still takes 5.8 seconds there, without a graphics card.'],
    },
    {
      id: 'her', title: 'Teaching her to look',
      say: ['In front of the glass stands a woman. Her first head was wrong, so she was given another, made from measured faces and mixed until it was nobody’s.', 'After that it was small things. These are lines from the log.'],
      notes: [
        'lids that slide on the eyeball',
        'soft hairline, nothing across the ears',
        'eyes that meet in what she looks at',
        'brows where they belong, smaller ears',
        'a mouth that opens in awe without turning down',
        'the eye stays behind the lid through the whole blink',
        'she recognises something when they meet',
      ],
      image: { src: `${P}feelings.webp`, w: 1200, h: 1032, alt: 'The same woman six times: neutral, concentration, apprehension, curiosity, recognition, quiet awe.' },
      then: ['In most sessions you only see her from behind. I still wanted her to have a face.'],
      under: ['What is under her skin', 'Her head is a blend in a space of real scans that a university gives away freely, so she resembles no one in it. Light that enters her skin comes out a little further on, which is why ears glow. Her lids lie on the eyeball and close with it, her tears have an edge, and both eyes turn to the same point.'],
    },
    {
      id: 'the-glass', title: 'What is behind the glass',
      say: ['They are very large and have seven limbs each, and they stand in lit mist. How much mist was a long conversation. Your turn.'],
      piece: 'Mist',
      then: ['For a while the writing simply appeared. That bothered me. If there is writing, somebody has to be writing. So now one of them walks up, lays the end of a limb on the glass, and the ink runs out of it.'],
      under: ['Three of them, sometimes', 'There can be one, two or three of them, and it is left to chance. In the newest version they talk: every sentence takes seven seconds, in a session of two minutes or of two hours, and a longer session has more of them. The last one is yours. It closes when the time is up.\n\nThe mist in the piece above is a simple blur laid over a picture, to give you the feeling of the slider. In the hall it is a volume with light in it, and it moves when somebody walks through.'],
    },
    {
      id: 'the-break', title: 'The break was a lie',
      say: ['The timer said rest, and he stood in the rain with everything on his back and did not move.'],
      piece: 'Rest',
      then: ['Now he goes on until the ground is level. He puts the load down, takes the top case off it and sits on that. He has a small stove. He holds the cup with both hands, he looks round, he leans back to see the sky. The rain lets up while he sits.', 'You are supposed to be resting too. It is easier when somebody else sits down first.'],
      under: ['Where he may sit', 'Not in the river, not on a ladder, not at the edge of a crevasse. A pause of less than two seconds is no reason to sit down. If you look away and come back, he is already sitting. The things he does come one after another and never the same twice in a row. On a long break he stretches out his legs.\n\nUntil then his head had been about a tenth too large for his body. It is the right size now, and his shoulders are broader. This part was finished on the day I wrote this and is not live yet.'],
    },
    {
      id: 'honest', title: 'What I do not know',
      say: [
        'I did not type this code. I built it with Claude Code, over three days and more than a hundred and fifty messages. I said what was wrong and sent it back. Some messages were a page long. Some were two words.',
        'All of it was made on a machine without a graphics card, so I cannot promise how smooth it is on yours. The hall fetches almost eight megabytes on a first visit, and that is too much.',
        'Three of the places began with things other people made: the films Arrival and Inception, and the game Death Stranding. None of their pictures, sounds or models are in here.',
      ],
      under: ['Whose work is in it', 'The heights come from open elevation data (Terrain Tiles on AWS, with data of ArcticDEM, EU-DEM, GMTED2010 and SRTM). Her head is mixed with ICT-FaceKit of the USC Institute for Creative Technologies, the finest relief of her skin comes from a scan by Lee Perry-Smith (CC BY 3.0), and her body started from the free base meshes of Blender Studio. The new ground uses scans by Poly Haven. The slow walk is from mocap.cs.cmu.edu. The music is played by YouTube from the artists’ own channels.'],
    },
  ],
  ending: {
    title: 'This one is yours',
    say: ['It says when you came, how long you stayed, and that you were reading. Nobody else has it.'],
    then: 'He has sat down. If you want him to come along tomorrow, he lives in Dear Memory.',
    link: ['Open the timers', 'https://www.dearmemory.in/focus'],
  },
};

export default focusTimers;

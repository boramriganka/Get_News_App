// How a drawing tool works, by making a poster with one. Nila and her street are made up. The
// tool is not: every picture on the page runs `board.js`.
const kiteDay = {
  slug: 'build-a-drawing-tool',
  kind: 'story',
  look: 'kites',
  title: 'Kite Day',
  promise: 'Take a kite. Go on, pull one down. By the end of this page you will know how your finger found it, and you will have a poster of your own.',
  category: 'apps',
  publishedAt: '2026-12-25',
  featured: true,
  sections: [],
  opening: [
    'Nila is nine. On Sunday her street flies kites, and she is making the poster in the browser, on her mother’s old laptop.',
    'She puts a kite in the sky, moves it a little, and goes on. She has no idea how much had to happen for that.',
  ],
  scenes: [
    {
      id: 'who-remembers', title: 'Who remembers the kites?',
      say: ['Somebody has to know where each kite is. Either the browser keeps every one of them, or it gets a picture and forgets. Add kites until it hurts.'],
      piece: 'Remember',
      then: ['When the browser remembers, each kite is a thing you can click and ask. When you paint, there are only coloured dots left, and you have to remember everything yourself. That is more work, and it is how you get to thousands.'],
      under: ['The four ways, and when to take which', 'HTML elements and SVG are remembered by the browser. Text can be selected, a screen reader finds it, lines stay sharp. For a board with a few hundred cards that is the better choice, and quicker to build.\n\nCanvas, WebGL and WebGPU only paint. With the last two, the graphics chip does the painting, so tens of thousands of shapes are fine, but even text is something you have to build.\n\nMost serious tools mix them. The drawing is on a canvas. Over it lies a layer of ordinary elements for menus and handles, and when you edit a text, a real text field is put exactly in place.\n\nDo not let that choice into your data. A kite is a kind, a place, a size, an angle and a colour. How it gets painted is somebody else’s business. Then you can change the painter later, or test without a screen.'],
    },
    {
      id: 'the-needle', title: 'What did she click?',
      say: ['Nila clicks where two kites cross. The canvas cannot tell her which one it was. It is only paint. So pull the poster apart and let a needle down.'],
      piece: 'Layers',
      then: ['What was painted last lies on top. So you ask from the top down, and the first one that says “yes, that is me” gets the click.'],
      under: ['Asking a kite that is turned', 'A kite is tilted, which makes “are you here?” awkward. So do not turn the kite. Turn the point back by the same angle, and ask a kite that is straight.\n\nA thin line needs some kindness: nobody hits a line one pixel wide. Ask how far away the point is, and accept a few pixels, measured on the screen, so that it feels the same at any zoom. Handles too: paint them small and accept a wide area around them.\n\nThere are rules that people expect without being able to name them. Shift adds to the selection. Locked and hidden shapes are skipped. A click on a group takes the group, and a double click goes inside. If you press on one of several chosen shapes, all of them stay chosen, because you may be about to drag them.'],
    },
    {
      id: 'quarters', title: 'Now with six hundred',
      say: ['Asking everybody is fine for five kites. It has to happen again for every tiny movement of the pointer, though.'],
      piece: 'Search',
      then: ['Cut the sky into four. Cut a quarter again if it is still crowded. Now you only go to the corner where the pointer is, and hardly anybody has to be asked.'],
      under: ['One index, four uses', 'This one is called a quadtree. A plain grid of equal squares is easier, and good if things have similar sizes. An R-tree, made of boxes that hold boxes, copes better with very large next to very small.\n\nOnce you have it, it helps in more places: which shapes are in the window, which ones a selection frame touches, and which are near enough to line up with. It has to be kept up to date when something moves, so while you drag, only the one shape is taken out and put back.'],
    },
    {
      id: 'the-glass', title: 'The glass',
      say: ['Nila zooms in to put a kite exactly right. Drag the red one, and watch its pale twin.'],
      piece: 'Glass',
      then: ['Under a glass of two, your finger travels twice as far as the kite does. Forget to divide, and the kite runs away from your hand. Nearly everybody who builds one of these makes that mistake once.'],
      under: ['Three kinds of places', 'The screen has pixels. The sheet has units of its own. And a group of shapes has its own starting point. The same kite has a different position in each.\n\nPlace on the sheet = (place on the screen − shift) ÷ zoom. Do this at the entrance, as soon as the pointer says something, and use only sheet units from there.\n\nZooming towards the finger is a good test. Find out which point of the sheet is under it, change the zoom, then shift the view until the same point is there again.\n\nHandles, frames and guide lines are painted in screen pixels. Your finger does not shrink when you zoom out.'],
      more: [['What belongs to the poster, and what only to you', 'Zoom is not part of the poster. Neither is what you have selected, or a kite you are still holding. If the zoom were saved in the file, two people looking at different corners would be in conflict, and undo would take you back through every zoom.\n\nWhat is in the file: each shape with a permanent id, a kind, a place, a size, an angle, and a parent if it is in a group. Its place is measured from the parent. Then moving a group changes one number and not two hundred. If you take a shape out of its group, its numbers have to change so that it stays where you see it.\n\nKeep a table by id, to find a shape at once, and a list of ids for the order from back to front. Photos are stored elsewhere, and the shape only has their name.']],
    },
    {
      id: 'pull', title: 'Pull a corner',
      say: ['Make the red kite bigger. Then turn it by the round knob. Look at the dots your hand leaves.'],
      piece: 'Pulling',
      then: ['While you hold it, nothing has been decided. It is only a preview. When you let go, all of that becomes one change. If you press Escape, it never happened.'],
      under: ['Measured from the start', 'When you take hold, three things are noted: where the pointer was, how the shape was, and what you are doing. Each picture is worked out from that start. If you add up all the small steps, the rounding errors add up as well, and the kite slowly slips from under the finger.\n\nWhen you pull a handle, the one across from it stays. On a turned kite the movement is first turned into the kite’s own directions. Think about a smallest size, and about somebody pulling the left edge past the right one. In most tools Shift keeps the proportions, and Alt works from the middle.\n\nSeveral shapes at once all move by the same distance. If they all get the same position, they end up in a pile.\n\nAnd whoever types 120 into the field for “x” must take the same path as somebody who drags it there.'],
    },
    {
      id: 'magnets', title: 'A little help',
      say: ['Nila wants the kite straight under the sun. Her hand is almost right. The last three pixels are the computer’s job.'],
      piece: 'Magnets',
      then: ['Each shape has three lines from top to bottom and three across: both edges and the middle. A middle looks for a middle and an edge for an edge. If two are nearly in line, yours jumps, and a pink line tells you why. Too much help is worse than none.'],
      under: ['Why it lets go again', 'Up and down and left and right are decided separately. The limit is measured in pixels of the screen, so when you zoom in, you can place things finely.\n\nThe important part: compare the place where your finger wants the kite to be, and not the place it has jumped to. Otherwise it gets stuck on the first line and never comes off.\n\nOnly compare with what can be seen and is near. Leave out the shapes you are moving, or a kite will line up with itself. Leave a key to switch it all off. Equal gaps between three things in a row are the same idea, with gaps in place of edges.'],
    },
    {
      id: 'one-door', title: 'One door',
      say: ['The poster is finished, and her mother locks it. A kite can be moved in more ways than you would think, though.'],
      piece: 'Doors',
      then: ['If everybody has their own way in, you have to remember every one of them, for every new rule. With one door there is one lock, and the entrance that somebody builds next month is locked too.'],
      under: ['Wanting and doing', 'Two kinds of message go through that door. “Move what I have selected to the right” is what somebody wants. It is called a command, and it depends on what is selected on your screen. “Kites 17 and 23 moved by 10” is what was done. That is an operation, and it means the same tomorrow, or on another computer.\n\nSave, undo and send operations. Never commands, because on my screen “the selection” is a different one.\n\nList the commands in one place, each with its name, its key, when it is allowed and what it does. The menu, the button, the shortcut and the search box all read that list. Then the button is grey at the same moment as the shortcut does nothing.'],
      more: [
        ['Two people, one poster', 'Send the operations and you are most of the way there. For each property of each shape, whatever reaches the server last counts. You change the colour while I change the width, and both are kept.\n\nWhile your own change is not confirmed yet, ignore older values from the server, or the kite jumps back for a moment.\n\nThe tree of groups is harder. I put group A into B while you put B into A, and now both hang in the air. The server has to refuse the second one. For the order from back to front, use fractions: between 1 and 2 comes 1.5, and nobody else has to change. If I delete what you are painting, deleting usually wins.\n\nOther people’s pointers are sent often and never saved. If two people type into the same text, you need [another idea](/explained/build-a-shared-document-editor).'],
        ['Plugins, and people who cannot see the canvas', 'A plugin is a stranger’s code at work on your poster. It runs in a locked room, sees the drawing only by way of a few functions, and uses the same door as everybody. All it did is undone in one step. Keep those functions few. You can add to them later and hardly ever take one away.\n\nA canvas is a picture, so somebody with a screen reader hears nothing. A list of the layers, made of ordinary elements, is a mirror of the drawing that can be read: choose a kite there, and it is chosen on the canvas. Say aloud what happens, such as “3 shapes selected”. Edit text in a real text field, so that dictation and Japanese work. And if everything is a command, everything can have a key. Start with this. It is not something you can put on at the end.'],
      ],
    },
    {
      id: 'the-film', title: 'Go back',
      say: ['Nila’s poster, one picture for each thing she did. Go back a few, then change something.'],
      piece: 'Film',
      then: ['Undo walks back along the film. Change something there, and the film is cut: you cannot keep two futures. She lost a kite that way, and drew it again, better.'],
      under: ['What counts as one step', 'One intention is one step. A drag, however long. Grouping forty shapes. Pulling a colour slider through fifty colours. Zooming is none, and neither is moving the view. If every little change of state gets its own step, people press undo five times, see nothing happen, and stop trusting it.\n\nYou can keep a copy of the drawing for each step, as here. If unchanged parts are shared, that is not even large. Or you keep each change together with its opposite, which is smaller.\n\nWith others in the drawing, undo takes back your own steps only. And it is not the same as version history: undo is short, private and gone tomorrow. Versions have a date and a name, and they stay. Restoring an old one makes a new version.'],
      more: [
        ['When the laptop dies', 'Each operation goes at once into the browser’s own database, at the end of a short list. Every few minutes a full copy is stored and the list starts again. After a crash you load the copy, play the list on top, and nothing is missing but the last moment.\n\nThe server gets the same operations when there is a connection. Without one, the list gets longer. Say plainly how things are: “Saved on this device”, then “Saved”.\n\nWrite a version number of the format into the file from the first day. You will change it. And do not put photos into the file as text. That makes them a third larger, and every save carries them along.'],
        ['Copy and paste', 'Copying puts several things on the clipboard: your own format, with everything in it, and a picture for programs that do not know it. Pasted shapes need new ids, and references between them must point to the new ones. Put the copy a little to the side, or nobody sees that there are two. What comes from a clipboard is foreign, so check it like any other input.'],
      ],
    },
    {
      id: 'what-shows', title: 'The whole town came',
      say: ['Five thousand kites, and you see a small part of the sky. Look at how long each picture takes, both ways.'],
      piece: 'Window',
      then: ['The work should depend on what you see, and not on how much there is. You have sixteen thousandths of a second for a picture. After that, it stutters.'],
      under: ['Four more ways to be on time', 'Paint once per picture. The pointer may report more often than that. Keep the newest report and paint when the browser asks for the next picture.\n\nKeep what is expensive. A complicated group that does not change is painted once, into a picture of its own. The small map up there is made like that: five thousand dots, painted a single time.\n\nWait with what can wait, such as saving. Never wait with a drag, or it stops feeling as if you were holding the thing.\n\nAnd give heavy work to somebody else: reading a big file or unpacking photos can happen in a worker, while the page goes on listening to you. Then measure, with a big file, on a laptop like the one Nila’s mother has.'],
    },
    {
      id: 'in-an-interview', title: 'If somebody asks you to design this',
      say: ['Follow one drag. The finger goes down, a needle finds the kite, the place is divided by the zoom, a pink line helps, the finger lets go, and one change walks through one door onto the film. That is the whole tool.'],
      under: ['The same thing in their words', 'Begin with what you leave out. Then: a canvas for the drawing, ordinary elements over it for handles and text. Two kinds of state, the document and the session, never mixed. Shapes as plain data, measured from their parent.\n\nCoordinates are converted at the entrance. Hit testing runs from front to back, with the point turned back for turned shapes, and a spatial index for many. A drag is a preview from a fixed start, and one operation when it ends.\n\nCommands become operations in one place. From that you get undo, saving, sharing, read-only and plugins. Name what each decision costs.\n\nFor speed, say which moment each trick saves: painting what shows, once per picture, with an index, with things kept, and with heavy work elsewhere. And say something about people who cannot see the canvas, before you are asked.'],
    },
  ],
  ending: {
    title: 'Your turn',
    say: ['Everything from this page is in here: the needle, the corners, the pink lines, the one door, the film. Make a poster. Then press the first button.'],
    piece: 'Poster',
    then: 'On Sunday there was no wind until four. Then there was.',
    after: ['Keeping the poster', 'Saving keeps everything, so that you can go on. A picture is for somebody who does not have the tool. So the button goes through your drawing once more, with another painter, and at twice the size, for sharp screens. A third painter could make a PDF.'],
  },
};

export default kiteDay;

const draggingShapes = {
  slug: 'dragging-on-a-canvas',
  title: "What Happens When You Drag a Box",
  promise: "Zoom, drag, let go, undo. Four ordinary actions, and each one hides a decision that drawing tools have to get right.",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'DragLab',
  sections: [
    {
      type: 'what',
      content: "A drawing tool shows you a window onto a much larger sheet. You touch the window, but the shapes live on the sheet. Dragging one box correctly means translating between the two, showing the move as it happens, and remembering it as a single action.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Look at a city map through a magnifying glass. Move your finger two centimetres across the glass and you have crossed less of the map than it seems. To say how far you went in the city, you have to know how strong the glass is.",
        dev: "The canvas has its own units, and the screen is only a view of them: `screen = canvas × zoom + pan`. Every pointer event has to be run through that formula backwards before it means anything.",
        interview: "There are usually three spaces: screen, page, and the inside of a parent group. Most dragging bugs are a value from one space used in another.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "You notice it at once when it is wrong. The box runs ahead of your finger, or lags behind it. It feels broken long before you could say why.",
        dev: "The same translation is behind selecting, resizing, snapping, pasting at the cursor and zooming towards a point. Do it in one place and all of these work. Do it in each handler and each will be wrong in its own way.",
        interview: "The question behind the question is state design. What belongs in the saved file, what belongs only to this moment, and what counts as one step in the history?",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "When your finger moves, the tool divides the distance by the zoom and draws the box there. Nothing has been saved yet. When you let go, it records one fact: this box moved from here to there.",
        dev: "Convert at the edge, then forget about pixels.\n\n```\nonPointerMove: draft = start + (pointer - pointerStart) / zoom\nonPointerUp:   commit({ type: \"move\", ids, dx, dy })\nonCancel:      draft = null\n```\n\nThe draft is drawn but is not part of the document. Only the commit goes to the history, to autosave and to other people.",
        interview: "Separate the intent from the change. \"Nudge the selection right\" depends on what is selected on your screen. \"Move shape 17 by 10, 0\" does not. Turn the first into the second before you store it, because only the second can be replayed later or on someone else's machine.\n\nFor a shape inside a rotated group, the movement has to go through the inverse of the group's transform as well. Moving a shape to another group means recomputing its position so that it does not jump.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "Set the zoom to 200% in the demo and drag with the zoom ignored. The box moves twice as far as the little circle under your finger. Switch to dividing by the zoom, and it stays put beneath it.",
        dev: "Drag the box and read the counter. A short drag produces dozens of pointer moves and one step to undo. If you had saved each move, undo would crawl back pixel by pixel.",
        interview: "Selection outlines and handles are normally drawn on a separate layer in screen units. That keeps a handle the same size under your finger at any zoom, and it means moving the pointer does not force a redraw of ten thousand shapes.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The box in the file does not get bigger when you zoom in. You are only looking at it more closely.",
        dev: "Do not add up the small movements from each event. Rounding errors pile up. Remember where the drag began and always measure from there.",
        interview: "Undo is not \"restore the previous file\". In a shared file that would also undo your colleague. It is a new change that reverses yours. [Two people typing in one document](/explained/editing-the-same-document) runs into the same thing.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Translate your finger into the drawing's own units, and save the move once, when you let go.",
        dev: "Convert at the boundary. Draft while dragging, commit on release, one gesture for one undo step.",
        interview: "Three spaces, two kinds of state, one stream of explicit changes. History, autosave and collaboration can then all read the same stream.",
      },
    },
    {
      type: 'deeperDive',
      content: "When there are too many shapes for the browser to manage, tools stop using page elements and paint everything themselves. [Why Figma draws its own pixels](/explained/figma-canva-infinite-canvas) covers that choice and what it costs.",
      links: [
        { label: "MDN: Pointer events", url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events' },
        { label: "MDN: setPointerCapture", url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture' },
      ],
    },
  ],
};

export default draggingShapes;

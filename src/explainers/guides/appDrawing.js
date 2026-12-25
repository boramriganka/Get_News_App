/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/31-appDrawing.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "build-a-drawing-tool",
  "title": "How to Build a Drawing Tool",
  "category": "apps",
  "promise": "A canvas like Figma or Excalidraw: ten thousand shapes, sixty pictures a second, and an undo that never surprises anybody.",
  "chapters": [
    {
      "id": "four-ways-to-draw-a-rectangle",
      "title": "Four ways to draw a rectangle",
      "ask": {
        "q": "You need 20,000 shapes that can be moved smoothly. Which one is likely to struggle first?",
        "options": [
          "A 2D canvas",
          "HTML elements",
          "WebGL"
        ],
        "answer": 1,
        "why": "The browser looks after each element: layout, style, events. That is wonderful for 200 and heavy for 20,000."
      },
      "body": "There are four ways to get a shape onto a page, and they differ in who does the remembering.\n\nWith HTML elements and with SVG, the browser remembers. Every shape is an object that you can ask, style and click. Text can be selected, a screen reader finds it, and everything stays sharp at any zoom. The browser pays for each of them all the time, and from some thousands on you feel it.\n\nWith a canvas, nobody remembers. You paint a rectangle, and what is left is coloured dots. To move it, you wipe the picture and paint everything again. To find out what was clicked, you calculate it yourself. That is more work for you, and it is quick, because you decide what gets done. WebGL and WebGPU work like this too, but the graphics chip does the painting, and tens of thousands of shapes are no problem.\n\nMost serious tools mix them. The drawing itself is on a canvas. Above it lies a transparent layer of ordinary elements for handles, outlines and menus, and when you edit a text, a real text field is put exactly in place. You get speed where there is a lot, and the browser's help where it is hard to replace.\n\nWhatever you choose, do not let it into your data. A shape is `{ type: \"rect\", x, y, width, height, fill }`. How it is painted is somebody else's business. Then you can change the painter later, draw a picture for export, or run tests without any screen at all.",
      "trap": "Starting with WebGL because Figma uses it. For a whiteboard with 300 notes, elements are quicker to build and better for the people using them.",
      "interview": "Retained against immediate mode, one advantage and one cost each, then the hybrid: canvas for the scene, DOM on top for handles and text.",
      "play": {
        "type": "compare",
        "prompt": "What do you get, and what does it cost?",
        "items": [
          [
            "HTML elements",
            "Text, clicks and accessibility for free. Good for boards with a few hundred cards. Slow with many thousands."
          ],
          [
            "SVG",
            "Sharp lines at every zoom, each shape can be clicked. Good for diagrams. Also slows down with thousands."
          ],
          [
            "Canvas 2D",
            "Quick and simple to paint. You have to find out yourself what was clicked, and it is invisible to a screen reader."
          ],
          [
            "WebGL or WebGPU",
            "The graphics chip paints. Huge drawings and effects. Even text is something you have to build."
          ]
        ]
      },
      "cards": [
        [
          "Who remembers the shapes with HTML and SVG?",
          "The browser. With canvas and WebGL you do."
        ],
        [
          "What is the usual mix?",
          "The drawing on a canvas, handles and text editing in ordinary elements above it."
        ]
      ]
    },
    {
      "id": "every-change-through-one-door",
      "title": "Every change through one door",
      "ask": {
        "q": "You can move a shape with the mouse, the arrow keys, a number field, and a plugin. How many pieces of code should do the moving?",
        "options": [
          "One",
          "Four",
          "One for people and one for plugins"
        ],
        "answer": 0,
        "why": "Four sources, one intention. If each does it its own way, undo works for three of them."
      },
      "body": "An editor has many entrances: mouse, keys, menus, panels, plugins, and other people. If each changes the drawing directly, you soon have several slightly different ways of moving a shape, and every new rule has to be built into all of them.\n\nSo all of them say the same thing to the same place. Somebody wants something, that is a command: \"move the selection right by 10\". One central place checks whether it is allowed and carries it out. The data changes, and the view follows the data. It always goes in this direction and never back.\n\nIt helps to separate two kinds of message. A command says what somebody wants: `MOVE_SELECTION`. It depends on what is selected on your screen at that moment. An operation says what was done: \"move shapes 17 and 23 by 10, 0\". It has everything in it and means the same tomorrow and on another computer.\n\nYou save, undo and send operations. Never commands, because \"the selection\" is a different one on my screen.\n\n```\ncommand     MOVE_SELECTION { dx: 10, dy: 0 }\noperation   MOVE { ids: [17, 23], dx: 10, dy: 0 }\n```\n\nNow several things become easy. Undo is a list of operations. Sharing is sending them. Finding a bug is playing them again. Read-only mode is one line in the central place. You do not have to switch off forty buttons, and it also covers the forty-first, which somebody will add next month.",
      "trap": "Letting the properties panel write directly into a shape \"because it is only a number\". It then skips undo, rules and sharing.",
      "interview": "One-way flow, commands above operations. Then say what comes free: undo, replay, collaboration, read-only in a single place.",
      "play": {
        "type": "sort",
        "prompt": "Is it a command or an operation?",
        "buckets": [
          "Command",
          "Operation"
        ],
        "items": [
          [
            "Delete the selection",
            0,
            "Depends on what is selected right now."
          ],
          [
            "Remove shapes 4 and 9",
            1,
            "Complete in itself, can be replayed."
          ],
          [
            "Align left",
            0,
            "An intention. It becomes several moves."
          ],
          [
            "Set the fill of shape 12 to blue",
            1,
            "Says exactly what and where."
          ],
          [
            "Paste",
            0,
            "Depends on the clipboard and the view."
          ]
        ]
      },
      "cards": [
        [
          "Command or operation: which do you store?",
          "The operation. It names shapes and values and means the same everywhere."
        ],
        [
          "Where do you enforce read-only mode?",
          "In the one place that all changes go through."
        ]
      ]
    },
    {
      "id": "what-is-in-the-file-and-what-is-not",
      "title": "What is in the file, and what is not",
      "ask": {
        "q": "You zoom to 200% and select a shape. Which of these belongs in the saved file?",
        "options": [
          "Both",
          "The selection",
          "Neither"
        ],
        "answer": 2,
        "why": "They are about how you are looking at the drawing. The next person wants the drawing and not your view of it."
      },
      "body": "There are two kinds of state, and mixing them causes trouble for years. The document is what you draw: shapes, positions, colours, pages. It is saved, shared and undone. The session is how you are working on it: zoom, selection, the chosen tool, the drag that is going on. It disappears when you close the window.\n\nIf the zoom is in the file, then zooming changes the file. Two people \"conflict\" because they look at different corners. Undo takes you through every zoom step.\n\nA shape needs a permanent id, so that two people can create shapes at the same time, a type, a position, a size, an angle, and a parent if it is inside a group. The position is measured from the parent and not from the page. Then moving a group changes one number and not two hundred. To find out where something really is, you go up through its parents and add up.\n\nThat has a consequence. If you pull a shape out of a group, its numbers must change so that it stays where it is on the screen.\n\nYou need the shapes in two ways: by id, at once, and in order from back to front. So keep both: a table by id and a list of ids for the order.\n\nLarge things stay outside. A photo is stored separately, and the shape has only its name. Text in a box is a small document of its own, with ranges for bold and italic.\n\nPlain data is better than objects with methods here. It can be saved, compared, copied and sent without any effort.",
      "trap": "Page coordinates for shapes inside groups. Moving a group then means changing every shape in it, and two people doing this at once get a mess.",
      "interview": "Two states, never mixed. Local coordinates with a parent chain, a map plus an order, large files outside. Explain what goes wrong otherwise.",
      "play": {
        "type": "sort",
        "prompt": "Document or session?",
        "buckets": [
          "Document",
          "Session"
        ],
        "items": [
          [
            "The colour of a circle",
            0,
            "Part of the drawing."
          ],
          [
            "What you have selected",
            1,
            "Only about you, now."
          ],
          [
            "The order from back to front",
            0,
            "It decides what covers what."
          ],
          [
            "The zoom",
            1,
            "Everybody has their own."
          ],
          [
            "A box you are dragging, before you let go",
            1,
            "It becomes part of the document when you release it."
          ]
        ]
      },
      "cards": [
        [
          "What belongs to the session?",
          "Zoom, position of the view, selection, tool, and a drag in progress."
        ],
        [
          "Why measure from the parent?",
          "Moving a group then changes one position and not all of its contents."
        ]
      ]
    },
    {
      "id": "three-kinds-of-coordinates",
      "title": "Three kinds of coordinates",
      "ask": {
        "q": "The zoom is 200%. Your finger moves 100 pixels to the right. How far does the shape move on the page?",
        "options": [
          "200",
          "50",
          "100"
        ],
        "answer": 1,
        "why": "At double size, 100 pixels of screen show 50 units of page."
      },
      "body": "Your screen has pixels. The page has its own units. A group has its own zero point. The same shape has a different position in each of the three, and most bugs in drawing tools come from using one where another was meant.\n\n```\npage   = (screen - pan) / zoom\nscreen = page × zoom + pan\n```\n\nThe rule that prevents most of them: convert at the entrance. When a pointer event comes in, turn it into page units at once, and use only page units from there. If the shape is inside a turned group, convert once more, when you write its new position.\n\nZooming towards the pointer is a nice test for this. What is under the pointer must stay under the pointer. So you work out which point of the page is there before the zoom, change the zoom, and then shift the view so that the same point is there again.\n\nThings that belong to the tool and not to the drawing are painted in screen units: handles, outlines, guides. They should be the same size at any zoom, because your finger does not shrink. That is the reason for the separate layer on top. It has a second advantage. Handles and outlines change with every movement of the mouse. If they are on their own layer, the drawing below does not have to be painted again.",
      "trap": "Adding up the small steps from each pointer event. Rounding errors grow. Remember where the drag started and always measure from there.",
      "interview": "Name the three spaces and the formula, convert at the boundary, and explain why the overlay is in screen space.",
      "play": {
        "type": "lab",
        "lab": "DragLab"
      },
      "cards": [
        [
          "Screen to page?",
          "(screen - pan) / zoom."
        ],
        [
          "In which units are handles drawn?",
          "In screen units, so that they stay the same size."
        ]
      ]
    },
    {
      "id": "what-did-you-click-on",
      "title": "What did you click on?",
      "ask": {
        "q": "Two shapes overlap. You click where both are. Which one is meant?",
        "options": [
          "The larger one",
          "The one in front",
          "The one that was made first"
        ],
        "answer": 1,
        "why": "You click on what you see. So search from front to back and take the first that fits."
      },
      "body": "On a canvas there is nobody to tell you what was clicked. You have a point and a list of shapes.\n\nGo through them from front to back and ask each: are you here? For a rectangle, that is four comparisons. If it is turned, turn the point back instead, and the rectangle is straight again. For a line, ask how far the point is from it, and be generous, since nobody hits a line one pixel wide. Measure that generosity in screen pixels, so that it feels the same at any zoom.\n\nWith 20,000 shapes, asking all of them at each mouse movement is too much. Divide the page into squares and remember for each square which shapes touch it. Then you ask only those in the square under the pointer. A grid is easy. A tree of nested boxes, known as an R-tree, copes better with very different sizes. The same index helps you to find what is visible, what a selection frame touches, and what is close enough to snap to.\n\nSelecting has a few rules that people expect without being able to name them. Shift adds. A frame selects everything it touches, or only what is completely inside, but always the same. Clicking a group selects the group, a double click goes inside. Clicking on something in a selection keeps the selection, because you may want to drag all of it. Only if you let go without dragging does it become a single one.\n\nLocked shapes are skipped. Invisible ones too.",
      "trap": "Making the clickable area of a handle as small as the handle. Paint 8 pixels, accept 16.",
      "interview": "Front to back, inverse transform for turned shapes, tolerance in screen pixels, and a spatial index that you use for several things.",
      "play": {
        "type": "order",
        "prompt": "You press the mouse button on a crowded canvas. What does the tool do?",
        "items": [
          "Turn the point on the screen into page units",
          "Ask the index which shapes are near",
          "Go through those from front to back",
          "Skip what is locked or hidden",
          "Take the first one that contains the point",
          "Select it, or keep the selection it belongs to"
        ]
      },
      "cards": [
        [
          "In what order do you test shapes for a click?",
          "From front to back."
        ],
        [
          "How do you test a turned rectangle?",
          "Turn the point back by the same angle, then compare as usual."
        ]
      ]
    },
    {
      "id": "dragging-resizing-turning",
      "title": "Dragging, resizing, turning",
      "ask": {
        "q": "You drag a shape across the screen, and 60 pointer events come in. How many steps should undo have?",
        "options": [
          "60",
          "6",
          "1"
        ],
        "answer": 2,
        "why": "You did one thing. What happened on the way was only a preview."
      },
      "body": "All direct handling has the same two phases. While you hold the button, you see a preview. Nothing is saved, nothing goes into the history. When you let go, one change is made. If you press Escape, the preview is thrown away, and nothing has ever happened.\n\nAt the start you remember three things: where the pointer was, how the shapes were, and what is being done. In each picture you calculate from that start and never from the last picture.\n\nMoving is the start position plus the distance. With several shapes, each gets the same distance and not the same position.\n\nResizing depends on the handle. The one you pull moves, and the opposite one stays where it is. If the shape is turned, turn the movement into the shape's own directions first. Think about a smallest size, and about what happens when someone pulls the left edge past the right one. Shift keeps the proportions, Alt works from the middle.\n\nTurning goes around the middle. The angle from the middle to the pointer now, minus what it was at the start. With Shift it clicks into steps of 15 degrees.\n\nText is special. Selecting a box with text and editing the text are two different states. After a double click, the same keys mean something else: Delete removes a letter and not the box, and the arrows move the cursor. Keep track of which one you are in, or people will delete their work.\n\nAnd typing 120 into the field for x must take the same path as dragging the shape there.",
      "trap": "Giving all selected shapes the same new position when aligning or moving. They end up in a pile. Give them the same distance.",
      "interview": "Preview, then commit. Capture the start, calculate from it, one operation on release. Then the anchors: opposite edge, or the centre.",
      "play": {
        "type": "sort",
        "prompt": "You resize from the right handle of an unturned rectangle. What changes?",
        "buckets": [
          "Changes",
          "Stays"
        ],
        "items": [
          [
            "The width",
            0,
            "It follows the handle."
          ],
          [
            "The left edge",
            1,
            "The opposite side is the anchor."
          ],
          [
            "The height",
            1,
            "Unless Shift is held to keep the proportions."
          ],
          [
            "The history, while you are still pulling",
            1,
            "Only when you let go."
          ]
        ]
      },
      "cards": [
        [
          "What are the two phases of a drag?",
          "Preview while the button is held, one saved change on release."
        ],
        [
          "What stays still when you resize?",
          "The opposite handle."
        ]
      ]
    },
    {
      "id": "clicking-into-line",
      "title": "Clicking into line",
      "ask": {
        "q": "A shape is 6 pixels from lining up with its neighbour. Should it jump there?",
        "options": [
          "Never move anything by yourself",
          "Yes, if you are just passing slowly, and it must be easy to pull free",
          "Yes, always, from any distance"
        ],
        "answer": 1,
        "why": "Close is nearly always meant as equal. But the person must win if they insist."
      },
      "body": "Snapping saves people from work that a computer does better. You hold a shape near a line that its neighbour is on, and it clicks into place, with a thin guide to show why.\n\nFor each axis separately, the moving shape has three interesting lines: left edge, middle, right edge. So has every other shape. Look for the pair with the smallest distance. If it is below a limit, move by exactly that distance and draw a guide through both.\n\n```\nfor (const mine of [box.left, box.centre, box.right])\n  for (const theirs of linesNearby)\n    if (Math.abs(theirs - mine) < best.distance) best = { move: theirs - mine, at: theirs };\n```\n\nWhat makes it pleasant are the details. The limit is in screen pixels, about five, so at a high zoom you can place things finely. Show the guide a little earlier than you snap. Horizontal and vertical are decided separately. Compare the position where the pointer wants the shape to be, not the one it has snapped to. Otherwise it gets stuck and never lets go. Leave a key to switch it off.\n\nCompare only with shapes that are visible and near, with the index from before. Leave out the ones you are moving, or a shape will line up with itself.\n\nEqual distances are the next step: three boxes in a row with the same gap. It is the same idea with gaps in place of edges.",
      "trap": "Snapping to everything on a crowded page. If something clicks every two pixels, nothing can be placed. Prefer near ones, and edges of the same kind.",
      "interview": "Three lines per axis, nearest within a threshold in screen units, per axis, from the raw pointer position. Then the index and the off switch.",
      "play": {
        "type": "lab",
        "lab": "SnapLab"
      },
      "cards": [
        [
          "Which lines of a shape can snap?",
          "Its edges and its middle, for each axis."
        ],
        [
          "From which position do you calculate snapping?",
          "From where the pointer wants the shape, not from the snapped one."
        ]
      ]
    },
    {
      "id": "undo-without-surprises",
      "title": "Undo without surprises",
      "ask": {
        "q": "You undo three steps and then draw something new. What happens to those three?",
        "options": [
          "They stay available for redo",
          "They come back",
          "They are gone"
        ],
        "answer": 2,
        "why": "You have started another future. Redo would put things into a drawing in which they no longer fit."
      },
      "body": "There are two ways to remember. Keep a copy of the whole drawing for each step, or keep each change together with its opposite. Copies are easy, and with data that shares its unchanged parts they are not even large. Changes are smaller, and they are the same operations that you save and send.\n\nMore important is what counts as a step. One intention, one step. A drag. A group with its hundred members. Several quick presses of an arrow key are better as one. Changing a colour with a slider is one step, even though you saw fifty colours on the way. You get this by collecting: begin, do whatever is needed, end.\n\n```\neditor.transaction(\"Paste\", () => { addShapes(); selectThem(); });\n```\n\nZooming is not a step, and neither is moving the view. For the selection, opinions differ. Many tools remember it along with a change, so that after an undo you see what it was about.\n\nWith others in the same drawing, undo applies to your own steps. If somebody has deleted the shape in the meantime, skip it quietly.\n\nUndo and version history are different things. Undo is short, personal, and gone tomorrow. Versions are for everyone, have a time and a name, and stay. Restoring one makes a new version and leaves the others alone.",
      "trap": "Pushing a step for every change of state. People press undo five times, nothing seems to happen, and they stop trusting it.",
      "interview": "One intent, one entry, by way of transactions. New edit clears redo. Own steps only in shared files. Distinguish it from version history.",
      "play": {
        "type": "sort",
        "prompt": "Does it get its own undo step?",
        "buckets": [
          "Yes",
          "No"
        ],
        "items": [
          [
            "Dragging a shape across the screen",
            0,
            "One, however long the way was."
          ],
          [
            "Zooming in",
            1,
            "The drawing has not changed."
          ],
          [
            "Grouping 40 shapes",
            0,
            "One step for all of them."
          ],
          [
            "Moving the pointer over a shape",
            1,
            "Only an outline."
          ],
          [
            "Each colour while pulling the colour slider",
            1,
            "Only the final one."
          ]
        ]
      },
      "cards": [
        [
          "What clears the redo steps?",
          "Any new change after an undo."
        ],
        [
          "Undo or version history: which is shared and permanent?",
          "Version history."
        ]
      ]
    },
    {
      "id": "sixty-pictures-a-second",
      "title": "Sixty pictures a second",
      "ask": {
        "q": "You have about 16 ms for each picture. The pointer sends 120 events a second. What do you do?",
        "options": [
          "Paint for each event",
          "Wait until the pointer stops",
          "Remember the latest position and paint once per picture"
        ],
        "answer": 2,
        "why": "More than one painting per picture is wasted, nobody sees it. Waiting for the end would feel broken."
      },
      "body": "\"Make it quick\" is not a plan. These five are, and each has its own moment.\n\nPaint only what can be seen. At a high zoom, most of the drawing is outside the window. The amount of work should follow what is on the screen and not the size of the file. And if one shape moves, repaint only the area where it was and where it is.\n\nPaint at most once per picture. Events come whenever they like. Store the newest, and do the work in `requestAnimationFrame`. For things that can wait until you are done, such as saving or a small preview image, wait for a pause.\n\n```\ncanvas.onpointermove = (e) => {\n  latest = e;\n  if (!queued) { queued = true; requestAnimationFrame(paint); }\n};\n```\n\nFind things with an index and not by going through all of them.\n\nKeep what is expensive. A complicated group that does not change can be painted once into a picture of its own, and then you move the picture. During a quick zoom, a slightly blurred copy is fine until things calm down. Measured text is worth keeping too.\n\nMove heavy work elsewhere. Reading a big file, unpacking pictures, making an export: that can happen in a worker, while the main thread does nothing but react to you.\n\nThen measure on an ordinary laptop with a big file, and not on yours with an empty one.",
      "trap": "Waiting for a pause before showing a drag. It saves work and destroys the feeling that you are holding the thing.",
      "interview": "Cull, once per frame, index, cache, offload. For each, name the interaction it saves. That is better than a list of terms.",
      "play": {
        "type": "sort",
        "prompt": "Once per picture, or after a pause?",
        "buckets": [
          "Once per picture",
          "After a pause"
        ],
        "items": [
          [
            "Moving a shape under the pointer",
            0,
            "It has to stay with your hand."
          ],
          [
            "Saving the document",
            1,
            "When things calm down."
          ],
          [
            "Drawing the selection frame",
            0,
            "You see it grow."
          ],
          [
            "Making the small preview for the file list",
            1,
            "Nobody is waiting for it."
          ],
          [
            "Moving the view",
            0,
            "Anything less feels sticky."
          ]
        ]
      },
      "cards": [
        [
          "How often do you paint while dragging?",
          "At most once per frame, with the newest position."
        ],
        [
          "What do you paint at high zoom?",
          "Only what is in view, plus a small margin."
        ]
      ]
    },
    {
      "id": "copy-paste-and-shortcuts",
      "title": "Copy, paste and shortcuts",
      "ask": {
        "q": "You copy a shape and paste it into an email. What should arrive?",
        "options": [
          "A picture",
          "Nothing, it is another program",
          "The JSON of the shape"
        ],
        "answer": 0,
        "why": "The clipboard can hold the same thing in several formats. Each program takes the best one it understands."
      },
      "body": "When you copy, put several versions in: your own format with everything in it, a picture, and perhaps SVG and text. Your own program finds its format and gets real shapes back. A mail program takes the picture.\n\nPasting raises small questions that people notice. Where does it go? To the pointer, or to the middle of what you see, and a little to the side if you paste in the same place, so that it does not hide the original. New shapes need new ids, also inside groups, and references between them must point to the new ones. Colours that belong to a shared style: keep the connection within the same file, copy the value into another one.\n\nWhat comes from the clipboard is foreign. Check it like any other input.\n\nShortcuts, menus, the right-click menu and a search box for commands all show the same things. So list the commands once:\n\n```\n{ id: \"group\", label: \"Group\", keys: \"Mod+G\",\n  when: (s) => s.selection.length > 1,\n  run: (editor) => editor.group() }\n```\n\n`when` answers for all of them whether it can be done now. The button is grey, the menu entry is grey, and the shortcut does nothing, without anybody having to remember three places. The same key can mean different things. Delete removes a letter when you edit text, and the shape otherwise. Whatever has the focus gets the first say.\n\nOn a Mac it is Command, elsewhere Control. And leave the browser its own shortcuts.",
      "trap": "Handling a shortcut in one component, and the button for it in another. They drift apart, and one of them forgets a rule.",
      "interview": "Several formats in one copy, remapped ids on paste, and a command list with a condition as the single source for menus, keys and buttons.",
      "play": {
        "type": "sort",
        "prompt": "Pasting into another file. New, or the same?",
        "buckets": [
          "New",
          "The same"
        ],
        "items": [
          [
            "The id of each shape",
            0,
            "Two shapes with one id would be one shape."
          ],
          [
            "The colour you see",
            1,
            "It should look as it did."
          ],
          [
            "The id of the group they belong to",
            0,
            "And the shapes must point to the new one."
          ],
          [
            "The size",
            1,
            "Nothing has been scaled."
          ]
        ]
      },
      "cards": [
        [
          "Why put several formats on the clipboard?",
          "So that each program can take the best one it understands."
        ],
        [
          "What does the `when` of a command decide?",
          "Whether it is possible now, for button, menu and shortcut alike."
        ]
      ]
    },
    {
      "id": "saving-offline-and-export",
      "title": "Saving, offline and export",
      "ask": {
        "q": "The browser crashes in the middle of drawing. How much work may be lost?",
        "options": [
          "Everything since the last save",
          "A second or two",
          "Nothing, not even the drag that was going on"
        ],
        "answer": 1,
        "why": "Write each finished change to the browser's own storage at once. A drag that was not finished has not happened yet."
      },
      "body": "Because the drawing is plain data, saving means writing it out, and opening means reading it in. Keep a version number of the format in there from the first day. You will change it.\n\nSave in two layers. Every operation goes at once into the browser's database, IndexedDB, at the end of a short list. Every few minutes, or every few hundred operations, a full copy is stored and the list is emptied. After a crash you load the copy and play the list on top. It is quick, and never more than a moment behind.\n\nThe server gets the same operations when there is a connection. Without one, the list simply gets longer. When it is back, first the pictures and then the operations go up, and what others did comes down. Show plainly how things are: \"Saved on this device\", \"Saved\".\n\nSending the whole file each time is easier, and good enough for one person. For large files or several people it does not work.\n\nExport is something else than saving. Saving keeps everything, so that you can go on. Exporting makes a picture for somebody who does not have your tool. You go through the drawing once more with a different painter: one for PNG, one for SVG, one for PDF. Think of the details: fonts that the other person does not have, shadows that SVG draws differently, and twice the size for sharp screens.\n\nFor large exports, or if the result must be the same everywhere, do it on a server, where you decide on fonts and browser.",
      "trap": "Storing pictures as text inside the file. It gets a third larger, and every save carries them along. Store them once and refer to them.",
      "interview": "Snapshot plus operation log, locally first, the server as a mirror. Then export as re-rendering, which is not the same as saving.",
      "play": {
        "type": "order",
        "prompt": "The tab crashes. You open the drawing again.",
        "items": [
          "The last full copy is loaded from this device",
          "The operations after it are applied",
          "You see the drawing and can go on",
          "Operations the server does not have yet are sent",
          "What others did in the meantime comes in"
        ]
      },
      "cards": [
        [
          "How is a drawing restored after a crash?",
          "Load the last full copy, then apply the operations that came after it."
        ],
        [
          "Saving or exporting: what is the difference?",
          "Saving keeps everything for later editing. Exporting makes a finished picture."
        ]
      ]
    },
    {
      "id": "drawing-together",
      "title": "Drawing together",
      "ask": {
        "q": "Two people drag the same rectangle at the same time. What is a good result?",
        "options": [
          "Average of the two",
          "The last one to arrive wins, and both see the same",
          "Neither may move it"
        ],
        "answer": 1,
        "why": "Positions cannot be blended sensibly. What matters is that both screens agree."
      },
      "body": "You have already done most of it. Every change is an operation with ids and values. Show it at once, send it, and apply the ones you receive in the same way as your own.\n\nFor properties, a simple rule is enough: for each property of each shape, whatever reaches the server last counts. Asha changes the colour while Ravi changes the width, and both are kept. Only if both change the colour does one of them lose, and they can both see it.\n\nWhile you are waiting for a confirmation, ignore older values from the server for the same property. Otherwise the shape jumps back for a moment.\n\nStructure is harder. I put group A into B while you put B into A. Each is fine by itself, and together they make a circle that hangs in the air. The server has to check for this and refuse the second one. The order from back to front is another case. If positions are numbers 1, 2, 3, every insertion renumbers everybody. Use fractions: between 1 and 2 comes 1.5. Nobody else has to change.\n\nDeleting against changing: I delete a shape while you give it a colour. Usually deleting wins. My undo then brings it back.\n\nOther people's pointers and selections are worth a lot. They tell you where not to work at the moment. But they are not part of the drawing: send them often, never save them, and forget them when somebody leaves.",
      "trap": "Sending every pointer movement as an operation to be saved. Previews may be sent, but separately, and they can be lost.",
      "interview": "Per-property last write, a tree check on the server, fractional order, own unconfirmed values first. Presence is temporary. Text inside is a problem of its own.",
      "play": {
        "type": "sort",
        "prompt": "Can \"the last one wins\" decide this?",
        "buckets": [
          "Yes",
          "Needs more care"
        ],
        "items": [
          [
            "Two people change the fill",
            0,
            "One of the two colours, the same for both."
          ],
          [
            "A into B, and B into A",
            1,
            "The result would be a circle. The server must refuse one."
          ],
          [
            "Two people type in the same text box",
            1,
            "One would lose a sentence. Text needs merging."
          ],
          [
            "One changes the width, the other the colour",
            0,
            "Different properties, so there is no conflict."
          ]
        ]
      },
      "cards": [
        [
          "What is the conflict unit in a drawing?",
          "One property of one shape."
        ],
        [
          "Why fractions for the order?",
          "You can insert between two without renumbering the others."
        ]
      ]
    },
    {
      "id": "plugins-and-people-who-cannot-see-the-canvas",
      "title": "Plugins, and people who cannot see the canvas",
      "ask": {
        "q": "A plugin wants to rename 500 layers. How should it change the drawing?",
        "options": [
          "Directly in the data, that is quickest",
          "With the same commands as everything else",
          "By imitating clicks"
        ],
        "answer": 1,
        "why": "Then undo, rules, sharing and read-only mode all apply to it as well."
      },
      "body": "Plugins are written by strangers and run on your users' work. So their code runs in a locked room. It sees the drawing by way of a small set of functions, and not the page, the cookies or the network. If it needs a window of its own, that is a frame which can show things but cannot touch the drawing. The two exchange messages.\n\nKeep these functions few and stable. You can add to them later, but hardly ever take anything away. A plugin says in advance what it needs, such as access to the network, and it is started by a person and can be stopped. Its changes are collected into one step, so that a single undo takes back all 500 names.\n\nNow to something that is often left for the end, and then never comes. A canvas is a picture. Someone who uses a screen reader hears nothing, and someone without a mouse cannot reach any of it.\n\nYou will not make everything on it accessible on day one. But a lot is possible. All menus, panels and dialogs are ordinary elements: do those properly, with names, a visible focus and an order that makes sense. A list of layers is a readable mirror of the drawing. Selecting something there selects it on the canvas, and the arrow keys move it. Say what happens in a live region: \"3 shapes selected\", \"Group is locked\". And edit text in a real text field. Then cursor, dictation, spell checking and languages like Japanese work without you building anything.\n\nCommands help again. If everything can be done by a command, everything can have a key.",
      "trap": "Writing \"accessibility: later\" on the plan. The list of layers and the command list decide it, and you build those at the beginning.",
      "interview": "Plugins: sandbox, small API, same command path, one transaction. Accessibility: a proper shell, a layer list as a mirror, DOM for text, keys for all commands. Be honest about what is left out.",
      "play": {
        "type": "sort",
        "prompt": "Does the browser do it for you?",
        "buckets": [
          "Ordinary elements do it",
          "You have to build it"
        ],
        "items": [
          [
            "Reading out the name of a button",
            0,
            "If you use a real button with a label."
          ],
          [
            "Reading out a shape on the canvas",
            1,
            "For example by way of a list of layers."
          ],
          [
            "Typing Japanese in a text box",
            0,
            "In a real text field."
          ],
          [
            "Moving a shape without a mouse",
            1,
            "Select it with the keyboard, move it with the arrows."
          ]
        ]
      },
      "cards": [
        [
          "How should a plugin change a document?",
          "Through the same commands as the user interface."
        ],
        [
          "How can someone who cannot see the canvas use it?",
          "Through a list of layers, keyboard commands, and spoken status messages."
        ]
      ]
    }
  ]
};

export default guide;

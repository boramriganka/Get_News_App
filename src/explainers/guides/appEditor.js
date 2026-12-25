/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/30-appEditor.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "build-a-shared-document-editor",
  "title": "How to Build a Shared Document Editor",
  "category": "apps",
  "promise": "Many people, one text, a network that delays and drops things. The whole design, one decision at a time.",
  "chapters": [
    {
      "id": "what-it-has-to-do",
      "title": "What it has to do",
      "ask": {
        "q": "Somebody opens the same document in two tabs. How should the system treat that?",
        "options": [
          "As one person, and keep the tabs in step by a special route",
          "Forbid it",
          "As two participants"
        ],
        "answer": 2,
        "why": "If every tab is a participant like any other, there is one mechanism to build. A special case would be a second one."
      },
      "body": "Before choosing any technology, say what \"working\" means. Anyone with access can read and type. What others type appears by itself. If two people change the same place, nobody is asked to sort it out. And in the end, when everybody stops typing, all of them see the same text.\n\nTwo numbers shape the design. How quickly must others see my typing? Up to about half a second still feels like being in the same room. And how many people at once? Google Docs allows around a hundred editors in one document, and that is a good size to plan for. It means that you may talk to everyone about every change, which would not work for a hundred thousand.\n\nThen there is the rule that decides nearly everything else: your own letters must appear at once. Nobody accepts a delay between pressing a key and seeing it. So you cannot ask the server first. Your copy runs ahead, and so does everybody else's.\n\nThat is the actual problem. If there were no delay, a shared editor would be an ordinary editor with more hands on the keyboard. Because of the delay, a change that reaches you was made to a text that never existed on your screen.\n\nWorking without a connection is a nice extra. Leave it out at first, but choose a design in which it is a small step. You will see that it comes nearly for free.",
      "trap": "Starting with \"WebSockets and CRDTs\". Those are answers. If you have not said what must hold, you cannot tell whether they are good ones.",
      "interview": "Take five minutes for scope: who, how fast, how many, what happens on conflict, offline or not. Say which one drives the design, which is instant local typing.",
      "play": {
        "type": "sort",
        "prompt": "Does it change the design, or is it a detail for later?",
        "buckets": [
          "Changes the design",
          "Later"
        ],
        "items": [
          [
            "Your own typing appears at once",
            0,
            "It forces every copy to run ahead of the server."
          ],
          [
            "Exporting to Word",
            1,
            "Only at the edge, when saving out."
          ],
          [
            "Everyone ends with the same text",
            0,
            "It rules out several simple methods."
          ],
          [
            "Up to 100 people in a document",
            0,
            "It decides whether you can tell everyone everything."
          ],
          [
            "Choosing the font",
            1,
            "One more kind of edit."
          ]
        ]
      },
      "cards": [
        [
          "Which requirement makes shared editing hard?",
          "Your own typing must appear at once, so copies differ for a while."
        ],
        [
          "Why treat each tab as a participant?",
          "Then there is a single mechanism and no special case."
        ]
      ]
    },
    {
      "id": "what-to-send",
      "title": "What to send",
      "ask": {
        "q": "You type one letter in a 200-page document. What goes over the wire?",
        "options": [
          "The document",
          "The letter, its place, and the version it was typed into",
          "The page"
        ],
        "answer": 1,
        "why": "The size of a message should depend on the change and not on the document."
      },
      "body": "Sending the whole text is simple and tells the receiver everything, except what you meant. If two whole texts arrive, which one is right? Both contain something the other lacks. And it gets slower as the document grows.\n\nSo send the change: insert \"a\" at position 512. It is tiny and says exactly what was intended. But it only makes sense together with one more thing. Position 512 in which text? Every change therefore carries the number of the version it was made on.\n\n```\n{ id: \"tab7-31\", base: 145, ops: [{ insert: \"Hello\", at: 512 }] }\n```\n\nWhat counts as one change? Not each letter. Typing \"Hello\" is one insertion of five. If you mistype and correct it before anything has been sent, nobody needs to hear about it. But inserting, deleting and making bold are different intentions and stay separate, since each will have to be combined with other people's changes in its own way.\n\nMaking something bold is the best example of why intention matters. You make a sentence bold while I add a word in the middle. What did you want? The sentence bold, my word included. If the change says \"bold from 10 to 50\", the receiver can stretch it when something is inserted in between. If you had sent the finished text, there would be nothing to stretch.",
      "trap": "Using a clock time in place of a version number. Clocks differ between computers, and can be set by hand. A number that the server hands out has neither problem.",
      "interview": "Delta plus base version. Explain that a position without a version means nothing, and use bold as the example of intent.",
      "play": {
        "type": "compare",
        "prompt": "Two ways to send a change",
        "items": [
          [
            "The whole document",
            "Everyone always has a complete text, and joining is trivial. But it grows with the document, says nothing about what you intended, and the last one to save erases the others."
          ],
          [
            "Only the change",
            "Tiny, and it keeps your intention. It needs the version it was made on, and a way of adjusting it when the text has moved on."
          ]
        ]
      },
      "cards": [
        [
          "What must a change carry besides itself?",
          "The version it was made on, and an id."
        ],
        [
          "Why not send the whole text?",
          "It loses the intention, and its size grows with the document."
        ]
      ]
    },
    {
      "id": "who-is-in-charge",
      "title": "Who is in charge",
      "ask": {
        "q": "Browsers could send changes directly to each other. Why use a server?",
        "options": [
          "Browsers cannot connect to each other",
          "It is quicker",
          "Somebody has to keep the document when everybody has gone home"
        ],
        "answer": 2,
        "why": "They can connect, and it may even be quicker. But the document has to live somewhere, and newcomers must get it from somebody."
      },
      "body": "Without a server, each browser talks to all the others. It is cheap, and near neighbours are quick. But who has the true text? If I was away for ten minutes, whom do I ask, and what if two of them say different things? And if everybody closes the laptop, the document is gone.\n\nWith a server in the middle, there is one place that has the latest version and decides the order. New people get the text from there. If a browser crashes, nothing is lost that had been sent.\n\nThere is a second gain, and it is easy to miss. With a hundred people, you do not have a hundred conversations. Each browser only ever talks to the server. From its point of view, there is one other participant, whether the changes come from one person or from ninety-nine. That turns a problem among many into many problems between two.\n\nThe price is a machine that must not fail and that everything goes through. You run a second one, ready to take over, and you give all people in one document the same machine, so that one place decides the order.\n\nDirect connections suit things where a loss does not matter, such as video. For a document, they come into question when people want to work without any central service. Then you need a method that works without an order from above, and that comes in two chapters.",
      "trap": "Forgetting that the server becomes part of the editing method. It has to understand changes, not only pass them on.",
      "interview": "Durability, an order, and joining late. Then the reduction: many-way sync becomes one two-way sync per client.",
      "play": {
        "type": "sort",
        "prompt": "With a server or directly?",
        "buckets": [
          "Server",
          "Direct"
        ],
        "items": [
          [
            "A contract that must not be lost",
            0,
            "It has to be kept somewhere for good."
          ],
          [
            "Video in a call between two",
            1,
            "A lost frame is gone, and that is fine."
          ],
          [
            "Someone joins after an hour",
            0,
            "One place has the current state."
          ],
          [
            "Two laptops on a train without internet",
            1,
            "There is nobody else to ask."
          ]
        ]
      },
      "cards": [
        [
          "What does a server save each browser from?",
          "Talking to everybody. It only ever syncs with one other side."
        ],
        [
          "When are direct connections acceptable?",
          "When losing something does not matter, or when there must be no central service."
        ]
      ]
    },
    {
      "id": "nobody-waits-for-a-turn",
      "title": "Nobody waits for a turn",
      "ask": {
        "q": "You lock a paragraph while somebody types in it. What is the drawback?",
        "options": [
          "It is unsafe",
          "Everyone else has to wait, and asking for the lock takes time",
          "Locks cannot work on text"
        ],
        "answer": 1,
        "why": "It works. It just does not feel like writing together."
      },
      "body": "There are two attitudes to conflicts. You can prevent them: before changing anything, ask for permission. Or you can allow them and repair afterwards.\n\nPreventing comes in several sizes. One person has the pen, and the others watch. Or one paragraph at a time can be locked. It is clear and it is safe. But each lock means a trip to the server before the first letter appears, and if somebody goes to lunch with a paragraph locked, the others are stuck. Small locks and few people can work well. Some editors did it that way for years.\n\n\"The last one to save wins\" does not even prevent. It silently throws away somebody's work. For a single value, such as a title, that can be fine. For a text it never is.\n\nThe way programmers do it, with commits and merges, is honest: you work on a copy, and on a conflict a person decides. But no one wants to resolve a merge conflict in a shopping list.\n\nSo a live editor allows everything and repairs automatically. Your copy changes at once. The change goes to the server with its version. If nothing has happened in the meantime, it is accepted as it is. Otherwise it is adjusted first. How fast you can type never depends on the network.",
      "trap": "Dismissing locks completely. For something that cannot be merged, such as a picture being edited, a lock with a time limit is a good answer.",
      "interview": "Pessimistic against optimistic. Walk through the options and eliminate them with the requirements, ending with replicated, optimistic, repaired on the server.",
      "play": {
        "type": "sort",
        "prompt": "Prevents conflicts, or repairs them?",
        "buckets": [
          "Prevents",
          "Repairs",
          "Loses work"
        ],
        "items": [
          [
            "One person has the pen",
            0,
            "Safe, and the others wait."
          ],
          [
            "Merging branches in git",
            1,
            "But a person has to do it."
          ],
          [
            "The last save wins",
            2,
            "Whoever saved first has worked for nothing."
          ],
          [
            "Locking a paragraph",
            0,
            "Safe if the locks are small and short."
          ],
          [
            "Adjusting changes to each other automatically",
            1,
            "Nobody waits and nobody is asked."
          ]
        ]
      },
      "cards": [
        [
          "Why not lock?",
          "It costs a round trip before you can type, and others must wait."
        ],
        [
          "Where is \"last write wins\" acceptable?",
          "For one small value, such as a title. Never for a whole text."
        ]
      ]
    },
    {
      "id": "making-late-changes-fit",
      "title": "Making late changes fit",
      "ask": {
        "q": "The text is ABCDE. Asha deletes the letter at position 3. At the same moment, Ravi deletes the one at position 1. Asha's change is applied first. What should happen to Ravi's?",
        "options": [
          "Drop it",
          "Move it one to the left",
          "Nothing, it can be applied as it is"
        ],
        "answer": 2,
        "why": "Asha's deletion was after his position, so his is still right. The other way round, Asha's would have to move."
      },
      "body": "There are two families of methods, and both have to achieve three things. All copies end up the same. A change never arrives before one that it depends on. And the result still means what each person meant.\n\nThe first family adjusts changes. A change made on version 145 arrives when the server is at 147. The server takes what happened in 146 and 147 and moves the positions: something was inserted before my place, so I move to the right. Something was deleted before it, so I move left. This is operational transformation, and it is what Google Docs is built on.\n\nIt is a natural fit when there is one server that decides the order, because then you only ever have to adjust a change to those it has not seen. The rules are fiddly, one for each pair of kinds of change, and a small mistake makes documents drift apart. Test it with thousands of random edits.\n\nThe second family avoids positions. Every letter gets an identity that never changes, and an insertion says \"after letter 7f3\". That stays true whatever else happens, in whatever order things arrive. Deleted letters leave a marker behind, because somebody may still refer to them. This is a CRDT. It needs no server to decide the order. In exchange, it stores a good deal of extra information, and the markers have to be cleaned up at some point.\n\nDesign tools like Figma take ideas from the second family but keep a server. A drawing is a set of objects with properties, and two people seldom change the same property of the same shape. When they do, the last one to reach the server wins, for this one property. That is much simpler than either, and it would be wrong for a text.",
      "trap": "\"CRDTs are newer, so they are better.\" With a server in the middle, you would pay for something that you already have.",
      "interview": "State the three properties, then the two families in two sentences each, then choose according to whether there is a central order. Mention per-property last write for object-like data.",
      "play": {
        "type": "lab",
        "lab": "MergeLab"
      },
      "cards": [
        [
          "What does operational transformation adjust?",
          "The positions in a change, according to what happened since the version it was made on."
        ],
        [
          "How does a CRDT avoid that?",
          "It refers to letters by a permanent identity and not by position."
        ],
        [
          "When would you choose a CRDT?",
          "When there is no central order: long offline work, or direct connections."
        ]
      ]
    },
    {
      "id": "one-letter-in-the-post-at-a-time",
      "title": "One letter in the post at a time",
      "ask": {
        "q": "You type quickly. When should your changes be sent?",
        "options": [
          "After each key",
          "Every 500 ms",
          "When the last batch has been confirmed"
        ],
        "answer": 2,
        "why": "Then there is never more than one on its way, and the server never has to sort out two of yours."
      },
      "body": "Sending each key is a lot of messages. Sending at fixed times is better, but it has a flaw that you only see on a poor connection: several messages are on their way together, and may be handled in the wrong order.\n\nThe trick used by Google Docs is very simple. At most one batch is out at any time. While you wait for its confirmation, everything you type is collected. When the confirmation arrives, the collection goes out as the next batch. If nothing is out and you pause for a moment, say 200 ms, what you have is sent.\n\nIt regulates itself. On a quick connection, you send often and little. On a slow one, seldom and more. Nobody has to choose a number that fits everybody.\n\nA browser therefore keeps three things: the text as confirmed by the server, the batch that is out, and the collection. What you see on the screen is all three on top of each other. When somebody else's change comes in, it is worked into the confirmed text, and the two others are adjusted to it, so that your unsent letters do not jump.\n\n```\nscreen = confirmed + sent + collected\n```\n\nA confirmation can get lost. After a while you send the same batch again, with the same id. The server sees that it already has it, and just confirms again.",
      "trap": "Showing the text only after it was confirmed. The screen always shows everything you typed, confirmed or not.",
      "interview": "One in flight, buffer the rest, flush on acknowledgement or on a short pause. Explain that it gives order and paces itself.",
      "play": {
        "type": "walk",
        "prompt": "You type \"Hel\", then \"lo\". The network is slow.",
        "lanes": [
          "You",
          "Server"
        ],
        "items": [
          [
            0,
            "Type \"Hel\" and pause. It is sent as batch 1."
          ],
          [
            0,
            "Type \"lo\". Batch 1 is still out, so it is collected."
          ],
          [
            1,
            "Stores batch 1 as version 146 and confirms it."
          ],
          [
            0,
            "Batch 1 is confirmed. \"lo\" now goes out as batch 2, made on version 146."
          ],
          [
            1,
            "Stores version 147 and tells everybody else."
          ],
          [
            0,
            "Nothing is out and nothing is waiting. You are up to date."
          ]
        ]
      },
      "cards": [
        [
          "When is the next batch sent?",
          "When the last one was confirmed, or after a short pause if nothing is out."
        ],
        [
          "What does the screen show?",
          "Confirmed text, plus the batch that is out, plus what is collected."
        ]
      ]
    },
    {
      "id": "the-list-that-remembers-everything",
      "title": "The list that remembers everything",
      "ask": {
        "q": "Where does the server keep the document?",
        "options": [
          "As a list of all changes, with a current copy for speed",
          "As a text, overwritten with each change",
          "Only in memory"
        ],
        "answer": 0,
        "why": "The list is the truth. The current text can always be made from it."
      },
      "body": "Each accepted change is added to the end of a list and gets the next number. Nothing in the list is ever altered. The text of version 146 is what you get by applying the first 146 changes.\n\nThat sounds wasteful and pays off at once. Somebody was away and comes back: \"the last I have is 131\". The server sends 132 to 146, and they are up to date. The history of the document is free: replay up to any point. And if something goes wrong, you can see exactly how it came about.\n\nYou do not replay from the beginning each time, of course. The server keeps the current text ready for newcomers, and stores a complete copy every few hundred changes.\n\nFive kinds of message are enough for all of it:\n\n```\nstart     server → you    the text, and its version\nchange    you → server    id, base version, your edits\nok        server → you    your change is version 146\nothers    server → you    version 147, somebody else's edits\nmissed    server → you    everything since version 131\n```\n\nWhat people know as \"version history\" is something friendlier on top. Nobody wants to see 40,000 versions. Group what was changed within a few minutes, and give it a time and a name.\n\nRestoring an old version should not delete what came after it. Add a new version that has the old contents. Then you can also undo the restoring.",
      "trap": "Sending all versions to somebody who opens the document for the first time. They need the current text and its number.",
      "interview": "An append-only log with snapshots. Show how catching up, history, undo and debugging all come out of it.",
      "play": {
        "type": "order",
        "prompt": "You close the laptop at version 131 and open it an hour later.",
        "items": [
          "The connection is opened again",
          "You say that the last version you have is 131",
          "The server sends changes 132 to 146",
          "What you typed offline is adjusted to them",
          "Your own changes are sent",
          "They become version 147"
        ]
      },
      "cards": [
        [
          "How does someone catch up after being away?",
          "They say their last version, and get everything after it."
        ],
        [
          "How do you restore an old version safely?",
          "As a new version with the old contents. Nothing is deleted."
        ]
      ]
    },
    {
      "id": "undo-that-is-yours-alone",
      "title": "Undo that is yours alone",
      "ask": {
        "q": "You type a word. Then Asha types a sentence. You press undo. What should go?",
        "options": [
          "Your word",
          "Asha's sentence, it is the latest change",
          "Both"
        ],
        "answer": 0,
        "why": "Undo means \"take back what I did\". The document's latest change may belong to somebody else."
      },
      "body": "In an editor for one person, undo is a pile: take the last thing off. In a shared one, the last thing may not be yours, so each person has their own pile.\n\nAnd you cannot just go back to an earlier text. That would remove what others have done since. Undo is a new change that does the opposite of your last one. You inserted \"blue\", so it deletes \"blue\". It has to be adjusted to everything that has happened since, like any late change, and then it goes the normal way: to the server, with a number, to everybody.\n\nIf somebody has already deleted your word, undo has nothing to do. That is right.\n\nMark these changes as undos. Otherwise, pressing undo again would undo the undo, and you go back and forth between two states for ever. With the mark, the second press looks further back. Redo is the same in the other direction, and typing something new clears it.\n\nWhat counts as one step? Not a letter. A word, or what you typed without a pause. Pasting is one step, and so is replacing all.\n\nThings that belong only to you, such as the cursor and the selection, are not part of the document and do not go into its history. It is pleasant, though, if undo also puts your cursor back where the change happened.",
      "trap": "Using the undo that the browser has built in. It knows nothing of other people's changes and puts back text that no longer fits.",
      "interview": "Per-user stacks, the inverse as a new operation, transformed, flagged as an undo. Mention how steps are grouped.",
      "play": {
        "type": "walk",
        "prompt": "You write \"blue\", Asha adds \"sky\" further back, and you undo.",
        "lanes": [
          "You",
          "Asha",
          "Document"
        ],
        "items": [
          [
            0,
            "Insert \"blue \" at the beginning."
          ],
          [
            2,
            "\"blue \""
          ],
          [
            1,
            "Adds \"sky\" at the end."
          ],
          [
            2,
            "\"blue sky\""
          ],
          [
            0,
            "Press undo. The opposite of your last change is \"delete the first five letters\"."
          ],
          [
            2,
            "\"sky\". Asha's word is still there."
          ]
        ]
      },
      "cards": [
        [
          "What is undo in a shared document?",
          "A new change that does the opposite of your own last one."
        ],
        [
          "Why mark undo changes?",
          "So that a second undo goes further back and does not undo the first."
        ]
      ]
    },
    {
      "id": "a-connection-that-fails-politely",
      "title": "A connection that fails politely",
      "ask": {
        "q": "The WebSocket drops for ten seconds. What does it do about what was sent in the meantime?",
        "options": [
          "Nothing",
          "Delivers it later",
          "Reports an error for each message"
        ],
        "answer": 0,
        "why": "It keeps the order while it is connected. After that, it is a new connection that knows nothing of the old one."
      },
      "body": "You need messages in both directions, at any moment, with little delay. Asking again and again works everywhere and is slow and wasteful. Server-sent events go only one way, but they reconnect by themselves, and you can send your own changes with ordinary requests. A WebSocket goes both ways over one connection, and it is the usual choice.\n\nWhat it does not give you, you add yourself, and by now you have all of the parts. A number for each version, so that you notice a gap. An id for each batch, so that a repeat does no harm. A confirmation. And \"the last I have is 131\" when you come back.\n\nFrom there, working offline is a small step. To the editor it is just a very long wait for a confirmation. Changes are collected, and kept in the browser's own storage so that they survive a restart. On return, first fetch what was missed, then adjust your own, then send.\n\nIt has limits that are not technical. After two weeks offline, the changes will still fit together by the rules, and the text may make no sense. In that case, show people what was changed.\n\nSay how things are, in small print at the edge: \"Saved\", \"Saving\", \"Offline, changes are kept on this device\". A few plain words prevent a lot of fear.\n\nWhen you reconnect, wait a little longer after each failed attempt and add some chance. If the server restarts, a hundred thousand browsers will notice at the same moment.",
      "trap": "Trusting \"it is a WebSocket, so it is reliable\". Reliable within one connection. Phones change networks all the time.",
      "interview": "Choose WebSocket for two-way traffic. Then immediately add what it lacks: resume, duplicates, confirmation. Offline is the same buffer, kept longer.",
      "play": {
        "type": "compare",
        "prompt": "How do changes get to you?",
        "items": [
          [
            "Asking every second",
            "Works through any network. But it is always late by up to a second, and most answers are \"nothing new\"."
          ],
          [
            "Server-sent events",
            "The server speaks and you listen, over ordinary HTTP. Reconnects on its own. Your changes go out as normal requests."
          ],
          [
            "WebSocket",
            "Both directions, at once, over one connection. The usual choice for an editor. Resuming after a break is up to you."
          ]
        ]
      },
      "cards": [
        [
          "What does a WebSocket not do for you?",
          "Bring back what you missed during a break."
        ],
        [
          "How does offline work fit in?",
          "As a very long wait for a confirmation. Collect, catch up, adjust, send."
        ]
      ]
    },
    {
      "id": "how-the-parts-fit-together",
      "title": "How the parts fit together",
      "ask": {
        "q": "The part that draws the text, and the part that talks to the server. Which one should know about the other?",
        "options": [
          "The syncing part uses the editor, and the editor does not know it exists",
          "Both should know each other",
          "Drawing should know about syncing"
        ],
        "answer": 0,
        "why": "Then the editor also works alone, in tests, offline, or in another product."
      },
      "body": "From top to bottom: a view that shows the text and catches what you do. Under it the editor's core, which has the document and a list of permitted changes. Under that the sync part, with the confirmed text, the batch that is out, and the collection. Then the connection.\n\nThe core does not know who asked for a change. A key press, a paste, a button and a change from Tokyo all call the same functions. That is why undo, shortcuts and other people's edits do not get in each other's way.\n\nInside the core, the document is a tree: paragraphs and headings with pieces of text in them, and marks such as bold on the pieces. For syncing, you think in lists. That fits together well, since a paragraph is a list of letters and a document a list of paragraphs. The same rules for \"something was inserted before me\" work on both levels.\n\nHow do you get it on the screen? Browsers have `contenteditable`, which lets people type anywhere in a page. It is a start, but each browser behaves a little differently. So editors use it only to receive what you type, and keep their own model as the truth. Libraries such as Lexical, ProseMirror and TipTap work this way. The other route is to draw everything yourself on a canvas, as Google Docs does nowadays. That gives complete control, and you have to build selection, input methods and accessibility yourself.\n\nFile formats like Word belong at the edge. Convert when something is opened or saved out. Never let them into the core, or you cannot change your own model any more.",
      "trap": "Storing HTML as the document. It mixes contents with looks, allows a hundred ways to write the same thing, and opens the door to scripts.",
      "interview": "Draw the layers and the direction of knowledge. Tree inside, lists for sync. Then rendering: contenteditable as an input device, or canvas at a price.",
      "play": {
        "type": "sort",
        "prompt": "Which part is responsible?",
        "buckets": [
          "Editor core",
          "Sync part",
          "Server"
        ],
        "items": [
          [
            "Making a selected word bold",
            0,
            "A change to the document, whoever asks for it."
          ],
          [
            "Holding back typing until the last batch is confirmed",
            1,
            "It keeps the three layers."
          ],
          [
            "Deciding which of two changes comes first",
            2,
            "There has to be one place for that."
          ],
          [
            "Turning an incoming change into calls on the editor",
            1,
            "The editor does not know where it comes from."
          ],
          [
            "Checking that a heading contains only text",
            0,
            "Rules about what a document may look like."
          ]
        ]
      },
      "cards": [
        [
          "Which direction does the knowledge go?",
          "The sync part knows the editor. The editor does not know the sync part."
        ],
        [
          "What is contenteditable good for?",
          "Receiving input. The truth is in the editor's own model."
        ]
      ]
    }
  ]
};

export default guide;

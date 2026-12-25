/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/33-appWall.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "build-a-wall-of-pictures",
  "title": "How to Build a Wall of Pictures",
  "category": "apps",
  "promise": "Pictures of every shape, packed without holes, thousands of them, on a slow connection. A page that looks simple and is not.",
  "chapters": [
    {
      "id": "why-this-is-a-layout-problem",
      "title": "Why this is a layout problem",
      "ask": {
        "q": "What makes a page like Pinterest harder than an ordinary feed?",
        "options": [
          "The pictures have different heights and stand in columns",
          "It has more pictures",
          "People scroll faster"
        ],
        "answer": 0,
        "why": "That one property decides how you load, order, draw and clean up."
      },
      "body": "A feed is one column. The next thing goes below the last. A grid has rows of equal height. The next thing goes to the right, or starts a new row. A wall of pictures has columns of equal width, and each picture keeps its own height. So \"next\" has no obvious meaning any more.\n\nSay what must hold before you start. Pictures that come earlier should be further up. That is a promise to whoever worked out the order, and it means that you may not simply shuffle them until they fit perfectly. The number of columns depends on the window. More pictures come as you scroll. And it has to work on a phone and with a keyboard.\n\nFrom this follow five questions, one for each of the next chapters or so. Where does each picture go? In what order does the keyboard go through them? How do you keep the page from jumping while they load? What do people see on a slow line? And how do you prevent the page from getting heavier and heavier?\n\nA lot is just as in any feed, and you can read it in the guide to building one: loading more with a mark, storing each thing once, showing a saved picture as saved right away.",
      "trap": "Spending the first half hour on the server. The interesting part of this problem is in the browser.",
      "interview": "Name the layout as the constraint that shapes the rest, state the ordering promise, and say what you take over from a normal feed.",
      "play": {
        "type": "sort",
        "prompt": "Special for a wall, or the same as any feed?",
        "buckets": [
          "Special",
          "Same as any feed"
        ],
        "items": [
          [
            "Where the next picture goes",
            0,
            "Three columns, three possible places."
          ],
          [
            "Loading more with a cursor",
            1,
            "The list underneath is an ordinary list."
          ],
          [
            "The order for the Tab key",
            0,
            "What you see and what is in the HTML can differ."
          ],
          [
            "Saving a picture with one tap",
            1,
            "Show it at once, confirm later."
          ]
        ]
      },
      "cards": [
        [
          "Which promise rules out perfect packing?",
          "Earlier pictures should be further up."
        ],
        [
          "What makes a wall different from a grid?",
          "Equal widths, but every picture keeps its own height."
        ]
      ]
    },
    {
      "id": "placing-them",
      "title": "Placing them",
      "ask": {
        "q": "Three columns, at heights 300, 180 and 240. Where does the next picture go?",
        "options": [
          "Into the second, the shortest",
          "Into the first",
          "Where there is most space on the right"
        ],
        "answer": 0,
        "why": "It keeps the bottom edge even, and the picture is as far up as it can be."
      },
      "body": "Taking turns, first column, second, third, first again, is the easiest rule. It ignores heights. After fifty pictures one column can be a whole screen longer than another.\n\nBetter: write down how tall each column is. Every picture goes to the shortest, and its height is added. The order stays as it was, and the edge at the bottom remains fairly even.\n\n```\nconst tops = Array(columns).fill(0);\nfor (const pic of pictures) {\n  const c = tops.indexOf(Math.min(...tops));\n  pic.x = c * (width + gap);\n  pic.y = tops[c];\n  tops[c] += pic.height + gap;\n}\n```\n\nKeep `tops`. When more pictures come, you go on from there. Nothing that is already there moves.\n\nPut them in place with `transform: translate(x, y)` inside a box whose height you set yourself: that of the tallest column. The browser does not have to recalculate the whole page if one of them moves.\n\nIf the window gets wider, the columns only change at certain widths. As long as there are three of them, only the scale changes. When a fourth fits, calculate everything again, but wait until the person has stopped pulling. Afterwards, try to have the same picture in view as before. It is not easy, and some sites simply go back to the top.\n\nFor languages written from right to left, begin at the right. The rest stays the same.",
      "trap": "Sorting by height to close the gaps. It looks better and breaks the promise about the order.",
      "interview": "Greedy, shortest column first, in order. Persist the column heights so that appending never moves anything. Recompute only when the number of columns changes.",
      "play": {
        "type": "lab",
        "lab": "WallLab"
      },
      "cards": [
        [
          "What do you have to remember to add more pictures?",
          "The height of each column."
        ],
        [
          "When must everything be calculated again?",
          "When the number of columns changes."
        ]
      ]
    },
    {
      "id": "the-order-nobody-sees",
      "title": "The order nobody sees",
      "ask": {
        "q": "You build three column boxes and put pictures in them. Somebody presses Tab. Where do they go?",
        "options": [
          "Down the whole first column, then the second",
          "From left to right",
          "At random"
        ],
        "answer": 0,
        "why": "The keyboard follows the HTML and not the picture on the screen. In the HTML, the first column comes first."
      },
      "body": "There are two ways to make columns. Three boxes side by side, each with its own pictures. Or all pictures in one box, each put into place by calculation.\n\nThey look the same. With the first, the HTML has all of column one, then all of column two. Someone with a keyboard or a screen reader goes through dozens of pictures down the left before they reach the second picture in the top row. The order that was so carefully worked out is lost for them.\n\nWith the second, the pictures are in the HTML in their proper order, whatever their place on the screen. The Tab key follows it. That is the real reason to calculate positions, along with one more: because you know the height of the box, you can take pictures out without anything moving.\n\nCSS is learning to do this. `display: grid-lanes` places items in the shortest column and keeps the order in the HTML. Safari had it first. Look up the current support, and put it in `@supports` with a fallback. It does not remove pictures that are out of view, though, so very long walls still need some calculation.\n\nWhat else helps: a container with `role=\"list\"`, a description for every picture, and a focus that you can see. If somebody has scrolled far down and presses Tab, the focus should go to something in view, not to the very first picture.",
      "trap": "Setting `tabindex` to 1, 2, 3 to repair the order. It breaks as soon as something else on the page wants a place. Put the HTML in order.",
      "interview": "This is the argument that people remember: visual order and DOM order are separate, and only one of the approaches lets you keep both right.",
      "play": {
        "type": "compare",
        "prompt": "Two ways to make columns",
        "items": [
          [
            "Three boxes side by side",
            "A few lines of CSS, and the browser does the work. But the keyboard goes down each column in turn, and adding pictures evenly is awkward."
          ],
          [
            "Calculated positions",
            "The HTML stays in the right order, new pictures can be added anywhere, and old ones taken out. You have to do the arithmetic and repeat it when the window changes."
          ]
        ]
      },
      "cards": [
        [
          "What does the Tab key follow?",
          "The order in the HTML."
        ],
        [
          "Two advantages of calculated positions?",
          "The HTML keeps the right order, and pictures out of view can be removed without a jump."
        ]
      ]
    },
    {
      "id": "room-for-a-picture-that-is-not-there-yet",
      "title": "Room for a picture that is not there yet",
      "ask": {
        "q": "What do you need to know to place a picture before it has loaded?",
        "options": [
          "Its width and height",
          "Nothing, you have to wait",
          "Its file size"
        ],
        "answer": 0,
        "why": "With the proportions, you know how tall it will be. The picture then fills a space that is already waiting for it."
      },
      "body": "If you wait for the pictures to find out how tall they are, everything moves with each one that arrives. People tap on the wrong thing.\n\nSo the server sends the size together with the address. It knows it, because it has processed the picture. The height on the screen is column width times height divided by width. That is all you need for the layout, and it is finished before the first picture is there.\n\nIt can send a main colour as well. Seven characters, and in place of a grey box there is one that already fits the picture. A very small, blurred version is another way.\n\n```\n{ id: \"p81\", alt: \"Clay pots on a shelf\", width: 736, height: 1104, color: \"#c9a27c\",\n  sizes: { 236: \"…\", 474: \"…\", 736: \"…\" } }\n```\n\nThe server cannot do the layout itself. It does not know how wide the window is, and so not how many columns there are. If it sends finished HTML for the first view, it sends the pictures in order and without places. The browser adds these.\n\nWhat about extremes? A picture 1,000 wide and 20 high would be a strip of four pixels in a narrow column. Set a smallest and a largest height, and let `object-fit: cover` cut off the rest.\n\nAnd if one does not load? Mostly it is enough to leave the coloured box. In a random selection, nobody misses anything.",
      "trap": "Forgetting the text under the picture. A title of one or two lines changes the height. Limit it to a fixed number of lines, or measure it.",
      "interview": "The box before the bytes: intrinsic size in the response, a colour as placeholder. Server owns content, browser owns geometry.",
      "play": {
        "type": "sort",
        "prompt": "Who knows it first?",
        "buckets": [
          "Server",
          "Browser"
        ],
        "items": [
          [
            "The proportions of a picture",
            0,
            "It has seen the file."
          ],
          [
            "The number of columns",
            1,
            "Depends on the window."
          ],
          [
            "The main colour",
            0,
            "Worked out once, when it was uploaded."
          ],
          [
            "Which size of the file is best",
            1,
            "Depends on the screen and its sharpness."
          ]
        ]
      },
      "cards": [
        [
          "Why does the server send width and height?",
          "So that the space can be reserved before the picture loads."
        ],
        [
          "Why can't the server do the layout?",
          "It does not know the width of the window."
        ]
      ]
    },
    {
      "id": "the-right-file-for-the-screen",
      "title": "The right file for the screen",
      "ask": {
        "q": "A column is 236 pixels wide on a phone with a very sharp screen. How wide should the file be?",
        "options": [
          "236",
          "About 474 to 708",
          "As large as possible"
        ],
        "answer": 1,
        "why": "Such screens have two or three real dots for each pixel. Less looks soft, more is wasted."
      },
      "body": "Pictures are nearly all of the weight here, so this is where it pays to be careful.\n\nGive the browser a choice of sizes, and it picks one that fits its window, its sharpness, and perhaps the connection:\n\n```\n<img src=\"p-236.jpg\" srcset=\"p-236.jpg 236w, p-474.jpg 474w, p-736.jpg 736w\"\n     sizes=\"236px\" width=\"236\" height=\"354\" alt=\"Clay pots on a shelf\">\n```\n\n`sizes` says how wide it will be shown. Without it, the browser assumes the whole window and takes one that is far too large.\n\nAs for the format, AVIF and WebP are much smaller than JPEG at the same quality, and all current browsers can show them. With `picture` you can offer several, and the browser takes the first it knows. JPEG has one trick worth knowing: saved as \"progressive\", it appears at once as a blurred whole and then gets sharper, and not from top to bottom.\n\nThe first row should come first. Give those pictures `fetchpriority=\"high\"`. Everything further down gets `loading=\"lazy\"` and is fetched only when it comes near. Never put `lazy` on the ones at the top. It slows down exactly what people are waiting for.\n\nBrowsers used to allow about six downloads per address, and sites spread their pictures over several. With HTTP/2 and HTTP/3, that is no longer needed, and even does harm. One address, close to the visitor, is best.",
      "trap": "Sending the original from the camera and making it smaller with CSS. It looks right and is ten times too heavy.",
      "interview": "srcset with sizes, modern formats with a fallback, priority for the first row and lazy for the rest, one CDN host.",
      "play": {
        "type": "sort",
        "prompt": "Which setting for which picture?",
        "buckets": [
          "High priority",
          "Lazy"
        ],
        "items": [
          [
            "The first row",
            0,
            "People are looking at it right now."
          ],
          [
            "Pictures two screens down",
            1,
            "Perhaps nobody scrolls that far."
          ],
          [
            "The largest picture at the top",
            0,
            "It decides how quick the page seems."
          ],
          [
            "Pictures in a menu that is closed",
            1,
            "They may never be shown."
          ]
        ]
      },
      "cards": [
        [
          "What does the `sizes` attribute say?",
          "How wide the picture will be shown, so that the browser can choose a file."
        ],
        [
          "Which pictures must not be lazy?",
          "Those visible at the start."
        ]
      ]
    },
    {
      "id": "appearing-in-order",
      "title": "Appearing in order",
      "ask": {
        "q": "Twenty pictures load at the same time on a slow line. How should they appear?",
        "options": [
          "Each as soon as it is there",
          "From the top, in order, as far as they are ready",
          "All together at the end"
        ],
        "answer": 1,
        "why": "Otherwise they pop up all over the wall, and the eye does not know where to go."
      },
      "body": "You have four choices. Show each one when it is there: quick, and restless, like popcorn. Load one after another: calm, and terribly slow, because the line is idle in between. Load all together and show them when the last is there: one slow picture holds up everybody.\n\nThe best is to separate loading and showing. Load them all at once, to use the line. Show number seven only when one to six are there. That way the wall fills from the top.\n\nA picture can be loaded without being on the page:\n\n```\nconst img = new Image();\nimg.src = url;\nawait img.decode();        // ready to be shown without a hitch\n```\n\nBut put a limit on the patience. If number three does not arrive within a second or so, go on without it and let it fade in later. Otherwise one broken file stops the whole wall.\n\nIs it worth it? On a quick line nobody sees a difference. With coloured boxes in the right places, much of the restlessness is gone anyway. It is one of those things that you add if you have measured slow connections among your visitors. Keep the fading short, and leave it out for people who have asked for less motion.",
      "trap": "Building this before the space is reserved. If boxes jump, order does not help.",
      "interview": "Decouple download from reveal. Compare the four strategies in one sentence each, and add the timeout, which most people forget.",
      "play": {
        "type": "walk",
        "prompt": "Pictures 1, 2 and 3 are requested together. Number 2 is slow.",
        "lanes": [
          "Network",
          "Page"
        ],
        "items": [
          [
            0,
            "Number 1 arrives."
          ],
          [
            1,
            "Shows 1."
          ],
          [
            0,
            "Number 3 arrives."
          ],
          [
            1,
            "Keeps 3 back, because 2 is still missing."
          ],
          [
            0,
            "Number 2 arrives."
          ],
          [
            1,
            "Shows 2 and then 3 right after it."
          ]
        ]
      },
      "cards": [
        [
          "Load in parallel or in order?",
          "Load in parallel, show in order."
        ],
        [
          "How do you load a picture without showing it?",
          "new Image() with a src, and await decode()."
        ]
      ]
    },
    {
      "id": "always-a-step-ahead",
      "title": "Always a step ahead",
      "ask": {
        "q": "When do you ask for the next batch of pictures?",
        "options": [
          "When somebody reaches the end",
          "One or two screens before the end",
          "All at the beginning"
        ],
        "answer": 1,
        "why": "The list has to arrive, and then the pictures as well. If you wait for the end, people see emptiness."
      },
      "body": "At the end it is too late. First the list comes, then you know the addresses, then the pictures begin to load. That is two waits in a row.\n\nSo put an invisible marker some way above the end, and let an `IntersectionObserver` tell you when it is near. Then ask for the list, calculate the places, and start loading the pictures. When people get there, all is ready.\n\nHow many at a time? It depends on the number of columns. A big screen shows 40 pictures at once, a phone six. Two to three screens' worth is a good amount: 10 to 20 on a phone, 40 or more on a big screen. Pinterest itself is said to send a fixed number of about 25, so adjusting it is an idea of ours and not a must.\n\nThe mark for \"where was I\" is the same as in any feed: a cursor and not a count.\n\nAsk only once. If the marker comes into view, goes and comes back, there must not be three requests on their way. If one fails, show a button at the end and do not try silently for ever.\n\nAnd give people a way to reach the bottom of the page. An endless wall with a footer that runs away is a classic annoyance. Put the footer's links somewhere else.",
      "trap": "A scroll event that measures positions each time. It runs constantly, and each measurement can force the browser to calculate the page.",
      "interview": "Observer with a margin, batch size by columns, one request at a time, failure with a button. Two waits in a row are the reason for being early.",
      "play": {
        "type": "order",
        "prompt": "Somebody scrolls towards the end.",
        "items": [
          "The marker comes into view",
          "The next list is requested with the cursor",
          "Sizes arrive, and places are calculated",
          "Coloured boxes appear below the edge of the screen",
          "The pictures load into them",
          "The person arrives and sees a finished wall"
        ]
      },
      "cards": [
        [
          "Why ask one or two screens early?",
          "Because the list and then the pictures have to load, one after the other."
        ],
        [
          "What should the batch size depend on?",
          "On how many pictures fit on the screen."
        ]
      ]
    },
    {
      "id": "cleaning-up-behind-you",
      "title": "Cleaning up behind you",
      "ask": {
        "q": "You remove pictures that have scrolled out of view. Why doesn't the page jump?",
        "options": [
          "The height of the box is set by you and does not depend on them",
          "The browser remembers their place",
          "It does jump a little"
        ],
        "answer": 0,
        "why": "The others are placed by calculation, and the box is as tall as you say. Nobody notices that something is missing."
      },
      "body": "After ten minutes of scrolling, there are a thousand pictures in memory. On a phone, the browser will simply close the page at some point.\n\nKeep only what is in view, plus about a screen above and below. On a big screen, that is some forty pictures. The rest exists only as data: a place, a size, an address. When somebody scrolls back, they are put in again.\n\nHere the calculated layout pays off once more. In an ordinary list you need empty space as a replacement. Here the box has a fixed height, and each picture knows its place.\n\nTo find what is in view, you do not have to go through a thousand of them. They are placed roughly from top to bottom, so you can search quickly for the first one, or keep a list for each stretch of 1,000 pixels.\n\nDo not remove the one with the keyboard focus. And remember that searching in the page only finds what is there.\n\nIf the tab has been open for half an hour without anybody looking at it, load everything afresh. The old pictures take up memory, and nobody remembers where they were anyway.\n\nWhen somebody opens a picture and goes back, they want to be at the same place. So show it on top of the wall and change the address, and leave the wall as it is underneath. Going back is then nothing but closing.",
      "trap": "Removing and adding exactly at the edge. On quick scrolling, people see holes. Leave a margin.",
      "interview": "Fixed container height plus absolute positions make removal free. Name the margin, focus, find in page, and restoring the position after a visit.",
      "play": {
        "type": "lab",
        "lab": "WindowLab"
      },
      "cards": [
        [
          "Why is removing pictures easy in this layout?",
          "The box has a set height, and every picture has a calculated place."
        ],
        [
          "How do you return to the same place after opening a picture?",
          "Show it on top and leave the wall as it is underneath."
        ]
      ]
    }
  ]
};

export default guide;

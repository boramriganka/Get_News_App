/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/32-appFeed.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "build-a-news-feed",
  "title": "How to Build a News Feed",
  "category": "apps",
  "promise": "A list that never ends, changes while you look at it, and stays open for hours. What it takes to keep it quick, correct and safe.",
  "chapters": [
    {
      "id": "where-the-page-is-built",
      "title": "Where the page is built",
      "ask": {
        "q": "A feed only you can see, behind a login. Do you build it on the server so that search engines find it?",
        "options": [
          "Yes",
          "No, they will never see it",
          "Only the first page"
        ],
        "answer": 1,
        "why": "Search is no argument for private pages. There are other reasons for a server, but not this one."
      },
      "body": "A page can be built in two places. The server can send finished HTML, and people see something quickly, even on a slow phone. Or the server sends a nearly empty page with a program that fetches the data and builds everything in the browser. The first picture comes later, but after that everything is close at hand.\n\nFor a public post that people share and search engines read, build it on the server. For your personal feed, the first reason disappears. What remains is speed at the start against what comes after. A feed is a place where people stay for a long time, tap a lot, and go back and forth. Most of the value is in the long part.\n\nSo a common choice is an application in the browser for the feed, and pages from the server for public posts. Or a mixture: the server sends the first few posts, and the browser takes over.\n\nThe other question is what happens when you open a post. If each page is loaded from scratch, everything is lost: the 200 posts you had loaded, where you were, the half-written reply. If the program stays and only changes what is shown, the post appears at once, because you already have most of it. When you go back, you are where you were. For a feed, this is close to a requirement.",
      "trap": "Answering \"server rendering, for SEO\" by reflex. First ask who can see the page.",
      "interview": "Separate the reasons: discovery, first view, long session. Decide per page type. Say that keeping state between pages is the main reason for a single-page app here.",
      "play": {
        "type": "lab",
        "lab": "RenderWhereLab"
      },
      "cards": [
        [
          "Why is SEO no argument for a private feed?",
          "Search engines cannot see it."
        ],
        [
          "What does a feed lose with full page loads?",
          "Loaded posts, the scroll position, and half-written text."
        ]
      ]
    },
    {
      "id": "four-layers",
      "title": "Four layers",
      "ask": {
        "q": "A like button needs to change a number. Should it call the server itself?",
        "options": [
          "Yes, it knows best what it needs",
          "No, it says what happened and lets another layer deal with it",
          "Only if there is no store"
        ],
        "answer": 1,
        "why": "Otherwise every button has its own idea of errors, retries and how to update the number elsewhere."
      },
      "body": "A feed stays open for hours, and many things want to change it: you, the network, live updates, another tab. It helps to have four layers with one job each.\n\nThe view shows what is in the store and reports what you do. The store holds the truth for this browser: posts, people, your draft, what is still being sent. The data layer talks to the server: it fetches, repeats, cancels, avoids asking twice, and turns replies into the form that the store wants. The server decides what is really true.\n\nActions go down, data comes up. The view never waits for the network directly, and the store does not know that there is one.\n\nThis pays off with everything that comes later. \"Show the like before the server has confirmed\" belongs in the data layer and the store, and no button has to know. \"Draw only what is visible\" belongs in the view, and the store has no idea. If you cannot say which layer a feature belongs to, that is a sign to think again.\n\nYou do not have to write it all. Libraries such as TanStack Query, RTK Query, Relay and Apollo are data layers, some with a store included.",
      "trap": "One huge hook that fetches, stores, repeats and draws. It works for the first screen, and the second one copies it.",
      "interview": "Name the layers and the direction. Then place two or three features in them, to show that the division is useful.",
      "play": {
        "type": "sort",
        "prompt": "Which layer?",
        "buckets": [
          "View",
          "Store",
          "Data layer"
        ],
        "items": [
          [
            "Two components want the same person at once: ask only once",
            2,
            "It sees all requests."
          ],
          [
            "Only draw the posts on the screen",
            0,
            "Nobody else needs to know."
          ],
          [
            "The text you have started to write",
            1,
            "It should survive a change of page."
          ],
          [
            "Repeat a request that failed",
            2,
            "With a pause in between."
          ],
          [
            "A heart that beats when tapped",
            0,
            "Purely for show."
          ]
        ]
      },
      "cards": [
        [
          "What does the data layer do?",
          "Everything about the network: fetching, repeating, cancelling, avoiding duplicates, tidying up replies."
        ],
        [
          "Which layer has the final word?",
          "The server."
        ]
      ]
    },
    {
      "id": "store-each-thing-once",
      "title": "Store each thing once",
      "ask": {
        "q": "Asha changes her photo. She appears in 14 posts on your screen. How many places do you have to change?",
        "options": [
          "1",
          "14",
          "None, reload the page"
        ],
        "answer": 0,
        "why": "If a post says \"written by person 7\" and not \"written by Asha with this photo\", there is one record to change."
      },
      "body": "The server often sends things nested: a post with its author, its pictures, and a few comments, each with its author. That is convenient for sending, and bad for keeping. The same person is then in there 14 times, and after a change some of them are old.\n\nSo take it apart. A table of posts by id, a table of people by id, a table of pictures. A post has `authorId: 7`. And the feed itself is nothing but a list of post ids, with a note on how to get more:\n\n```\nposts:  { p1: { authorId: \"u7\", text: \"…\", likes: 12, likedByMe: false } }\npeople: { u7: { name: \"Asha\", photo: \"…\" } }\nfeed:   { ids: [\"p1\", \"p2\"], older: \"cursor…\", newer: \"cursor…\", loadedAt: 1766570000 }\n```\n\nIt is how a database would do it. A like changes one post, and it changes in the feed, in the open post and in the search results. Loading more means adding ids to a list. The same post in two lists exists once.\n\nDoubles take care of themselves too. If a post arrives a second time, it overwrites the first. You only have to make sure that its id is not in the list twice.\n\nWho takes it apart? The server can, or your data layer can. It is easier on slow phones if the server does it.\n\nCareful with two versions of the same thing. The feed may send a short version of a post, and the detail page a full one. When the short one arrives later, merge it, and do not let it erase the rest.",
      "trap": "Copying a post into the state of the detail page. From then on there are two truths.",
      "interview": "Entities by id, the feed as a list of ids plus cursors. Name the benefit: one update is visible everywhere.",
      "play": {
        "type": "sort",
        "prompt": "Asha likes a post that is in the feed and also open in a window. What is changed?",
        "buckets": [
          "Changed",
          "Untouched"
        ],
        "items": [
          [
            "The post's record",
            0,
            "One like more, and \"liked by me\"."
          ],
          [
            "The feed's list of ids",
            1,
            "The same posts in the same order."
          ],
          [
            "Asha's record",
            1,
            "She is still the same person."
          ],
          [
            "A copy of the post in the open window",
            1,
            "There is no copy. It shows the same record."
          ]
        ]
      },
      "cards": [
        [
          "What is a feed in a normalized store?",
          "An ordered list of post ids, with cursors for more."
        ],
        [
          "What does storing each thing once save you?",
          "Finding and changing every copy."
        ]
      ]
    },
    {
      "id": "asking-for-more",
      "title": "Asking for more",
      "ask": {
        "q": "You have loaded 30 posts. Then five new ones are added at the top. You ask for \"the 10 after the first 30\". What do you get?",
        "options": [
          "The next ten",
          "Five that you already have, and five new ones",
          "An error"
        ],
        "answer": 1,
        "why": "Everything has moved down by five. The first 30 are no longer the ones you saw."
      },
      "body": "Counting works for a list that stands still. A feed does not. Something added at the top gives you doubles, and something deleted makes you miss one, which nobody notices.\n\nSo say where you were, not how far: \"10 after post p30\". The server gives you a mark along with each batch, called a cursor, and you hand it back. It should be a string that means nothing to you, so that the server can change what is in it.\n\nYou need it in both directions. Downwards for older posts, upwards to ask whether there is anything newer than your first. New posts are not simply put in at the top. The text you are reading would jump away. Show a small button that says \"5 new posts\", and let people decide.\n\nNever let the browser say whose feed it wants. `GET /feed?user=7` invites people to try 8. The server knows from the login who is asking.\n\nWhen do you load more? A bit before the end, one or two screens. Put an invisible marker near the bottom and let an `IntersectionObserver` tell you when it comes into view. That is much cheaper than calculating something on each scroll event. And keep an ordinary \"Load more\" button for those who use the keyboard, and for when loading fails.\n\nShops do it the other way round for good reasons. Their list hardly changes, and people want to go to page 7 and send somebody the link.",
      "trap": "Feeds that are sorted by relevance. If the order changes between two requests, no mark helps. The server has to keep the order for a while.",
      "interview": "Cursor against offset with a concrete example. Both directions, identity from the session, prefetch with an observer, new posts behind a button.",
      "play": {
        "type": "lab",
        "lab": "PagingLab"
      },
      "cards": [
        [
          "Why does counting break in a feed?",
          "New or deleted posts shift everything after them."
        ],
        [
          "How do you offer new posts?",
          "With a button. Putting them in would move what people are reading."
        ]
      ]
    },
    {
      "id": "thousands-of-posts-a-dozen-on-the-page",
      "title": "Thousands of posts, a dozen on the page",
      "ask": {
        "q": "After 20 minutes of scrolling, 800 posts are loaded. How many should be in the page?",
        "options": [
          "800",
          "100",
          "About a dozen"
        ],
        "answer": 2,
        "why": "Only what you can see, and a little above and below. The others are remembered but not drawn."
      },
      "body": "Every element costs memory and takes part when the browser calculates the page. A long session makes a feed slower and slower, unless you clean up.\n\nSo draw the posts near the window, and put empty space of the right height in place of the rest. The scroll bar does not notice. As you scroll, some are added at one end and removed at the other.\n\nPosts are not all equally tall, so you have to measure. Guess first, measure when a post is drawn, and remember it. If a post above turns out taller than expected, correct the scroll position in the same moment, or everything jumps.\n\nThree things break, and it is good to know them before somebody else tells you. The browser's own search only finds what is in the page. Someone who tabs through with the keyboard loses the focus when their post is removed, so keep that one. And when you go back from a post, you want to be exactly where you were. That works if posts and heights are still in the store.\n\nThere is a milder remedy that often suffices: `content-visibility: auto`. All posts stay in the page, but the browser skips the work for those out of view. Search and links keep working.\n\nWhile loading, show grey shapes the size of a post and not a spinner. Nothing jumps when the real thing arrives.",
      "trap": "Doing this on the first day. With 50 posts it only brings trouble. Measure, then decide.",
      "interview": "Window plus spacer, measured heights, scroll correction. Then the three things that break, unasked. And content-visibility as the lighter option.",
      "play": {
        "type": "lab",
        "lab": "WindowLab"
      },
      "cards": [
        [
          "What holds the place of posts that are not drawn?",
          "Empty space with the height they had when measured."
        ],
        [
          "Name two things that virtualization breaks.",
          "Find in page, and keyboard focus on a removed post."
        ]
      ]
    },
    {
      "id": "a-like-that-feels-instant",
      "title": "A like that feels instant",
      "ask": {
        "q": "You tap the heart. When should it turn red?",
        "options": [
          "When the server has confirmed",
          "At once",
          "After the animation"
        ],
        "answer": 1,
        "why": "It goes well nearly every time. So show it, and correct it in the rare other case."
      },
      "body": "Showing a result before it is certain is called an optimistic update. You change the store, send the request, and then one of two things happens. The server confirms and sends its own numbers, which you take over. Or it fails, and you put things back and say so in a short message.\n\nThe easy part is easy. These are the four that people forget.\n\nThe server is right. If you show 13 and it says 58, because others have been busy, it is 58, even if the number jumps.\n\nQuick double taps. Like, unlike, like: three requests that can arrive in any order. Send only the last state, \"liked: true\", and one after another. \"Toggle\" is a bad request, because repeating it does the opposite.\n\nFailure after you have moved on. You are on another page when the error arrives. The message must make sense there: \"Your like on Ravi's post could not be saved\".\n\nA live update that comes in between. Yours is on its way, and an older number arrives and overwrites it. As long as something of yours is under way, it takes precedence.\n\nWhat should not be shown in advance? Anything where a wrong promise hurts. \"Payment received\" is one.",
      "trap": "Putting back the old copy of everything after a failure. In the meantime other things may have changed. Undo only your own change.",
      "interview": "Apply, send, reconcile or roll back. Then server authority, ordering of repeated taps, idempotent requests, and what you would not do optimistically.",
      "play": {
        "type": "order",
        "prompt": "You tap like, and it goes well.",
        "items": [
          "The store changes, and the heart is red",
          "The request is sent",
          "The server saves it",
          "The reply brings the true number",
          "The store takes over that number"
        ]
      },
      "cards": [
        [
          "Who is right if the numbers differ?",
          "The server, always."
        ],
        [
          "Why send \"liked: true\" and not \"toggle\"?",
          "A repeated request then does no harm."
        ]
      ]
    },
    {
      "id": "a-post-that-does-not-get-lost",
      "title": "A post that does not get lost",
      "ask": {
        "q": "You write a post in a tunnel, press send, and close the tab. What should happen?",
        "options": [
          "It is sent later, exactly once",
          "It is lost, there was no connection",
          "It is sent twice to be safe"
        ],
        "answer": 0,
        "why": "Write it down first, then send. And give it a number, so that a repeat is recognised."
      },
      "body": "For a like, a small loss is bearable. For a post that took ten minutes to write, it is not.\n\nSo before anything is sent, it is stored in the browser's own database, in a list of things to be sent. Then it appears in the feed, marked as \"sending\". Then the request goes out. On success it is crossed off the list, and the temporary post is replaced by the real one. On failure it stays on the list and is tried again, also after a restart.\n\nRepeating can create doubles, because perhaps only the reply was lost. That is why every entry gets a key when you press the button and not when it is sent. The server remembers the key and does not make a second post.\n\nThree things belong together: showing it at once, writing it down, and the key. Without the list, closing the tab loses the post. Without the key, repeating makes two of them.\n\nHow do you repeat? Wait longer each time, 1, 2, 4, 8 seconds, with some chance added. Stop after a while and say so. Do not repeat what will not get better: 400, 401, 403, 404, 422.\n\nSome browsers can send the list later even when the page is closed, with Background Sync. Not all can, so it is an extra and must not be the plan.\n\nPictures go first. They are uploaded on their own, you get an id for each, and the post contains only the ids. If the upload breaks, you do not have to send the text again.",
      "trap": "Making a new key for each try. It then protects against nothing.",
      "interview": "Outbox, idempotency key made on submit, backoff with jitter, and a list of errors not to retry. Optimistic display on top.",
      "play": {
        "type": "walk",
        "prompt": "You press send while the connection is failing.",
        "lanes": [
          "You",
          "Browser",
          "Server"
        ],
        "items": [
          [
            0,
            "Press send."
          ],
          [
            1,
            "Makes a key, stores the post in its list, and shows it as \"sending\"."
          ],
          [
            1,
            "Sends it."
          ],
          [
            2,
            "Saves the post. The reply is lost."
          ],
          [
            1,
            "Has heard nothing. Waits and sends it again with the same key."
          ],
          [
            2,
            "Knows the key. Does not make a second post and repeats the first reply."
          ],
          [
            1,
            "Crosses it off the list and removes \"sending\"."
          ]
        ]
      },
      "cards": [
        [
          "When is the key made?",
          "When you press send, once, and it is used for every try."
        ],
        [
          "What is an outbox in the browser?",
          "A stored list of things still to be sent, which survives a restart."
        ]
      ]
    },
    {
      "id": "text-from-strangers",
      "title": "Text from strangers",
      "ask": {
        "q": "Somebody writes `<img src=x onerror=steal()>` as a comment. When is that dangerous?",
        "options": [
          "Always",
          "When you insert it into the page as HTML",
          "When it is stored"
        ],
        "answer": 1,
        "why": "As text it is just an odd comment. As HTML, the browser carries it out, with your visitor's login."
      },
      "body": "What people write is data. It becomes a program only if you treat it as one. React, Vue and others display text as text, and that takes care of most cases. The holes are where you go around it.\n\n`dangerouslySetInnerHTML` is the first. If you really have to show HTML, because it comes from an editor, clean it with a list of what is allowed. Use a library that does nothing else, such as DOMPurify. Do not write it yourself.\n\nLinks are the second. `javascript:alert(1)` is a valid address. React 19 blocks it in an `href`, while older versions only print a warning, and most other tools let it through. Allow `http`, `https` and `mailto`, and check when you display it, not only when it is stored.\n\nBetter still, do not store HTML. How do you save a post with a mention and a link? As plain text with a list of places:\n\n```\n{ text: \"Thanks Ravi, see example.com\",\n  parts: [{ from: 7, to: 11, person: \"u9\" }, { from: 17, to: 28, link: \"https://example.com\" }] }\n```\n\nThe end is not included, as with `slice`. Agree on that and write it down, since being off by one makes the wrong letters blue. An app on a phone can show the same thing in its own way.\n\nThen a second wall, in case something slips through. A Content Security Policy tells the browser which scripts are allowed to run at all.\n\nAnd one more that has nothing to do with scripts: photos contain the place where they were taken. Remove such data when they are uploaded.",
      "trap": "Cleaning on input and trusting it from then on. Rules change, and old data stays. Escape on output, always.",
      "interview": "Output encoding by default, sanitize if HTML is unavoidable, allow only certain link schemes, store ranges and not markup, and CSP as the second wall.",
      "play": {
        "type": "lab",
        "lab": "MarkupLab"
      },
      "cards": [
        [
          "When does a stranger's text become dangerous?",
          "When it is inserted as HTML, or used as a link without checking."
        ],
        [
          "How do you store a mention without HTML?",
          "As plain text plus a list of ranges that say what each part is."
        ]
      ]
    },
    {
      "id": "the-box-you-write-in",
      "title": "The box you write in",
      "ask": {
        "q": "You want mentions in colour while people type. Is a `textarea` enough?",
        "options": [
          "No, it can only show plain text",
          "Yes",
          "Only with CSS"
        ],
        "answer": 0,
        "why": "A textarea has one style for everything. For anything more you need an editor."
      },
      "body": "For plain comments, use a `textarea`. It is accessible, quick, and works with every keyboard and language.\n\nIf you want colours, mentions or bold, the browser offers `contenteditable`. That makes any element editable, and it comes with a surprise for every browser. Nobody should build on it directly. Use an editor that hides it, such as Lexical, TipTap or ProseMirror.\n\nWhat the editor uses inside does not have to be what you store. It keeps a tree, because it needs it for the cursor and for undo. When sending, turn it into text with ranges.\n\nPasting is a second entrance for foreign HTML. People paste from websites, and all sorts of things come along. Take the plain text, or let the editor keep only what it knows.\n\nMost people never use the emoji picker, the GIFs or the photo editor. So do not load them at the start. Load them when somebody points at the button, and they are there by the time of the click.\n\nSave the draft as people type. Losing a paragraph because of a wrong swipe is one of the things that people do not forgive.\n\nAnd mentions need care with the keyboard. When you type `@ra`, a list appears. The arrows move in it, Enter chooses, Escape closes, and a screen reader has to hear what is selected. The pattern for that is called a combobox. Use one that is finished.",
      "trap": "Showing the rich editor to everybody at once. It can weigh more than the rest of the page. Show something that looks like it and load the editor when it is touched.",
      "interview": "Textarea if you can, an editor library if you must. Separate the inner model from what is stored. Treat paste as untrusted input, load extras on demand, keep drafts.",
      "play": {
        "type": "sort",
        "prompt": "Load it when?",
        "buckets": [
          "With the page",
          "When it is needed"
        ],
        "items": [
          [
            "The text field",
            0,
            "It is the point of the whole thing."
          ],
          [
            "The emoji picker",
            1,
            "Heavy, and seldom opened."
          ],
          [
            "The send button",
            0,
            "It has to react at once."
          ],
          [
            "The photo editor",
            1,
            "Only after a photo has been chosen."
          ]
        ]
      },
      "cards": [
        [
          "Why not build on contenteditable directly?",
          "Browsers differ. Let an editor library deal with that."
        ],
        [
          "Why is pasting a risk?",
          "It can bring foreign HTML into your editor."
        ]
      ]
    },
    {
      "id": "news-while-you-watch",
      "title": "News while you watch",
      "ask": {
        "q": "A celebrity's post gets 400 comments a second. You are looking at it. What should you be sent?",
        "options": [
          "Every comment",
          "The number of comments, now and then",
          "Nothing"
        ],
        "answer": 1,
        "why": "Nobody can read 400 comments a second. The number is all that a person can take in."
      },
      "body": "There are several ways to hear about something new. You can ask every minute: simple, and good enough for \"5 new posts\". The server can send events over an open HTTP connection, one way, and it reconnects by itself. Or a WebSocket, both ways, which is worth it if you also say things yourself, like \"I am looking at these three posts now\".\n\nAnd that is the most important trick: subscribe only to what is on the screen. The same observer that tells you when to load more also tells you which posts are visible. Subscribe when one comes in, unsubscribe when it goes.\n\nThen limit it. For a quiet post, send each comment. For a loud one, send only the number, once a second. The server decides which is which, since it knows how loud it is.\n\nA tab that is open for hours has its own problems. If the feed was loaded five hours ago, do not try to repair it. Offer to load it fresh, and forget the old one. If the laptop was asleep, ask for what you missed when it wakes up.\n\nAnd if two tabs are open, a like in one should be visible in the other. `BroadcastChannel` sends messages between tabs of the same site. Shared storage alone does not tell anybody that something has changed.",
      "trap": "A WebSocket because it is \"real time\", for a number that could be asked for once a minute. Every open connection costs something on the server.",
      "interview": "Match the transport to the need. Subscribe by visibility, reduce hot posts to counts, handle stale tabs and several tabs.",
      "play": {
        "type": "compare",
        "prompt": "How does the news get to you?",
        "items": [
          [
            "Asking now and then",
            "One request a minute. Easy, and works everywhere. Right for \"new posts available\"."
          ],
          [
            "Server-sent events",
            "The server speaks, you listen. Over ordinary HTTP, reconnects by itself. Right for notifications."
          ],
          [
            "WebSocket",
            "Both directions. Right if you keep changing what you want to hear about, or for typing indicators and chat."
          ]
        ]
      },
      "cards": [
        [
          "To what should a feed subscribe?",
          "Only to the posts that are visible right now."
        ],
        [
          "How do two tabs hear from each other?",
          "Through BroadcastChannel."
        ]
      ]
    },
    {
      "id": "reading-in-a-tunnel",
      "title": "Reading in a tunnel",
      "ask": {
        "q": "The connection is gone. What should the feed show?",
        "options": [
          "What it has, with a note that you are offline",
          "An error page",
          "A spinner"
        ],
        "answer": 0,
        "why": "Old posts are much better than none. Just say that they are old."
      },
      "body": "Errors come in two sizes. Small ones, where one thing did not work: a like, a further batch, a picture. Say so next to it, with a way to try again. Never let them take down the page. And big ones, where nothing could be loaded at all. Then there is a full page that says what happened, with a button.\n\nA service worker is a small program between your page and the network. It can keep things and answer without a connection. What it should do depends on what it is:\n\nThe program itself, scripts and styles: take the stored copy, always. The file names change with each version, so an old copy is never wrong.\n\nThe feed: show the stored copy at once, ask the network at the same time, and update when the answer comes. That is called stale while revalidate, and it makes going back to the feed feel instant.\n\nPictures: the stored copy, with a limit on the number.\n\nSending things: never from the store. That is what the list from two chapters ago is for.\n\nThen tell people the truth. \"You are offline. Showing posts from 14:10.\" Mark what has not been sent yet. Do not switch off the write button, because you can keep what they write.\n\nHTTP has some of this built in. With an `ETag`, the server gives a reply a kind of fingerprint. The browser asks \"is it still this one?\", and gets a very short \"yes\" and not all of it again.",
      "trap": "A service worker that also keeps the start page for ever. People stay on an old version, and you cannot reach them to fix it.",
      "interview": "Two sizes of failure, one strategy per kind of resource, and an honest display. Mention ETag for cheap checks.",
      "play": {
        "type": "sort",
        "prompt": "Where does the answer come from?",
        "buckets": [
          "Store first",
          "Store now, network after",
          "Network only"
        ],
        "items": [
          [
            "The program's scripts",
            0,
            "Each version has its own file name."
          ],
          [
            "The feed",
            1,
            "Show something, then freshen it up."
          ],
          [
            "Sending a comment",
            2,
            "It has to really get there."
          ],
          [
            "Profile photos",
            0,
            "They hardly ever change."
          ]
        ]
      },
      "cards": [
        [
          "What is stale while revalidate?",
          "Show the stored copy at once and refresh it from the network in the background."
        ],
        [
          "Which requests must never be answered from a store?",
          "Those that change something."
        ]
      ]
    },
    {
      "id": "quick-at-the-start-quick-after-an-hour",
      "title": "Quick at the start, quick after an hour",
      "ask": {
        "q": "Which measure matters most for a feed that is open for 30 minutes?",
        "options": [
          "How quickly the first post appears",
          "The size of the page",
          "How quickly it reacts to each tap"
        ],
        "answer": 2,
        "why": "The start happens once. Taps happen a thousand times."
      },
      "body": "Three numbers describe how a page feels. LCP: when the main thing is there, good below 2.5 seconds. CLS: how much things jump about, good below 0.1. INP: how long it takes from a tap until something changes, good below 200 ms. Look at the value for 75 percent of visits, on ordinary phones.\n\nFor the start, load in three rounds. First what is needed to see something: the frame and grey shapes. Then what is needed to read and to tap: text, pictures, the like button. Then everything else: emoji, menus, live updates, statistics.\n\nThere are many kinds of post: text, photo, poll, event, video. If you load the code for all of them, most of it is for nothing. The reply can say which kinds are in it, and you fetch only that code. But then you have the data and wait for the code. So load the common ones in advance.\n\nSplitting the code has a trap. If the first tap on the heart has to load its program first, the start was quick and the tap is slow. Load such things quietly as soon as the page has calmed down.\n\nIn the long run, it is the main thread that counts. Do little on scroll events. Do not read sizes and change styles in turn, because each time the browser has to calculate everything again. Give long work to a worker, or do it in pieces.\n\nThen measure with real people and not only on your own machine, and split it up: by phone, by country, by version. \"It got slower\" is usually \"it got slower on old phones since Tuesday\".",
      "trap": "Counting only the first load in the lab. A feed can score 100 there and be unbearable after ten minutes.",
      "interview": "Name the three measures with their limits, say why INP leads here, and describe the three rounds. Then the trap: code that is split too far makes taps slow.",
      "play": {
        "type": "sort",
        "prompt": "In which round is it loaded?",
        "buckets": [
          "First",
          "Second",
          "Later"
        ],
        "items": [
          [
            "The frame and the grey shapes",
            0,
            "Something to look at, at once."
          ],
          [
            "The first posts and the like button",
            1,
            "So that people can read and react."
          ],
          [
            "The emoji picker",
            2,
            "When it is quiet, or when somebody points at it."
          ],
          [
            "Code for polls, if there is none in view",
            2,
            "Only when one comes along."
          ],
          [
            "Statistics",
            2,
            "Never in anybody's way."
          ]
        ]
      },
      "cards": [
        [
          "What does INP measure?",
          "The time from a tap or key press until the page visibly reacts."
        ],
        [
          "How can code splitting make things worse?",
          "The first tap has to wait for its code to load."
        ]
      ]
    },
    {
      "id": "for-everyone-everywhere",
      "title": "For everyone, everywhere",
      "ask": {
        "q": "Arabic is read from right to left. How do you turn your layout around?",
        "options": [
          "With a second stylesheet",
          "With a mirror effect",
          "By having written \"start\" and \"end\" and not \"left\" and \"right\""
        ],
        "answer": 2,
        "why": "`margin-inline-start` means left in English and right in Arabic. Then one attribute turns everything around."
      },
      "body": "An endless list that keeps changing is difficult for anyone who does not use a mouse and eyes. Some of it is easily done.\n\nMark up the list as `role=\"feed\"` and each post as an `article`, with its author as the name. Then a screen reader can go from post to post. Offer a link at the top that jumps over the menu. Buttons are `button`, with a name if they show only a picture. Make them large enough, about 44 pixels. Whatever appears when you hover over something must also be reachable with the keyboard.\n\nSay new things politely: \"5 new posts\" in a region with `aria-live=\"polite\"`. But not every like. A popular post would talk without end. Interrupt only for real errors. And respect `prefers-reduced-motion`.\n\nFor languages, a few habits from the first day save a month later. Write `start` and `end` and not `left` and `right`. Give each post `dir=\"auto\"`, and the browser finds out by itself which way it runs. Never put sentences together from pieces, because the order is different in other languages.\n\nPlurals are more than one and many. Russian has three forms, Arabic six. `Intl.PluralRules` knows them. Numbers and dates are done by `Intl` too: \"103K\" here is something else there. And \"3 minutes ago\" goes out of date. Refresh it now and then, but only for recent posts.",
      "trap": "`count === 1 ? \"like\" : \"likes\"`. It is right in English and wrong in many other languages.",
      "interview": "Feed and article roles, focus, polite announcements, reduced motion. Logical properties, dir auto, plural rules, Intl. Say what is cheap if you do it from the start.",
      "play": {
        "type": "sort",
        "prompt": "Say it out loud to a screen reader?",
        "buckets": [
          "Yes",
          "No"
        ],
        "items": [
          [
            "\"5 new posts\"",
            0,
            "Politely, when there is a pause."
          ],
          [
            "Every new like on a post",
            1,
            "It would never stop talking."
          ],
          [
            "\"Your post could not be sent\"",
            0,
            "This one may interrupt."
          ],
          [
            "\"Loading\" for a fifth of a second",
            1,
            "It is over before it has been said."
          ]
        ]
      },
      "cards": [
        [
          "Which CSS turns around by itself for Arabic?",
          "Logical properties such as margin-inline-start."
        ],
        [
          "What should not be announced?",
          "Things that change all the time, such as counts."
        ]
      ]
    },
    {
      "id": "knowing-whether-it-works",
      "title": "Knowing whether it works",
      "ask": {
        "q": "When has somebody \"seen\" a post?",
        "options": [
          "When it was loaded",
          "When it was on the screen for an instant",
          "When at least half of it was visible for about a second"
        ],
        "answer": 2,
        "why": "Loading is not seeing, and neither is rushing past. A clear rule makes the number worth something."
      },
      "body": "You will want to know what people really see. The observer that you already use for loading more can tell you. Count a post once per session if at least half of it was visible for a second. How long it stayed visible says more about interest than a like does.\n\nCollect such things and send them in batches, when it is quiet, and what is left when the page is hidden. Use `sendBeacon`, which still works while the page is closing. Measuring must not make the page slower than what you want to measure.\n\nErrors that happen on other people's phones are invisible to you, unless they are reported. Send them with the version and the place in the code. For things that happen all the time, a sample is enough. For \"could not send post\", you want every single one.\n\nBring out risky changes with a switch: first for one percent, then ten. Compare the two groups, in speed, errors, and what they do. If something is wrong, turn the switch, and you do not have to release anything.\n\nAnd collect only what you need. What people look at says a lot about them. Say what you record, keep it for a limited time, and leave out what you have no use for.",
      "trap": "Never deleting old switches. After a year there are fifty, and nobody has tested the combinations.",
      "interview": "Define an impression, batch and send on hide, sample by importance, and release behind a flag with a comparison. Mention privacy without being asked.",
      "play": {
        "type": "order",
        "prompt": "You bring out a new, faster way of drawing the feed.",
        "items": [
          "It is finished, but switched off",
          "One percent of people get it",
          "You compare speed and errors with everyone else",
          "Ten percent, then half",
          "Everybody has it",
          "The old code and the switch are deleted"
        ]
      },
      "cards": [
        [
          "What is a sensible rule for \"seen\"?",
          "At least half visible for about a second, once per session."
        ],
        [
          "How do you send the last data when a page closes?",
          "With sendBeacon, when the page is hidden."
        ]
      ]
    }
  ]
};

export default guide;

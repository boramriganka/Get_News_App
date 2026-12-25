// How a shared document editor works, told with one list and two phones. The people are made
// up. The sync is not: every phone on the page runs `sync.js`.
const guestList = {
  slug: 'build-a-shared-document-editor',
  kind: 'story',
  look: 'list',
  title: 'The Guest List',
  promise: 'Two people edit one wedding list at the same second, and the wrong guest disappears. How a shared document really works, on two phones you can type on.',
  category: 'apps',
  publishedAt: '2026-12-25',
  featured: true,
  sections: [],
  opening: [
    'Asha’s sister gets married on Saturday. The guest list is in a shared note. Asha has it open on the train, and her cousin Ravi has it open at home.',
    'At 11:40 they both change something.',
  ],
  scenes: [
    {
      id: 'the-whole-list', title: 'Jonak is not invited',
      say: ['The simplest thing a phone can do is send the whole list every time.'],
      piece: 'WholeList',
      then: ['Whoever saves last wins, and the other one never finds out. For one small thing, like the title of a note, you can live with that. Not for a list that two people are writing.'],
      under: ['Could they not take turns?', 'They could. One person holds the pen, or each line is locked while somebody is in it. Nothing gets lost. But before the first letter appears, the phone has to ask for the lock and wait for the answer, and if Asha falls asleep on the train with a line locked, Ravi is stuck. Small locks with few people can work, and for things that cannot be merged, such as a photo being edited, a lock with a time limit is still a good answer.\n\nWhat decides it is one demand: your own letters must appear at once. Then your phone cannot ask first. It runs ahead, and so does everybody else’s, and the lists will be different for a moment. Everything below is about coming back together.'],
    },
    {
      id: 'only-the-change', title: 'So send only what you did',
      say: ['It is less to send, and it says what each of them meant.'],
      piece: 'RawEdit',
      then: ['Ravi’s phone did nothing wrong. When he touched the screen, letters 13 to 18 were Tutul. By the time his change arrived, somebody else was standing there.'],
      under: ['What is in a change', 'What was done, where, and to which version of the text. A place means nothing without the version, because “letter 13” of which list?\n\nTyping “Jonak” is one change and not five. If you mistype and correct it before anything has gone out, nobody has to hear about it. Adding, deleting and making bold stay separate, since each is combined with other people’s changes in its own way. Bold shows why meaning matters: you make a line bold while I put a word into the middle of it. You wanted my word bold too. If the change says “bold from here to here”, it can be stretched. If you had sent the finished text, there would be nothing to stretch.'],
    },
    {
      id: 'by-hand', title: 'Put it right yourself',
      say: ['This is the list as the server has it, with Jonak already in. The red letters are what Ravi’s change is about to take away.'],
      piece: 'Nudge',
      then: ['A shared editor does this sum for every change that arrives late. Something went in before your place? Move right. Something was taken out before it? Move left. After your place? Stay.'],
      under: ['The rules, and how to trust them', 'There is one small rule for each pair: insert against insert, insert against delete, and so on. The awkward case is two people typing in the very same spot. Either order is fine as long as every phone picks the same one, so there has to be a fixed rule for who goes first.\n\nA tiny mistake makes two lists drift apart, and you would not notice for days. So it is tested with noise. The code on this page was run through 250 made-up afternoons of 40 steps each, with slow mail and tunnels, and both lists had to be equal at the end of every one.'],
    },
    {
      id: 'the-real-thing', title: 'Now for real',
      say: ['Two phones and a server, and your change is moved along before it goes in. The envelopes travel at the speed of a bad train.'],
      piece: 'Together',
      then: ['What you type is there at once, on your own phone. It never waits for anybody. The other phone gets it when it gets it.'],
      under: ['Why a server in the middle', 'Phones could talk to each other directly. But who has the list when both batteries are empty? And if Asha was away for an hour, whom does she believe? A server keeps the list, and it decides the order in which changes count.\n\nIt also makes the problem smaller. With a hundred people there are not a hundred conversations. Every phone talks to one other side, the server, and does not care whether a change came from one person or from ninety-nine. Google Docs allows about a hundred editors in a document, and up to about half a second of delay still feels like being in one room.\n\nTreat every open tab as somebody of their own, even two tabs of the same person. Then there is one mechanism and no special case.'],
    },
    {
      id: 'the-tunnel', title: 'The tunnel',
      say: ['Asha’s train has a tunnel in it. There always is one.'],
      piece: 'Tunnel',
      then: ['For her phone, a tunnel is a very long wait for an answer. It keeps what she writes. When there is signal again it says which version it had last, gets everything after that, moves her own changes along, and sends them.'],
      under: ['What the connection does and does not do', 'The usual choice is a WebSocket: both sides can speak at any moment. While it is connected, messages arrive in order. When it breaks, it forgets. It brings back nothing that you missed. So the editor adds what is missing: a number on each version, to notice a gap; an id on each envelope, so that a repeat does no harm; and an answer for each one.\n\nThe waiting changes are kept in the phone’s own storage, so that they survive a restart. After two weeks offline everything will still fit together by the rules, and the text may make no sense at all. Then show people what was changed.\n\nWhen a server restarts, thousands of phones notice in the same second. Each waits a little longer after every failed try, and adds some chance, or they knock the server over again.'],
    },
    {
      id: 'one-at-a-time', title: 'Aunt Lily',
      say: ['Asha adds one more name, from between two hills.'],
      piece: 'OneAtATime',
      then: ['One envelope is out, never two. What you type meanwhile is collected and goes with the next one. On a good line that means many small envelopes, and on a bad one a few thick ones. Nobody had to choose a number.'],
      under: ['Three texts in one', 'So a phone keeps three things: the text the server has confirmed, the envelope that is out, and what is waiting. What you see on the screen is all three on top of each other. When somebody else’s change comes in, it goes into the confirmed text, and the other two are moved along, so that your unsent words do not jump.\n\nIf no answer comes, the same envelope is sent again with the same id. The server sees that it has it already and only answers.'],
    },
    {
      id: 'undo', title: 'Not my cake',
      say: ['Asha adds Priya, and it is the wrong Priya. A moment later Ravi writes something at the top. Then she presses undo.'],
      piece: 'Undo',
      then: ['Undo means: take back what I did. So everybody has their own pile. And nothing is rolled back, because that would roll back other people too. An undo is a new change that does the opposite, and it is moved along like any other.'],
      under: ['Small print of undo', 'A step is a word, or whatever you typed without a pause. Pasting is one step. If somebody has already deleted your word, undo has nothing to do, and that is right.\n\nAn undo is marked as one. Otherwise pressing it twice would undo the undo, and you would go back and forth between two states for ever. The undo that is built into the browser is no use here: it knows nothing of the others and puts back text that no longer fits.'],
    },
    {
      id: 'the-book', title: 'Who took Tutul off?',
      say: ['On Friday somebody asks. The server never kept a list. It kept a book of what was done to it.'],
      piece: 'Book',
      then: ['Read the first two lines of the book and you have the list as it was after two changes. The list itself is only the last page.'],
      under: ['What a book is good for', 'Nothing in it is ever altered. Lines are only added. That gives you four things for nothing: catching up after a tunnel, a history, undo, and a way to find out how something went wrong.\n\nNobody reads the book from page one each time. The server keeps the current text ready for newcomers, and puts a full copy in every few hundred lines. The “version history” people know is a friendlier layer on top: what was changed within a few minutes gets one entry, with a time and a name. To bring back an old version, write its contents as a new line. Then you can undo the bringing back as well.\n\nFive kinds of message are enough for all of this: here is the text; here is my change; I have it, it is version 146; somebody else did this; and here is what you missed.'],
    },
    {
      id: 'nobody-in-charge', title: 'And if there is no server?',
      say: ['Two laptops on a train without internet. Nobody decides the order. Then stop talking about places, and give every letter a name.'],
      piece: 'NoServer',
      then: ['“After L3” stays true whatever else has happened. A thing like this is called a CRDT. A deleted letter leaves its name behind, because somebody may still be about to write after it.'],
      under: ['Which one, then?', 'Moving changes along (operational transformation) suits an editor with a server, and Google Docs was built on it. Letters with names suit people who work offline for long, or without any server. They cost space: every letter carries its name around, and the names of deleted ones have to be cleared away some day.\n\nIf you have a server anyway, much of what names give you is something you already have. Drawing tools often need neither. Two people rarely change the same property of the same shape, so for each property the last change to reach the server simply wins. For a text that would be wrong.\n\nWhatever you choose, three things have to hold. Everybody ends with the same text. Nothing arrives before the thing it depends on. And the result still means what each person meant.'],
    },
    {
      id: 'in-an-interview', title: 'If somebody asks you to design this',
      say: ['Tell them about Meera. Two edits in the same second, one position that is no longer true, and the wrong guest goes. Everything you need follows from that.'],
      under: ['The five minutes after Meera', 'Say what must hold before you name a technology: own typing at once, up to a hundred people, others see it within half a second, everybody ends with the same text, a tunnel is survivable.\n\nThen choose, with a reason each. Send changes, not documents, because of size and meaning. A server, because the text must live somewhere and somebody must decide the order. Let conflicts happen and repair them, because locks make people wait. Move late changes along, because there is an order; names for letters if there were none. WebSocket, plus versions, ids and answers of your own. One envelope at a time. An append-only book, with snapshots.\n\nThen draw the layers. The view shows text and catches keys. The editor’s core holds the document and a list of permitted changes, and does not know who asked for one: a key, a button, or a phone in Tokyo. The sync part sits under it and uses it, never the other way round, so the editor also works alone. Inside, the document is a tree of paragraphs with pieces of text. A paragraph’s children are a list too, so the same moving along works for them.\n\nCursors of other people are not part of the document. Send them often, keep them nowhere.'],
    },
  ],
  ending: {
    title: 'Try to break it',
    say: ['Everything from this page is in these two phones: versions, moving along, tunnels, one envelope at a time, undo. Press the button, or be the menace yourself.'],
    piece: 'BreakIt',
    then: 'On Saturday everybody came. Tutul called from Toronto during the cake.',
  },
};

export default guestList;

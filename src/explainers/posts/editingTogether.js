const editingTogether = {
  slug: 'editing-the-same-document',
  title: "Two People Typing in One Document",
  promise: "You both type at once and the text still comes out right. Behind that is a rule for rewriting edits that arrive late.",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'MergeLab',
  sections: [
    {
      type: 'what',
      content: "In a shared document, everybody edits their own copy and sends the changes to everybody else. The hard part is that your change was made on text the other person had already altered. This piece is about how two copies that disagree for a moment end up the same.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You tell a friend on the phone, \"cross out the third item on the list\". While you were talking, they added something at the top. The third item is now a different one. Your instruction was right when you said it and wrong when they heard it.",
        dev: "It is a merge conflict that happens several times a second and that nobody is allowed to see. Git can stop and ask you. A text editor cannot stop between two letters.",
        interview: "The usual shape is optimistic replication: apply locally at once, reconcile later. What you choose is the reconciliation. Either transform operations against each other, or use a data type whose operations can be applied in any order.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Nobody would use an editor that waits for a server before showing a letter. So your letter appears immediately, and the software has to deal with the consequences.",
        dev: "The failure is silent. No exception, no red banner. Two people simply have different documents, and each believes theirs is the real one. You find out when one of them prints it.",
        interview: "It tests whether you can name what must hold: every copy ends the same, an edit never lands before something it depends on, and the result still means what each person meant. The third is the one that a simple \"last save wins\" throws away.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Each change is sent with the version it was made on. If the server has moved on since then, it works out how the newer changes shifted things, corrects the position, and then applies it. Everyone else gets the corrected version.",
        dev: "The server keeps a numbered list of accepted edits. A client sends one batch at a time, marked with the last number it knows, and collects further typing until the reply comes back.\n\n```\nclient → { base: 41, id: \"c7-12\", edit: [keep 8, delete 1, insert \"6\"] }\nserver: transform against 42, 43 … then store as 44\nclient ← { accepted: 44 }\nothers ← { number: 44, edit: … }\n```\n\nOne batch in flight means the server never has to untangle two of yours. The `id` lets it ignore a repeat after a dropped connection.",
        interview: "With a central server, operational transformation only needs to transform a client's edit against the edits it missed. Without a central order you need stronger guarantees, and that is where CRDTs fit: every character gets a permanent identity, so \"after this character\" stays true whatever else happens. You pay with metadata, and with markers for deleted text that must be cleaned up some day.\n\nMany design tools take a third route. Two people rarely change the same property of the same shape, so the last value to reach the server wins, property by property.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, Asha adds a name and Ravi changes the time. Applied as sent, Asha's screen reads \"Meet Rav6 at 5\", because position 8 is no longer where the 5 is. Adjust the edit first and both read \"Meet Ravi at 6\".",
        dev: "Type in both boxes and look for a case that breaks with adjusting on. The transform behind it runs in a test against two thousand random pairs of edits, and both sides must match every time. That kind of test finds mistakes here that hand-picked examples never do.",
        interview: "Undo is a good follow-up. If Ravi presses undo, the edit that should go is Ravi's last one, not Asha's. So undo is a new edit that reverses it, transformed past everything that has happened since. Rolling the document back would erase Asha's work.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The two people are not taking turns very quickly. Both copies really are different for a moment. The trick is that they always come back together.",
        dev: "A WebSocket delivers messages in order while it is connected. It does not remember what you missed while it was not. After a reconnect you have to say which number you last saw and ask for the rest.",
        interview: "\"CRDTs are the modern answer\" is too simple. If you already run a server that everything passes through, much of what a CRDT gives you is something you have. They earn their cost when people work offline for long or connect directly to each other.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Show your own typing at once, and correct other people's edits before you apply them.",
        dev: "Send small edits with the version they were made on. One batch in flight, an id on each, and a numbered log to catch up from.",
        interview: "State the goal first: same end state, sensible order, intent kept. Then pick by topology. Central server: transform, or last write per property. No centre or long offline work: CRDT.",
      },
    },
    {
      type: 'deeperDive',
      content: "Drawing tools face the same problem with shapes in place of letters. [Dragging a box on a canvas](/explained/dragging-on-a-canvas) shows why they record \"moved by 40\" and not every pixel. The browser side of the connection is documented on MDN.",
      links: [
        { label: "MDN: The WebSocket API", url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' },
        { label: "MDN: contenteditable", url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/contenteditable' },
      ],
    },
  ],
};

export default editingTogether;

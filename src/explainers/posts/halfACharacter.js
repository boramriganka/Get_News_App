const halfACharacter = {
  slug: 'text-cut-in-half',
  title: "When Data Arrives Cut in Half",
  promise: "A price goes in as ₹20 and comes out with question marks in it. The bytes were fine. Someone read them too early.",
  category: 'node',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'ChunkLab',
  sections: [
    {
      type: 'what',
      content: "Files and network connections deliver data in pieces, and the pieces are cut wherever it suits the machinery. A cut can fall in the middle of a line, a message or a single character. A program that treats each piece as complete works in testing and breaks now and then in real life.",
    },
    {
      type: 'analogy',
      content: {
        simple: "A long letter is sent on several postcards, and the writer simply continues on the next card when one is full. A word can start on one and end on the other. If you read each card separately, you get nonsense at the edges. Lay them side by side first.",
        dev: "A stream is a pipe of bytes, not a queue of messages. The sender's three writes can arrive as one piece, or as seven.",
        interview: "Byte streams keep order, not boundaries. Any boundary you need has to be part of the data, and whoever reads it needs memory that lasts between pieces.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It hits names and prices first: é, ₹, नमस्ते, emoji. Plain English letters are one byte each and cannot be cut in half, so the people who write the tests rarely see it.",
        dev: "It depends on size and timing. Adding a field to a response can move a cut into the middle of a character that was safe yesterday.",
        interview: "One question covers encoding, stream semantics and parser state. Two of the three are usually forgotten.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "The reader keeps any unfinished bit at the end of a piece and puts it in front of the next one. Only complete characters are passed on.",
        dev: "```\nstream.setEncoding(\"utf8\");         // Node holds back unfinished characters\n\nlet rest = \"\";\nfor await (const piece of stream) {\n  const lines = (rest + piece).split(\"\\n\");\n  rest = lines.pop();                // maybe half a line\n  lines.forEach(handle);\n}\nif (rest) handle(rest);\n```\n\nThe first line deals with characters, the loop with lines. You need both. In a browser, `TextDecoder` with `{ stream: true }` does the job of the first.",
        interview: "In UTF-8, the first byte says how long the character is, and every following byte starts with the bits `10`. So a decoder knows when it is in the middle of one, and it can find its place again after damage.\n\nFor messages, choose a separator or put the length in front. A separator must not appear inside the data, or must be escaped. A length must be checked against a limit before you set aside memory for it. In both cases, decide what happens if the connection ends halfway.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "\"Chai ₹20\" has eight characters and ten bytes in the demo, because the rupee sign takes three. Cut after byte five and all is well. After six or seven, you get broken symbols. Try your own name.",
        dev: "The bug to look for in a code review is `body += chunk` where the chunk is a Buffer. It converts each piece to text on its own. Collect the buffers and join them with `Buffer.concat`, or set the encoding.",
        interview: "Replies from language models arrive like this too: a stream of small events split anywhere. Code that calls `JSON.parse` on every piece passes on a fast line and fails on a slow one.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The data was not damaged on the way. All the bytes arrived, in order. The damage was done by reading half of a character as if it were whole.",
        dev: "`string.length` does not count bytes, and it does not always count what you would call characters either. For a size limit or a `Content-Length` header, use `Buffer.byteLength(text)`.",
        interview: "TCP saying that data was delivered means the other machine has it. It does not mean the program there has read it, understood it, or saved it. If you need to know that, the program has to answer.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "A piece of data is not a message. Wait until you have a whole one.",
        dev: "Set an encoding or use a streaming decoder, keep the remainder, and test with cuts at every position.",
        interview: "Order is guaranteed, boundaries are not. Bring your own framing, limit its size, and handle an unfinished end.",
      },
    },
    {
      type: 'deeperDive',
      content: "What to do when the pieces arrive faster than you can handle them is a separate problem. See [when a stream says slow down](/explained/backpressure).",
      links: [
        { label: "Node.js: String decoder", url: 'https://nodejs.org/api/string_decoder.html' },
        { label: "MDN: TextDecoder", url: 'https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/decode' },
      ],
    },
  ],
};

export default halfACharacter;

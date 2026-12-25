const wallOfPictures = {
  slug: 'masonry-layout',
  title: "Fitting Pictures of Different Heights",
  promise: "A wall of photos with no holes in it comes down to one question asked again and again: which column is shortest?",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'WallLab',
  sections: [
    {
      type: 'what',
      content: "Some sites show pictures in columns of equal width where every picture keeps its own height. The layout is called masonry, after walls made of uneven stones. Doing it well means the columns end at about the same height and the pictures still read in the right order.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Think of queues in a supermarket. If a guard sends people to tills one, two, three, one, two, three, somebody with a full trolley will hold up one queue. If everyone picks the shortest queue, they stay about even.",
        dev: "It is load balancing. Round robin ignores the size of each job. Least-loaded looks at it. Here the load is height in pixels.",
        interview: "It is greedy online scheduling. You place each item without knowing what follows and you never move it again. It is not optimal, and it does not need to be.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "Cropping every photo to the same shape cuts off heads. Rows of different heights leave holes. This keeps the pictures whole and the wall full.",
        dev: "The easy version, one CSS column box after another, reads down the first column before it reaches the second. The best pictures end up at the bottom left, and the Tab key wanders off with them.",
        interview: "It is a compact way to talk about layout, reading order, loading and appending, all with one small algorithm at the centre.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Keep a note of how tall each column is so far. Take the next picture, put it in the shortest column, and add its height to the note. Repeat.",
        dev: "```\nfor (const pic of pictures) {\n  const c = tops.indexOf(Math.min(...tops));\n  place(pic, c * columnWidth, tops[c]);\n  tops[c] += pic.height + gap;\n}\n```\n\nKeep `tops`. When the next page arrives you carry on from it, and nothing already on the wall moves. Position with `transform`, inside a container whose height you set to the tallest column.",
        interview: "The server has to send each picture's width and height with the data. Then the box can be placed before the image arrives, and nothing shifts when it does. A main colour sent along makes a decent placeholder.\n\nThe server cannot do the whole layout, though. It does not know how wide the window is, so it cannot tell whether there will be two columns or six. Send the pictures in order and work out positions in the browser.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, let pictures take turns with three columns and note the difference between the longest and the shortest. Then send each to the shortest column. The gap drops from 180 pixels to 120. The rest comes from one tall picture arriving late, and no rule that keeps the order can avoid that entirely.",
        dev: "Images arrive in random order on a slow line, so pictures pop up all over the wall. Download them at the same time but reveal them in order, with a time limit so that one slow picture cannot hold back the rest.",
        interview: "Placing the tallest first would pack more evenly. It would also ignore the order that somebody ranked the pictures in. Here order wins, and a small gap at the bottom is an acceptable price.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The wall is not planned as a whole. Each picture is placed knowing only what came before it, and that is good enough.",
        dev: "CSS is catching up. `display: grid-lanes` does this natively. Safari had it first and other browsers are following, so check the current support, and keep it inside `@supports` with a plain grid for everyone else.",
        interview: "The reading order is only approximate. A later picture never starts higher than an earlier one, but the eye still has to jump between columns to follow it. If the exact order matters, use a list.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Always add to the shortest column, and take the pictures in the order they came.",
        dev: "Get sizes from the server, keep the column heights, append without moving anything, and leave the HTML in reading order.",
        interview: "A greedy algorithm under an ordering constraint. The server owns content and sizes, the browser owns positions.",
      },
    },
    {
      type: 'deeperDive',
      content: "Reserving space before a picture loads is also what keeps the layout shift score low. [What Core Web Vitals measure](/explained/core-web-vitals) explains that number. For very long walls, combine this with [drawing only what shows](/explained/long-lists).",
      links: [
        { label: "MDN: Grid lanes layout", url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Grid_lanes' },
        { label: "MDN: aspect-ratio", url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio' },
      ],
    },
  ],
};

export default wallOfPictures;

const figmaCanvasArchitecture = {
  slug: 'figma-canva-infinite-canvas',
  title: "Why Figma Draws Its Own Pixels",
  promise: "The DOM struggles with tens of thousands of moving shapes. What design tools use in its place.",
  category: 'frontend',
  publishedAt: '2026-06-17',
  featured: true,
  sections: [
    {
      type: 'what',
      content: "Open a big Figma file and you can zoom and drag around thousands of shapes without a stutter. An ordinary web page with that many elements would crawl. Design tools manage it because they hardly use the page at all. They draw every pixel themselves.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Normally you tell the browser what’s on the page, and it paints for you. It’s careful, and it checks a lot of things you don’t need here. Design tools ask for one empty rectangle and do the painting themselves with the graphics chip, like a game does.",
        dev: "Zooming and moving then only change one thing, the camera:\n\n```\nscreenX = (worldX - camera.x) * camera.zoom\n```\n\nThe shapes stay where they are. To find what’s under the mouse, turn the formula around and search a tree that sorts shapes by area, so you don’t have to check all fifty thousand.",
        interview: "Figma’s core is written in C++ and compiled to WebAssembly, with its own renderer on the graphics chip. A second idea is just as useful: keep the document apart from the view. Zoom, selection and a shape in mid-drag aren’t saved or shared. One finished drag becomes one change, and one step to undo.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Double-click on text in such a tool. Typing is one thing the browser is extremely good at, so some tools quietly lay a real text field over the picture while you type, and paint the text again when you’re done.",
        dev: "You can build the basics in a weekend with a normal `<canvas>`: a list of shapes, a camera, one loop that draws. Up to a few thousand shapes it’s fast enough. Our piece on [dragging on a canvas](/explained/dragging-on-a-canvas) shows the first step.",
        interview: "If you’re asked to design one, begin with the numbers: how many shapes, how many on screen, how many people at once. Draw only what’s visible. That’s the largest saving, and it comes before any graphics chip.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "It isn’t 3D, and it isn’t a trick for making pages pretty. It’s about drawing very many simple things quickly.",
        dev: "Don’t do this for a normal page. You’d lose text selection, search, screen readers and links, and you’d have to rebuild each of them.",
        interview: "The page isn’t \"slow\". It does layout, styles and accessibility for every element, and a drawing tool needs none of that for each rectangle.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "For thousands of moving shapes, paint them yourself.",
        dev: "One camera, draw what’s visible, and a tree to find what was clicked.",
        interview: "Separate document from view, and explain what you give up by leaving the page.",
      },
    },
  ],
};

export default figmaCanvasArchitecture;

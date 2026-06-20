const figmaCanvasArchitecture = {
  slug: 'figma-canva-infinite-canvas',
  title: 'Why Figma and Canva Had to Kill the DOM',
  promise:
    'Professional design tools bypass the browser\'s entire rendering system to achieve GPU-accelerated performance. Here is the architecture  -  WebGL, WASM, state separation, and spatial indexing  -  that makes infinite canvas tools possible.',
  category: 'frontend',
  readingTime: 9,
  publishedAt: '2026-06-17',
  featured: true,
  premium: false,
  sections: [
    {
      type: 'what',
      content: {
        simple:
          'Tools like Figma and Canva look like web apps but behave like native desktop software. They handle tens of thousands of objects, smooth 60fps pan and zoom, and real-time collaboration without slowing down. They achieve this by discarding the standard web rendering model (the DOM) and rebuilding the graphics pipeline from scratch using WebGL and WebAssembly.',
        dev:
          'Standard web apps use the DOM  -  a retained-mode rendering system where the browser manages every element\'s layout, paint, and compositing. For complex design tools, the DOM is a bottleneck: every shape adds overhead to the layout tree, interactivity requires expensive reflows, and the browser\'s assumptions about "documents" do not apply to "infinite canvases." Figma and Canva use immediate-mode rendering via WebGL: the application takes full responsibility for every pixel on every frame, bypassing the browser\'s layout and paint systems entirely.',
        interview:
          'The retained-mode vs immediate-mode distinction is the core architectural decision. In retained mode (DOM/SVG), the rendering system maintains a scene graph and decides when and how to repaint. In immediate mode (Canvas 2D/WebGL), the application issues draw calls each frame and has full control over the render pipeline. The trade-off: retained mode is easier to program (the browser handles invalidation, accessibility, text rendering) but offers less control and worse performance at scale. Immediate mode requires the application to reimplement everything the browser provides for free, but enables GPU-accelerated custom renderers, WASM-compiled C++ logic, and precise memory management.',
      },
    },
    {
      type: 'analogy',
      content: {
        simple:
          'Standard web development is like hiring a professional painter who insists on doing things their way: they decide what to paint, when to paint it, and what tools to use. For most jobs, this is fine. Figma\'s approach is like firing the painter and building your own custom painting machine that can redraw the entire canvas 60 times per second, in any order, with any custom effects  -  but you have to program every brush stroke yourself.',
        dev:
          'The DOM\'s "retained mode" means the browser owns the scene graph. The browser decides which nodes are visible, which need repainting, and in what order. For a document, this is exactly right. For a design tool with 50,000 objects at arbitrary zoom levels, it is catastrophically wrong  -  the browser tries to track 50,000 nodes in its layout tree, recalculates styles on every interaction, and cannot efficiently cull invisible objects. WebGL immediate mode inverts this: the application makes all those decisions itself, and the browser just executes the GPU draw calls.',
        interview:
          'The WebAssembly decision addresses a different bottleneck: JavaScript\'s garbage collector. For high-frequency rendering loops (targeting 60fps = 16ms per frame), GC pauses are catastrophic. A 50ms GC pause produces a visible stutter. C++ compiled to WASM via Emscripten provides deterministic memory management (manual allocation/deallocation), predictable performance, and direct control over memory layout for cache efficiency. Figma specifically cites using a C++ codebase compiled with Emscripten for "control over rendering quality, memory layout, and cross-browser consistency."',
      },
    },
    {
      type: 'why',
      content: {
        simple:
          'Frontend engineers who want to build serious creative tools, data visualization platforms, or any application with complex custom rendering need to understand why the DOM fails at scale. Without this understanding, engineers reach for DOM-based solutions that work in demos and break in production. More broadly, understanding where the browser rendering model breaks down (and why) is what separates engineers who can design rendering architectures from those who can only implement within them.',
        dev:
          'The why for each architectural choice is inseparable from the tradeoffs. WebGL is not chosen for performance at small scale; it is chosen because the DOM\'s scaling behavior (O(n) layout recalculation per mutation) is fundamentally incompatible with 50,000 interactive objects. WASM is not chosen for ease of implementation; it is chosen because JavaScript\'s garbage collector introduces unpredictable pauses that break 60fps requirements. Understanding the performance ceiling of each web platform primitive tells you when you have outgrown it.',
        interview:
          'The retained-mode to immediate-mode transition in design tools is an instance of a general architectural pattern: platform escape at performance ceilings. At sufficient scale, every platform abstraction becomes a liability because it was designed for a different use case and encodes assumptions that do not hold at scale. The DOM was designed for documents; when used for interactive canvases, its assumptions (element-level layout, automatic accessibility, text rendering integrated into layout) become constraints rather than features. The architectural lesson: know the assumptions encoded in your platform abstractions before you hit their ceilings.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple:
          'Five architectural pillars: (1) WebGL renderer  -  draws every shape as GPU draw calls, not DOM elements. (2) WASM core  -  business logic in C++ for deterministic performance without GC pauses. (3) Document/Canvas state separation  -  what you save vs what is on screen are different systems. (4) Unidirectional data flow  -  every user action goes through a command layer before mutating state. (5) Spatial indexing  -  a quadtree or R-tree allows the app to find which objects are under your cursor in O(log n) instead of scanning all 50,000 objects.',
        dev:
          'The state separation is operationally critical: Durable Document State (element IDs, parent-child hierarchy, geometric transforms, fill/stroke data) is what gets saved to the cloud and broadcast to collaborators. Ephemeral Canvas State (viewport zoom/pan, active tool, selection, draft geometry in motion) exists only in memory and is not committed until an action completes. This enables the "preview phase"  -  you can drag an object and see it move at 60fps without creating 60 undo history entries. Only the final drop creates one entry: "moved object from A to B."',
        interview:
          'The Flux-inspired unidirectional data flow solves the intent normalization problem. A MOVE_SELECTION intent can originate from a mouse drag, arrow key nudge, or property panel numeric input. Instead of having each input source directly mutate state, the system funnels all inputs through a Command layer that normalizes intent into low-level Actions  -  the atomic mutation units. This ensures deterministic state transitions regardless of input source, which is a prerequisite for reliable undo/redo (an undo replays the inverse Action, not the inverse user gesture) and for conflict resolution in real-time collaboration (concurrent Actions can be merged deterministically).',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple:
          'The text editing trick is the clearest example of the hybrid approach. In display mode, text is drawn directly onto the WebGL canvas  -  fast, pixel-perfect, but not editable. The moment you double-click to edit, the app invisibly places a real HTML textarea element over the canvas in exactly the right position. You type into the real browser textarea, getting native spell check, accessibility, and IME support. When you click away, the app reads the textarea value, destroys the DOM element, and redraws the text back onto the canvas. Two rendering systems working together, invisible to the user.',
        dev:
          'Spatial indexing in practice: the canvas maintains an R-tree (or quadtree) that partitions the canvas world-space into regions and maps each region to the objects it contains. When the mouse moves, the app queries: "what objects exist in the world-space region corresponding to this cursor position?" The R-tree returns candidates in O(log n), not O(n). But first, the cursor position must be converted from Screen Space (pixel coordinates on the monitor) to World Space (logical coordinates in the infinite canvas) by applying the inverse of the current viewport transform (accounting for zoom level and pan offset). Failing to do this conversion is the source of "off-by-zoom" hit testing bugs.',
        interview:
          'The Pretext library represents the next step in text rendering: instead of falling back to a DOM textarea for text layout, Pretext implements text measurement and line-breaking calculations in the canvas engine itself, without triggering browser reflow. This gives the canvas engine the same typographic control it has over shapes. The key insight: browser text reflow is expensive because it is coupled to the full layout engine. Decoupling text layout measurement from DOM layout (by implementing it in the application layer) allows the canvas to perform complex text operations  -  rich inline styling, custom line-breaking, variable fonts  -  without the DOM bottleneck.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple:
          'The confusion is thinking WebGL means "fancy CSS" or "3D graphics." WebGL is a low-level GPU API  -  it draws triangles, not shapes. Figma decomposes every design element (rectangles, circles, bezier paths, text) into triangles that the GPU renders. The application is responsible for computing the correct triangulation, texture coordinates, and shader programs that produce the visual output. This is not "extra CSS"  -  it is a complete reimplementation of vector graphics rendering on top of raw GPU draw calls.',
        dev:
          'Another confusion: the separation between Document State and Canvas State is not just a nice architectural pattern  -  it is required for real-time collaboration. In a collaborative scenario, two users are editing the same document simultaneously. If viewport state (zoom, pan, tool selection) were merged into document state, every time User A zoomed in, User B\'s viewport would jump. The separation ensures that personal ephemeral state (your zoom level, your selection) never conflicts with the shared durable state (the actual design content). This is the same principle that makes Git\'s working directory separate from committed history.',
        interview:
          'The O(n) hit testing problem is underappreciated. With 50,000 objects on canvas, a naïve hit test that checks all objects per mouse event fires 50,000 intersection calculations at 60fps  -  3 million calculations per second just for hover detection. The R-tree reduces this to O(log n + k) where k is the number of objects in the query region (typically very small). But the R-tree must be kept in sync with object positions: every move, resize, or layer reorder updates the spatial index. The engineering challenge is making this index maintenance fast enough that it does not become a new bottleneck as object count grows.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple:
          'Figma and Canva are not "better web apps"  -  they are applications that happen to run in the browser. They bypass the DOM, rebuild the render pipeline in WebGL/WASM, separate session state from document state, normalize user actions into atomic commands, and use spatial data structures for efficient hit testing. These are not optimizations; they are architectural prerequisites for professional-grade canvas performance at scale.',
        dev:
          'The patterns generalize: any web application that requires high-frequency, large-scale rendering (game engines, data visualization, CAD tools, video editors) will hit the DOM ceiling. The WASM + WebGL stack is now the standard answer. Key decisions: (1) use WebGL for GPU-accelerated rendering; (2) use WASM/Emscripten for performance-critical business logic; (3) separate ephemeral and durable state at the architecture level; (4) implement spatial indexing for any hit testing over ~1,000 objects; (5) use the DOM as a "pragmatic overlay" only for things the browser genuinely does better (text input, accessibility).',
        interview:
          'The architectural direction suggests a bifurcation of web development: most applications continue to use the DOM (documents, forms, dashboards, content sites  -  the DOM\'s retained-mode model is perfectly appropriate and highly optimized for these cases). But a growing category of "workstation" applications (design tools, IDEs, game editors, scientific visualization) will use the WebGL/WASM stack, treating the browser as an OS rather than a document viewer. WebGPU (the successor to WebGL) and tools like Pretext are expanding the ceiling of what is possible in this model. The DOM will not disappear  -  but for this class of application, it has already been bypassed.',
      },
    },
    {
      type: 'deeperDive',
      content:
        'Figma\'s engineering blog has documented their use of Emscripten and WebGL for the core renderer. The Pretext library documentation describes the canvas-native text layout approach. For spatial indexing, the RBush library (R-tree implementation in JavaScript) is the standard open-source reference. The "retained mode vs immediate mode" distinction is covered in depth in Casey Muratori\'s "Immediate Mode GUI" essay, which applies equally to canvas rendering systems.',
      links: [
        { label: 'Figma Engineering Blog', url: 'https://www.figma.com/blog/figma-is-powered-by-webassembly/' },
        { label: 'RBush  -  Fast R-tree spatial index', url: 'https://github.com/mourner/rbush' },
      ],
    },
  ],
};

export default figmaCanvasArchitecture;

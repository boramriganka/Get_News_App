// Case studies: this site's news reader and its conversion into the blog

const newsAppPosts = [
  {
    slug: 'building-a-news-reader-i-actually-use',
    title: "I Built My Own News Reader",
    excerpt: "It shows which way each source leans. You can try it here, and take the ideas if you build your own.",
    date: '2026-05-14',
    tags: ['Case Study', 'News App', 'React'],
    content: [
      { type: 'p', text: "I wanted to read the headlines without the pop-ups and videos around them, so I built a [news reader](/news). It’s part of this site, and you can use it without signing up. Two things in it may be useful even if you never open it." },
      { type: 'h2', text: "You can see which way you lean" },
      { type: 'p', text: "Each source has a small label, from left to right. They’re rough, and not everybody agrees with them. But if you look at what you’ve read this week and nearly all of it says the same, you know something about your week." },
      { type: 'h2', text: "A list that’s meant to be emptied" },
      { type: 'p', text: "Saving an article feels like reading it, and that’s why saved articles pile up. Here the number of waiting articles is always in the menu, so the pile can’t grow without you noticing." },
      { type: 'h2', text: "If you build one yourself" },
      { type: 'p', text: "News data is messy. Pictures are missing, links are broken, and the same story turns up three times. Decide early what the page shows when something isn’t there." },
      { type: 'p', text: "Keep your access key on the server. Anything you put in a web page can be read by everybody who visits it." },
      { type: 'p', text: "And expect limits. Free news services only allow a certain number of requests, so save the answer and share it between visitors, or your page will be empty by noon." },
    ],
  },
  {
    slug: 'turning-a-news-app-into-a-personal-blog',
    title: "How to Change a Website Without Breaking Old Links",
    excerpt: "This site used to be only a news app. What I’d do again when the address of every page changes.",
    date: '2026-06-10',
    tags: ['Case Study', 'News App', 'Meta'],
    content: [
      { type: 'p', text: "This site started as a news app. Later I wanted it to be a place for my own writing, with the news as one part of it. That meant that nearly every page got a new address." },
      { type: 'h2', text: "Move it, don’t delete it" },
      { type: 'p', text: "The news reader went into its own section, at [/news](/news). Nothing was taken out. If people use something, give it a smaller room, and don’t close it." },
      { type: 'h2', text: "Old links have to work" },
      { type: 'p', text: "Somebody has saved a link, or shared it in a chat. If it leads to an error, they’ll think that the site is gone. So each old address sends you to the new one:" },
      { type: 'code', text: "/article/42   →   /news/article/42\n/search?q=x   →   /news/search?q=x" },
      { type: 'p', text: "Keep whatever comes after the question mark. It’s easy to forget, and then a shared search opens an empty page." },
      { type: 'p', text: "Test it with real old links, from your own messages or from your statistics, and not only with the ones you remember." },
      { type: 'h2', text: "One change at a time" },
      { type: 'p', text: "First move the pages and check the links. Change the look later. If you do both at once and something breaks, you won’t know which one did it." },
    ],
  },
  {
    slug: 'what-award-sites-taught-me-about-a-reading-page',
    title: "What Makes a Page Nice to Read",
    excerpt: "I borrowed from award-winning sites for this one. The best ideas were the quiet ones.",
    date: '2026-06-02',
    tags: ['Case Study', 'Design', 'Typography'],
    content: [
      { type: 'p', text: "Before I redesigned this site, I looked at a lot of websites that had won design awards. I expected to take home effects. What helped most was how they treat text." },
      { type: 'h2', text: "A small label above a large title" },
      { type: 'p', text: "One or two words in small letters, like \"Engineering\", and then a very large headline. The label tells you where you are, so the headline can be about the article." },
      { type: 'h2', text: "Short lines" },
      { type: 'p', text: "Good sites keep a line to about 65 characters, even on a wide screen. The empty space at the sides isn’t wasted. It’s why you can find the next line." },
      { type: 'h2', text: "Different letters for different things" },
      { type: 'p', text: "Dates and reading times are in a small, plain font. The article is in another one. You can see at a glance what’s text and what’s only information about it." },
      { type: 'h2', text: "What I left out" },
      { type: 'ul', items: ["A special cursor. I built one and took it out again. It was fun for a minute, and then it got in the way when I wanted to select text.", "Scrolling that the page takes over. You want to decide for yourself how fast you read.", "Moving backgrounds. They make the page slower, and they pull your eyes away from the text."] },
      { type: 'p', text: "For a page that’s meant to be read, ask of everything on it whether it helps somebody read. Most effects don’t." },
    ],
  },
];

export default newsAppPosts;

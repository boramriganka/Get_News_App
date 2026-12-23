const whatComesFirst = {
  slug: 'feed-ranking',
  title: "Who Decides What You See First",
  promise: "A feed is a list sorted by a formula, and the formula is a choice somebody made. How millions of posts become ten, and why the goal matters more than the model.",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  interactiveId: 'FeedLab',
  sections: [
    {
      type: 'what',
      content: "When you open an app, it has millions of things it could show and a fraction of a second to choose. It does this in stages: a quick, rough pass finds a few hundred candidates, a careful one scores them, and a last one arranges them. The scoring rule decides what kind of feed it is. This is older than language models, and still the pattern most AI products use to choose what to show.",
    },
    {
      type: 'analogy',
      content: {
        simple: "Planning a wedding menu. A scout shortlists a few hundred dishes the family might like. A chef tastes and scores each one. Then someone arranges the order, so there are not five paneer dishes in a row. If you pay the caterer by how many plates are picked up, you will get food that looks good, not food people finish.",
        dev: "It is a query plan. Use a cheap index to cut millions of rows to hundreds, then run the expensive function on what is left. Nobody runs the expensive function on the whole table.",
        interview: "Draw the funnel: retrieval, ranking, re-ranking. Put a latency on each. Then spend your time on the objective, because that is where the product lives.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "It explains why your feed feels the way it does. If it is full of things you regret clicking, it was probably built to get clicks.",
        dev: "The staging is what makes it possible at all. A heavy model on 500 items fits in a couple of hundred milliseconds. On a million it does not fit anywhere.",
        interview: "The system trains on its own output. It shows something, people click because it was shown, and it learns that they like it. Without care, a feed ends up very sure about a small part of the world.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "First, find a few hundred things that are roughly right: like what you watched, from people you follow, popular near you. Second, guess for each one how likely you are to click, stay, like or hide it. Third, combine the guesses into a score, sort, and tidy up the order.",
        dev: "The first stage often uses two networks, one for the person and one for the item, trained so that a good match gives a large dot product. Item vectors are computed in advance, so serving is one network call and a nearest-neighbour lookup.\n\nThe second stage predicts several things at once, and a weighted sum turns them into a score:\n\n```\nscore = w1*click + w2*minutes + w3*like - w4*hide\n```",
        interview: "Position bias is the detail to bring up yourself. Things shown first get clicked more, whatever they are. Log the position, give it to the model in training, and neutralise it when serving. Otherwise you are learning from your own past ordering.\n\nExploration is the other one: hold back a few places for items the model is unsure about, or it never finds out.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo, rank by clicks and the two bait headlines win. Rank only by time and a two-hour lecture on concrete goes to the top. Neither is what anyone wanted. A mix puts the bridge article first and drops the bait to the bottom.",
        dev: "YouTube described this problem in 2016 and trained its ranker on expected watch time instead of clicks. [That paper](/explained/paper-youtube-recommendations) has its own page here.",
        interview: "\"Offline metrics improved and the A/B test was flat. Why?\" Because the offline data was produced by the old ranking. It tells you how well you predict clicks on what the old system chose to show. Have guardrails ready for the live test: hides, reports, and whether people come back next week.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "The algorithm does not know what is good for you. It knows what people like you did next, and only the parts someone decided to measure.",
        dev: "A better model does not fix a bad goal. It pursues it more effectively.",
        interview: "A language model is rarely the ranker. It is too slow and too expensive for hundreds of candidates per request. It is useful around the edges: understanding items, writing the \"why you are seeing this\" line, handling new content with no history.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Every feed answers a question. It is worth asking which one.",
        dev: "Cheap and wide, then slow and careful, then rules. Log positions from the first day, because you cannot add them later.",
        interview: "The weights are the product strategy. Say who sets them, which harm each guardrail watches, and how you would notice you got it wrong.",
      },
    },
    {
      type: 'deeperDive',
      content: "Eugene Yan's article compares how a dozen companies build this and finds nearly the same diagram each time. That is a good sign it is the right one.",
      links: [
        { label: "Eugene Yan: System design for recommendations and search", url: 'https://eugeneyan.com/writing/system-design-for-discovery/' },
        { label: "Recommending What Video to Watch Next (YouTube, 2019)", url: 'https://dl.acm.org/doi/10.1145/3298689.3346997' },
      ],
    },
  ],
};

export default whatComesFirst;

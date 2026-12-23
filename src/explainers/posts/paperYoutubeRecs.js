const paperYoutubeRecs = {
  slug: 'paper-youtube-recommendations',
  kind: 'paper',
  title: "YouTube: Rank by Time Watched, Not Clicks",
  promise: "A 2016 paper whose diagram is still behind most feeds, and a small change of goal that mattered more than the network.",
  source: "Google, 2016",
  category: 'building-with-ai',
  publishedAt: '2026-12-23',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "YouTube had to choose a handful of videos out of millions, for each person, on every visit, with new ones arriving every second. Most of what it knew came from what people did, not what they said they liked. And clicks were misleading, because a good thumbnail gets a click whether or not the video is any good.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "They used two networks. The first quickly picks a few hundred videos you might like. The second looks at each of those closely and puts them in order. The order is based on how long you are expected to watch, not on whether you will click.",
        dev: "The first network is trained as a huge classification problem: given what this person has watched, which video comes next? At serving time that becomes a nearest-neighbour search. The second is a logistic regression with a twist: clicked videos are weighted by how long they were watched, so its output approximates expected watch time.",
        interview: "The weighting is neat. With positives weighted by watch time and negatives by one, the learned odds come out close to expected watch time, since clicks are rare. You get a regression target from a classifier, and serving is a single exponential.",
      },
    },
    {
      type: 'pipeline',
      items: [
        ["Look at the history", "Watched videos and past searches are averaged into one description of the person."],
        ["Pick candidates", "A first network cuts millions of videos to hundreds."],
        ["Score each one", "A second network uses many more details about the person and the video."],
        ["Sort by expected watch time", "The clicks that led to long watching count for more."],
      ],
    },
    {
      type: 'numbers',
      items: [
        ["Millions to hundreds", "in the first stage, so the second can afford to be careful"],
        ["2", "networks, trained separately for different jobs"],
        ["Watch time", "as the goal, because clicks rewarded misleading thumbnails"],
      ],
    },
    {
      type: 'confusion',
      content: {
        simple: "Watch time is better than clicks, but it is still a stand-in. Something can hold your attention and leave you worse off. The paper does not go into that, and it has been argued about ever since.",
        dev: "It is from 2016. The two stages have lasted. The networks inside them have been replaced many times, and YouTube's later work predicts several goals at once, including satisfaction.",
        interview: "A careful reader asks about feedback. The model learns from videos the system chose to show. They reduce this by training on watches from all sources, not only their own recommendations. That is easy to miss and important.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Choose what you count with care. The system will find the shortest way to it.",
        dev: "Split into a fast stage and a careful one. Tell the model how old each training example is, so that it can learn that new things matter.",
        interview: "Two stages, next-item prediction, weighted logistic regression, example age. Then the larger point: the change of objective did more than the architecture.",
      },
    },
    {
      type: 'deeperDive',
      content: "It is only eight pages, and much of it is practical advice about features and data that still holds. [Who decides what you see first](/explained/feed-ranking) lets you change the goal and watch the feed rearrange.",
      links: [
        { label: "Deep Neural Networks for YouTube Recommendations", url: 'https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/' },
      ],
    },
  ],
};

export default paperYoutubeRecs;

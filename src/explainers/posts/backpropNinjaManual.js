const backpropNinjaManual = {
  slug: 'backprop-ninja-manual',
  title: "Doing Backpropagation by Hand",
  promise: "Your framework works out the gradients for you. Doing it once by hand shows you why training breaks.",
  category: 'ai',
  publishedAt: '2026-06-17',
  featured: false,
  sections: [
    {
      type: 'what',
      content: "Training tells every weight in a network which way to move. That message is called a gradient, and libraries work it out for you. Doing it once yourself is like opening the bonnet of a car. You don’t have to, until one day it won’t start.",
    },
    {
      type: 'howItWorks',
      content: {
        simple: "Think of a row of people passing a message backwards. The last one knows how wrong the answer was. Each person works out their own share of the blame and passes the rest on. If somebody in the row stops passing it on, everybody before them learns nothing.",
        dev: "Each operation has a simple rule. For an addition, pass the gradient on to both sides. For a multiplication, pass it on times the other value. For the last step of a classifier it’s surprisingly neat:\n\n```\ndlogits = probs - one_hot(y)\n```\n\nThe right answer gets pushed up, and every other one gets pushed down by as much as the model believed in it.",
        interview: "Be able to derive that line, and to handle shapes: where a value was broadcast in the forward pass, its gradient is summed in the backward pass. Most mistakes in hand-written backpropagation are a missing sum.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "A network stops improving after an hour. The numbers look fine. Inside, one layer has got stuck at its limit and passes nothing on, so everything before it has stopped learning.",
        dev: "A classic mistake is to cap the loss, so that extreme cases don’t upset the training. Where the cap applies, the gradient is zero, and the model learns nothing from the examples it gets most wrong. Cap the gradient instead:\n\n```\nclip_grad_norm_(model.parameters(), 1.0)\n```",
        interview: "You may be asked why deep networks were hard to train for so long. The gradient is a product of many factors. If they’re mostly below one it vanishes, and above one it explodes. Better starting weights, normalisation and skip connections each keep that product near one.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "An error that falls fast at the start may only mean that the model began with silly guesses. The real learning is the slow part after that.",
        dev: "No error message doesn’t mean that the gradients are right. The program runs happily with wrong ones. Compare against the library’s result on a small example.",
        interview: "Backpropagation isn’t the learning itself. It only computes the gradients. What to do with them is the optimiser’s decision.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Learning is blame, passed backwards.",
        dev: "Do it by hand once. After that, let the library do it, and know where to look when it fails.",
        interview: "Derive the softmax gradient, explain vanishing gradients, and mind the shapes.",
      },
    },
    {
      type: 'deeperDive',
      content: "The makemore project has an exercise where you do exactly this.",
      links: [
        { label: 'makemore (GitHub)', url: 'https://github.com/karpathy/makemore' },
        { label: 'Kaiming initialization (2015)', url: 'https://arxiv.org/abs/1502.01852' },
        { label: 'Batch Normalization (2015)', url: 'https://arxiv.org/abs/1502.03167' },
      ],
    },
  ],
};

export default backpropNinjaManual;

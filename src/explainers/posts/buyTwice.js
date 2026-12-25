const buyTwice = {
  slug: 'pressing-buy-twice',
  title: "What Happens When You Press Buy Twice",
  promise: "The page froze, so you pressed again. Whether you paid once or twice was decided long before, by one line in the request.",
  category: 'apps',
  publishedAt: '2026-12-24',
  featured: false,
  interactiveId: 'BuyLab',
  sections: [
    {
      type: 'what',
      content: "When a request gets no answer, you cannot tell whether it was never received or whether only the reply went missing. Trying again is sensible in the first case and expensive in the second. Shops solve this by putting a label on the decision to buy, so a repeat can be recognised.",
    },
    {
      type: 'analogy',
      content: {
        simple: "You post a cheque and hear nothing. Do you send another? If both carry the same invoice number, the other side can cash one and bin the second. Without a number, they see two payments.",
        dev: "The label turns \"do this\" into \"make sure this has been done\". The second kind of request can be repeated as often as you like. The word for that is idempotent.",
        interview: "Exactly-once delivery over an unreliable network is not on offer. At-least-once delivery with an effect that happens once is, and it is what people mean when they say it.",
      },
    },
    {
      type: 'why',
      content: {
        simple: "People press again. So do browsers, phones that change from Wi-Fi to mobile, and servers talking to other servers. Everything that can be sent will some day be sent twice.",
        dev: "Disabling the button after a click helps with double clicks. It does nothing about a retry in your HTTP library, a proxy, or someone who reloads the page.",
        interview: "It separates people who have run a system from people who have drawn one. The happy path takes a minute. The reply that never came takes the rest of the interview.",
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: "When you press Buy, the page makes up a random label for this order. If it has to try again, it sends the same label. The shop looks it up, sees the order already exists, and simply repeats its first answer.",
        dev: "```\nconst key = crypto.randomUUID();        // once, when they decide to buy\nawait retry(() => fetch(\"/orders\", {\n  method: \"POST\",\n  headers: { \"Idempotency-Key\": key },  // the same on every try\n  body,\n}));\n```\n\nOn the server, store the key under a unique constraint in the same transaction as the order. If the insert fails because the key exists, return the saved result.",
        interview: "The same transaction matters. Save the key first and crash, and the order is lost, because every retry is told it has been handled. Save the order first and crash, and it can happen twice.\n\nThree more cases to name. The same key with different contents is an error. Two requests with one key at the same moment: one waits or gets a conflict. Keys expire, so say after how long. Stripe, for one, may remove them after 24 hours.",
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: "In the demo the network loses the reply. Press Buy, see the error, press again: two lamps. Now try \"a new key each try\". Still two, because the shop has no way to connect them. One key per order gives you one lamp.",
        dev: "The same care applies to the basket. Show the new quantity at once, send the change, then replace your numbers with the server's. Prices, discounts and tax are worked out on the server. A total calculated in the browser is a guess, and anybody can edit it.",
        interview: "If the money is taken by another company, your transaction does not reach that far. Pass a stable key on to them, record \"pending\" before the call, and have a job that later asks what became of anything still pending.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "\"No answer\" does not mean \"no\". It means nobody knows yet, and a good shop says that: \"We are checking your order\", not \"Payment failed\".",
        dev: "Making the key inside the retry loop is the classic slip. It looks careful, passes review, and protects nothing. A key made from the time or from the basket's contents is no better: someone may want the same lamp twice.",
        interview: "Card numbers should never pass through your own code. The payment company's form takes them and gives you a token. That has nothing to do with retries, but it usually sits in the same function.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Label the decision, not the attempt. Then trying again is always safe.",
        dev: "One key per intent, made on the client, unique on the server, saved together with the order.",
        interview: "Unknown is a third outcome beside success and failure. Design for it: idempotent writes, one atomic boundary, and a way to reconcile.",
      },
    },
    {
      type: 'deeperDive',
      content: "A close relative is two different people buying the last item at the same moment. A key does not help there. [How one thread still loses an update](/explained/lost-updates) covers that one.",
      links: [
        { label: "Stripe: Idempotent requests", url: 'https://docs.stripe.com/api/idempotent_requests' },
        { label: "MDN: Idempotent methods", url: 'https://developer.mozilla.org/en-US/docs/Glossary/Idempotent' },
      ],
    },
  ],
};

export default buyTwice;

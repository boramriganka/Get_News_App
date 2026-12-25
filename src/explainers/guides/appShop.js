/* eslint-disable no-template-curly-in-string */
// Generated from content/guides/34-appShop.txt by scripts/build-guides.mjs. Edit that file.
const guide = {
  "slug": "build-an-online-shop",
  "title": "How to Build an Online Shop",
  "category": "apps",
  "promise": "Found, shown quickly, paid without fear. The front end of a shop, from the search engine to the thank-you page.",
  "chapters": [
    {
      "id": "three-things-that-decide",
      "title": "Three things that decide",
      "ask": {
        "q": "What can the front end of a shop influence most?",
        "options": [
          "The prices",
          "How quickly it appears, how easily it is found, how smoothly one can pay",
          "The delivery"
        ],
        "answer": 1,
        "why": "People have to find it, see it, and get through the checkout. In each of those places, a part of them is lost."
      },
      "body": "A shop is a chain. Somebody searches, opens a product, puts it in the basket, pays. At each step some leave. The front end cannot make the product better, but it can lose fewer people.\n\nFinding: many visitors come from a search engine straight to a product page. If it does not appear there, nothing else matters.\n\nShowing: on a slow phone, every second costs visitors. A study by Google and Deloitte found that even a tenth of a second made a measurable difference in sales.\n\nPaying: every field, every surprise and every error is a reason to stop.\n\nThere are four pages: the list, the product, the basket and the checkout. The first two are public and are visited by people who do not know you. The last two are private and are visited by people who want to buy. You will see that nearly every decision falls differently for these two halves.\n\nAsk at the beginning: which countries and currencies? Can people buy without an account? They should. Which devices? Mostly phones. What must be quick? The first two pages.",
      "trap": "Treating all four pages the same. What is good for a product page is pointless for a checkout, and the other way round.",
      "interview": "Lead with discovery, first view and checkout friction. Then divide the pages into public and private, and derive the rest from it.",
      "play": {
        "type": "sort",
        "prompt": "Which half does it matter for?",
        "buckets": [
          "List and product",
          "Basket and checkout"
        ],
        "items": [
          [
            "Search engines can read it",
            0,
            "Nobody searches for your basket."
          ],
          [
            "It works without an account",
            1,
            "Being made to register is a good reason to leave."
          ],
          [
            "The picture appears quickly",
            0,
            "It is the first impression."
          ],
          [
            "Errors are explained next to the field",
            1,
            "That is where people type."
          ],
          [
            "The total is always right",
            1,
            "Here it is about money."
          ]
        ]
      },
      "cards": [
        [
          "What are the three levers of a shop's front end?",
          "Being found, appearing quickly, and an easy checkout."
        ],
        [
          "Which pages are public?",
          "The list and the product page."
        ]
      ]
    },
    {
      "id": "who-builds-which-page",
      "title": "Who builds which page",
      "ask": {
        "q": "Should the checkout be built on the server for search engines?",
        "options": [
          "Yes, like all pages",
          "No, but the product page should",
          "Neither"
        ],
        "answer": 1,
        "why": "Search engines have no business in a checkout. On the product page, nearly everything depends on them and on the first impression."
      },
      "body": "For the list and the product, build the HTML on the server, or in advance. The visitor sees picture, name and price with the first reply. A search engine sees the same without having to run anything. Then the browser adds what is interactive.\n\nFor products that change little, build the page in advance and refresh it when something changes. It is then as quick as a picture. Price and stock can be more recent than the rest: send what you have, and check at once after loading.\n\nThe basket and the checkout can be built in the browser. They are different for everybody, nobody searches for them, and there is a lot of interaction.\n\nWhether to load whole pages or change them in the browser is a matter of taste. Large shops do both. Amazon and eBay load whole pages, Walmart does it as one application. What they have in common is that the product pages come finished from the server.\n\nOne thing must not go wrong when the browser takes over: what it builds has to match what the server sent. A price in another currency, or a time, and the page flickers. Decide on the server which country it is, from the address or the account, and not in the browser afterwards.",
      "trap": "A product page that shows a spinner first and then fetches the product. It is the slowest way to show the most important thing.",
      "interview": "Render per page type. Public pages from the server or in advance, private ones in the browser. Mention mismatches when the browser takes over, and freshness of price and stock.",
      "play": {
        "type": "lab",
        "lab": "RenderWhereLab"
      },
      "cards": [
        [
          "Which pages come finished from the server?",
          "The list and the product pages."
        ],
        [
          "What can go wrong when the browser takes over a page?",
          "It builds something other than what the server sent, for example another currency, and the page flickers."
        ]
      ]
    },
    {
      "id": "prices-belong-to-the-server",
      "title": "Prices belong to the server",
      "ask": {
        "q": "The basket has 3 shirts at 400. What does the browser show as the total?",
        "options": [
          "3 × 400",
          "The last known total",
          "Whatever the server says"
        ],
        "answer": 2,
        "why": "There may be a discount for three, a voucher, tax, or another price since yesterday. Only the server knows them all."
      },
      "body": "It is tempting to calculate the total in the browser. It is right on the first day, and wrong as soon as somebody invents \"buy three, pay for two\".\n\nSo the browser shows and does not calculate. Every reply to a change in the basket contains the whole basket: items, individual prices, discounts, total, currency. You throw away what you had and show what came.\n\n```\nPUT /cart/items/shirt-m   { quantity: 3 }\n→ { items: [...], discounts: [{ label: \"3 for 2\", amount: -40000 }], total: 80000, currency: \"INR\" }\n```\n\nAmounts are whole numbers in the smallest unit, paise and cents. `0.1 + 0.2` is not `0.3` in JavaScript, and nobody wants that on an invoice. Always send the currency along. Some have no cents at all, such as the yen.\n\nWhat the browser sends is a wish. \"Three shirts\" is a wish. \"At a price of 1\" is an attack. Accept quantities and product numbers, and look up prices yourself.\n\nThe basket belongs to no particular page. The number at the top needs it, the small window at the side needs it, the product page wants to know whether it is in there already. So it is kept in one place for the whole application.\n\nWhen the order is placed, copy names and prices into it. Next year the shirt may cost more or no longer exist. The invoice must still be right.",
      "trap": "Rounding in the browser and on the server in different ways. One paisa of difference, and people write to you.",
      "interview": "Server-owned totals, integers in minor units with a currency, whole basket in each reply, and prices copied into the order.",
      "play": {
        "type": "sort",
        "prompt": "Who decides it?",
        "buckets": [
          "Browser",
          "Server"
        ],
        "items": [
          [
            "The total",
            1,
            "It knows discounts, taxes and today's prices."
          ],
          [
            "Which picture of the product is in front",
            0,
            "Only a matter of display."
          ],
          [
            "Whether a voucher is valid",
            1,
            "Never trust the browser with this."
          ],
          [
            "How the amount is written, 1,200.00 or 1.200,00",
            0,
            "Intl.NumberFormat knows the customs of each country."
          ]
        ]
      },
      "cards": [
        [
          "How do you store an amount of money?",
          "As a whole number in the smallest unit, with its currency."
        ],
        [
          "Why does an order copy the price?",
          "Because the product's price may change later, and the invoice must not."
        ]
      ]
    },
    {
      "id": "a-basket-that-reacts-at-once",
      "title": "A basket that reacts at once",
      "ask": {
        "q": "You press \"Add\". The server needs 400 ms. What do people see in the meantime?",
        "options": [
          "A spinner over the page",
          "Nothing",
          "The number in the basket goes up at once"
        ],
        "answer": 2,
        "why": "It nearly always works. Show it, and take the server's version when it comes."
      },
      "body": "Put it in the basket on the screen straight away, send the request, and replace your version with the server's. If it fails, take the item out again and say why: \"Only two left\".\n\nThe number of items you can show in advance. The total you had better not guess. Show the old one a little paler until the new one comes.\n\nIf somebody presses plus five times, do not send five requests. Wait a moment and send the final number. And send the number itself, \"quantity: 5\", and not \"one more\". Then a repeat does no harm.\n\nThe basket has to last. Many people look on the phone at lunch and buy on the laptop in the evening. With an account, keep it on the server. Without one, keep it on the server as well, and remember its number in a cookie. When somebody logs in, both have to be put together: add up, but not more than is in stock, and tell them what you have done.\n\nWhat happens if the price changes while something is in the basket? Show it openly when they come back: \"This now costs 450\". Do not leave it until the checkout.\n\nAnd is it still in stock? The basket is not a reservation, unless you say so. Check when somebody goes to the checkout, and again when they pay. How two people can both buy the last one is explained in [how one thread still loses an update](/explained/lost-updates).",
      "trap": "Emptying the basket when somebody logs in, because the account had an empty one. They have just chosen those things.",
      "interview": "Optimistic count, authoritative reply, absolute quantities, guest basket on the server with a cookie, and a merge on login.",
      "play": {
        "type": "order",
        "prompt": "You press \"Add\", and only two are left.",
        "items": [
          "The number at the top goes up",
          "The request is sent",
          "The server finds only two in stock",
          "It replies with a basket of two",
          "The page shows two and says why"
        ]
      },
      "cards": [
        [
          "Why send \"quantity: 5\" and not \"add one\"?",
          "A repeated request then gives the same result."
        ],
        [
          "What happens to a guest's basket on login?",
          "It is merged with the one in the account."
        ]
      ]
    },
    {
      "id": "being-found",
      "title": "Being found",
      "ask": {
        "q": "What gives a product a price and stars in the search results?",
        "options": [
          "A good text",
          "Paying for it",
          "A small block of data in the page that describes it"
        ],
        "answer": 2,
        "why": "Search engines read a standard form of data. What is in it may be shown directly in the results."
      },
      "body": "A search engine wants to know what a page is about, and it reads HTML best. So the product has to be in the first reply.\n\nEvery product page needs a title and a description of its own. If all are called \"Shop\", none will be found. One address for each product, and if it can be reached in several ways, by category or by colour, name one as the main address with `rel=\"canonical\"`. A list of all pages in `sitemap.xml` helps with large shops.\n\nThen the block of data:\n\n```\n<script type=\"application/ld+json\">\n{ \"@context\": \"https://schema.org\", \"@type\": \"Product\", \"name\": \"Clay pot\", \"image\": \"…\",\n  \"offers\": { \"@type\": \"Offer\", \"price\": \"1200\", \"priceCurrency\": \"INR\",\n              \"availability\": \"https://schema.org/InStock\" } }\n</script>\n```\n\nIt has to say the same as the page. If it says \"in stock\" and the page does not, you will be left out sooner or later. So produce both from the same data.\n\nReal headings, real links with `a` and `href`, and descriptions for pictures help machines as well as people.\n\nFilters are a trap. Colour, size, price and sorting can be combined into thousands of addresses that all show nearly the same. Let some useful ones be found, \"red dresses\" for instance, and keep the others out.\n\nIf a product is gone for good, say so with 404 or 410, or lead to its successor. A page that says \"not available\" with status 200 stays in the index for a long time.",
      "trap": "Writing the block of data by hand. On the first change of price, it is wrong.",
      "interview": "Content in the first HTML, one canonical address, structured data in step with the page, and filters under control.",
      "play": {
        "type": "sort",
        "prompt": "Should a search engine have it?",
        "buckets": [
          "Yes",
          "No"
        ],
        "items": [
          [
            "The product page",
            0,
            "It is what people look for."
          ],
          [
            "The basket",
            1,
            "Different for everyone, empty for a search engine."
          ],
          [
            "\"Dresses, red\"",
            0,
            "People really search for that."
          ],
          [
            "\"Dresses, red, size 38, sorted by price, page 4\"",
            1,
            "One of thousands of nearly identical pages."
          ]
        ]
      },
      "cards": [
        [
          "What is JSON-LD on a product page for?",
          "It tells search engines name, price and stock in a standard form."
        ],
        [
          "What does rel=\"canonical\" say?",
          "Which of several addresses is the main one."
        ]
      ]
    },
    {
      "id": "pictures-that-sell",
      "title": "Pictures that sell",
      "ask": {
        "q": "The large product picture is the last thing to appear. What do you do first?",
        "options": [
          "Make it smaller for everybody",
          "Load it lazily",
          "Put it in the HTML and give it priority"
        ],
        "answer": 2,
        "why": "Usually it appears late because the browser hears of it late. Tell it early."
      },
      "body": "On a product page, the picture is what people came for. It is also nearly always the largest thing, and so it decides the LCP.\n\nIt must be in the HTML from the server, as a normal `img` and not as a background in CSS or from a script. Give it `fetchpriority=\"high\"` and never `loading=\"lazy\"`. Offer several sizes, and a modern format such as AVIF or WebP. Give it width and height, so that nothing jumps.\n\nThe other pictures of the product can wait. Load the second when the first is there, since people like to swipe.\n\nThen look ahead. Somebody rests the pointer on a product in the list: fetch its page. Somebody opens the basket: fetch the checkout. The click then seems instant. Do not overdo it. Not on slow or metered connections, and not for forty products at once.\n\nSend little JavaScript. A product page needs a gallery, a choice of size and a button. What you do not need, you do not have to optimize. The reviews, the recommendations and the chat window can come later, when they come into view.\n\nForeign scripts for statistics and advertising are often the heaviest part of the page. Look at them first. Each one had a good reason at some time, and many have been forgotten.",
      "trap": "A carousel at the top of the page. It is heavy, moves things about, and hardly anybody looks at the second picture.",
      "interview": "LCP is the product picture: discoverable in the HTML, high priority, right size. Prefetch by intention, and a budget for third-party scripts.",
      "play": {
        "type": "sort",
        "prompt": "When do you load it?",
        "buckets": [
          "At once",
          "When it is quiet",
          "When it comes into view"
        ],
        "items": [
          [
            "The large product picture",
            0,
            "The reason for the visit."
          ],
          [
            "The second picture in the gallery",
            1,
            "Probably the next thing."
          ],
          [
            "Reviews far below",
            2,
            "Many never get there."
          ],
          [
            "The button \"Add to basket\"",
            0,
            "It has to work as soon as it is visible."
          ],
          [
            "The chat window",
            1,
            "It must not get in anybody's way."
          ]
        ]
      },
      "cards": [
        [
          "Why must the main picture be in the HTML?",
          "So that the browser finds it at once and does not have to wait for a script."
        ],
        [
          "What do you fetch in advance?",
          "The page that somebody is about to open, for example when the pointer rests on it."
        ]
      ]
    },
    {
      "id": "a-form-people-get-through",
      "title": "A form people get through",
      "ask": {
        "q": "A field for the card number. `type=\"number\"` or `inputmode=\"numeric\"`?",
        "options": [
          "inputmode=\"numeric\"",
          "type=\"number\"",
          "It makes no difference"
        ],
        "answer": 0,
        "why": "Both bring up the number keys. But the first is meant for amounts: it has little arrows, may drop a leading zero, and allows an \"e\"."
      },
      "body": "The checkout is where the most is lost, and nearly all of it is forms on phones.\n\nAsk for less. Every field that you leave out cannot be filled in wrongly. One field for the name, because not everybody has a first and a last one. No account before paying. Offer it afterwards, on the thank-you page.\n\nLet the device fill it in. Phones and browsers know name, address and card, if you tell them what each field is:\n\n```\n<input autocomplete=\"shipping name\">\n<input autocomplete=\"shipping postal-code\" inputmode=\"numeric\">\n<input autocomplete=\"cc-number\" inputmode=\"numeric\">\n```\n\nBut `inputmode=\"numeric\"` for a postcode only where it consists of digits. In Britain and Canada it does not.\n\nAddresses are different everywhere. Some countries have no postcodes, Japan has prefectures, and in many places the order is the other way round. Ask for the country first and adapt the form. If you sell to the whole world, use a finished component.\n\nErrors belong next to the field, in words that help: \"The card number is missing a digit\" and not \"Invalid\". Check when somebody leaves a field and not while they are typing. Connect the text with the field by `aria-describedby`, and when they send the form, move the focus to the first error. Never empty what they have filled in.\n\nEvery field has a label that stays visible. Grey text inside the field disappears as soon as somebody types.\n\nAnd be calm. No menu, no advertising. If there is a field for vouchers, make it small. Those who have none leave to look for one.",
      "trap": "Forbidding spaces in the card number. It is printed on the card in groups. Accept them and take them out yourself.",
      "interview": "Fewer fields, autocomplete, inputmode, country first, errors in words next to the field, guest checkout. Each one names a cause of lost orders.",
      "play": {
        "type": "sort",
        "prompt": "Does it help people to finish?",
        "buckets": [
          "Helps",
          "Hinders"
        ],
        "items": [
          [
            "Register before paying",
            1,
            "One of the most common reasons to leave."
          ],
          [
            "autocomplete on every field",
            0,
            "The phone fills it in with one tap."
          ],
          [
            "Checking while somebody is still typing",
            1,
            "It says \"wrong\" before they are finished."
          ],
          [
            "A summary with the full price, always visible",
            0,
            "No surprises at the end."
          ],
          [
            "A large field for a voucher",
            1,
            "It sends people off to look for one."
          ]
        ]
      },
      "cards": [
        [
          "When should a field be checked?",
          "When somebody leaves it, not while they type."
        ],
        [
          "Why inputmode and not type=\"number\"?",
          "You get the number keys without arrows, lost zeros and other surprises."
        ]
      ]
    },
    {
      "id": "paying-without-seeing-the-card",
      "title": "Paying without seeing the card",
      "ask": {
        "q": "Where does the card number go when somebody types it in your shop?",
        "options": [
          "To your server and from there to the bank",
          "Into your database, encrypted",
          "Directly to the payment company"
        ],
        "answer": 2,
        "why": "Whatever never reaches you cannot be stolen from you."
      },
      "body": "Card numbers are like poison: the best way to handle them is not to touch them. If they pass through your systems, strict rules apply to everything they touch, and any mistake in your page or your logs becomes a disaster.\n\nSo the fields for the card do not belong to you, although they look like it. They are in a small frame that comes from the payment company. What you get back is a token, a replacement that is only good for this one purchase. You send that to your server, and your server asks the payment company to charge it. You keep the last four digits, to show which card it was.\n\nEverything goes over HTTPS, of course. And never put anything private into an address. Addresses end up in the browser's history, in logs, and in the statistics of others.\n\nLook at what else is running on that page. Every foreign script can read along. Tools that record sessions must not see these fields. On the checkout, fewer scripts are not only quicker but safer.\n\nThen the moment of paying. It can take some time, the bank may want a confirmation on the phone, and the connection may break. Send a key with the order, so that pressing twice does not pay twice. [What happens when you press Buy twice](/explained/pressing-buy-twice) shows it.\n\nDo not rely on the browser to report success. People close the window. The payment company also tells your server directly, and that message is the one that counts. If you do not know yet how it ended, say exactly that: \"We are checking your payment and will write to you\".",
      "trap": "Taking \"back on the success page\" as proof of payment. Anybody can open that address.",
      "interview": "Tokenize in the provider's frame, server computes and charges, idempotency key, webhook as the source of truth, scripts kept away from the checkout.",
      "play": {
        "type": "walk",
        "prompt": "Somebody pays by card.",
        "lanes": [
          "Customer",
          "Shop page",
          "Payment company",
          "Shop server"
        ],
        "items": [
          [
            0,
            "Types the card number into the field."
          ],
          [
            2,
            "Receives it. The field belongs to them. Gives back a token."
          ],
          [
            1,
            "Sends the token and the order key to the server."
          ],
          [
            3,
            "Works out the total itself and asks for the charge."
          ],
          [
            2,
            "Charges the card, or asks for a confirmation on the phone."
          ],
          [
            3,
            "Hears directly that it was paid. Marks the order as paid."
          ],
          [
            1,
            "Shows the thank-you page."
          ]
        ]
      },
      "cards": [
        [
          "What does your server receive in place of the card number?",
          "A token that is only good for this purchase."
        ],
        [
          "How do you know for certain that it was paid?",
          "The payment company tells your server directly."
        ]
      ]
    },
    {
      "id": "selling-to-everyone",
      "title": "Selling to everyone",
      "ask": {
        "q": "A shop in five languages. What is more than translation?",
        "options": [
          "Nothing",
          "Currency, addresses, sizes, dates, direction of writing, and what people expect",
          "Only the currency"
        ],
        "answer": 1,
        "why": "People want to know what it costs them, whether it fits, and whether it will arrive."
      },
      "body": "Give each language its own address, such as `/de/` or `/hi/`. Then it can be found and shared. Tell search engines how they belong together, with `hreflang`. Set `lang` on the page, so that screen readers pronounce it properly.\n\nDo not decide for people. Somebody in Berlin may want to read English. Suggest something, and remember what they choose. Language and country are two different things.\n\n`Intl` writes numbers, prices and dates in the way that is usual. Prices with or without tax: in Europe they include it, in the United States they do not. If delivery or customs are added, say so early. An unexpected amount at the end is the most common reason for giving up.\n\nFor writing from right to left, use the properties with `start` and `end`. Leave room, because German words are long.\n\nThe shop has to work without a mouse and without seeing. It is a legal requirement in many places by now, but mainly it is about customers who want to give you money. Real buttons and links. Pictures with a description, \"blue shirt, front\" and not \"IMG_2031\". Colours to choose from also need names. A visible focus. Messages such as \"added to basket\" that are spoken as well.\n\nTry it yourself once: buy something in your own shop using only the keyboard. You will find more in ten minutes than in any report.",
      "trap": "Flags for languages. Spanish is not only spoken in Spain, and India does not have only one language. Write the name of the language, in that language.",
      "interview": "One address per language, language and region kept apart, Intl for formats, full price early, and accessibility as part of selling.",
      "play": {
        "type": "sort",
        "prompt": "Same everywhere, or different by country?",
        "buckets": [
          "Same",
          "Different"
        ],
        "items": [
          [
            "The product number",
            0,
            "A number for machines."
          ],
          [
            "Whether tax is included in the price",
            1,
            "Yes in Europe, no in the United States."
          ],
          [
            "The size of a shoe",
            1,
            "42, 8 or 27, depending on where you are."
          ],
          [
            "The picture of the product",
            0,
            "Usually, at least."
          ],
          [
            "The order of an address",
            1,
            "In Japan it begins with the largest part."
          ]
        ]
      },
      "cards": [
        [
          "Why should language and country be separate?",
          "Somebody in Germany may want to read English and still pay in euros."
        ],
        [
          "What is the most common reason to give up at the checkout?",
          "Extra costs that appear at the end."
        ]
      ]
    }
  ]
};

export default guide;

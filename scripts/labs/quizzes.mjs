// Questions for scripts/labs/quiz.mjs. `answer` is the index of the right option.
// `wrong` explains a tempting wrong option, keyed by its index.
export const quizzes = {
  '01': [
    {
      question: 'Alex pays £10 for Pro. Sam works with Alex and signs in with a separate account. With a personal plan, what should happen when Sam opens /export.csv directly?',
      options: ['Sam downloads the CSV, because they work together', 'Sam is refused, but can still read the report', 'Sam is signed out'],
      answer: 1,
      why: 'A personal plan grants the export to the person it is for. Sam keeps the free report. Lesson 12 sells the version where colleagues share it.',
      wrong: { 0: 'That is a team plan: a different offer at a different price. The developer has to choose it.', 2: 'Missing a paid feature is not an authentication failure. Sam is still a valid user.' }
    },
    {
      question: 'Which value should the app send to Salable to identify Alex?',
      options: ['alex@example.test, the email address', 'Alex, the display name', 'user_…, the ID the app created at sign-up'],
      answer: 2,
      why: 'The ID never changes and reveals nothing personal. People change their email and their name.',
      wrong: { 0: 'Emails change and are personal data. The app would also have to repair Salable if Alex changed theirs.', 1: 'Names are not unique. Two people called Alex would share a purchase.' }
    },
    {
      question: 'Where must the app decide whether someone may download the CSV?',
      options: ['In the browser, by hiding the Export link', 'On the server, when /export.csv is requested', 'In Salable’s dashboard'],
      answer: 1,
      why: 'Anyone can type the URL. Hiding the link is a courtesy, not protection.',
      wrong: { 0: 'Sam could still type /export.csv. Hiding a link protects nothing.', 2: 'Salable answers the question, but your server has to ask it on every request and act on the answer.' }
    }
  ],
  '02': [
    {
      question: 'You want to see which plans your product offers and what each one grants. What is the quickest route?',
      options: ['Ask Claude with /salable:catalogue (the plugin, using MCP)', 'Write code with the REST API', 'Wait for a webhook'],
      answer: 0,
      why: 'The plugin’s MCP tools cover most catalogue operations and show you the whole offer.',
      wrong: { 1: 'That works, but it is code you do not need just to read the offer.', 2: 'Webhooks report things that happen to subscriptions. They do not describe the catalogue.' }
    },
    {
      question: 'Your server must decide, on every request, whether the signed-in user may export. What does it call?',
      options: ['An MCP tool through Claude', 'The REST API: GET /api/entitlements/check', 'The dashboard'],
      answer: 1,
      why: 'Your running app talks to Salable over REST with a secret key held on the server. Claude is not part of your production app.',
      wrong: { 0: 'MCP is for you and Claude while you build. Your deployed app does not run Claude.', 2: 'The dashboard is for people, not for code.' }
    },
    {
      question: 'Which of these happen in Salable’s runtime rather than its catalogue?',
      options: ['Products, plans and prices', 'Checkout, subscriptions, usage, credits and webhooks', 'Entitlement names'],
      answer: 1,
      why: 'The catalogue describes what you sell. The runtime is what happens when people buy and use it. In this plugin, MCP covers almost none of the runtime: 4 of 55 operations.',
      wrong: { 0: 'Those describe what you sell: the catalogue.', 2: 'You define entitlements in the catalogue. Checking them happens at run time.' }
    },
    {
      question: 'Where do you create a webhook destination and copy its signing secret in these lessons?',
      options: ['In the Salable dashboard', 'With an MCP tool', 'In the app’s .env file'],
      answer: 0,
      why: 'The dashboard shows the signing secret once and lets you watch deliveries. Lesson 10 does this.',
      wrong: { 1: 'The plugin has no webhook tools. The REST API can create one, but the dashboard is where you see the secret and the delivery history.', 2: 'The secret is stored there afterwards. It is created in Salable.' }
    }
  ],
  '03': [
    {
      question: 'Which query parameter does GET /api/entitlements/check require?',
      options: ['owner', 'granteeId', 'planId'],
      answer: 1,
      why: 'Run sh scripts/api.sh show get /api/entitlements/check and look for required: true. owner is optional and narrows the question.',
      wrong: { 0: 'owner has required: false. It narrows the check to one customer.', 2: 'The check asks what someone can do, not which plan they bought.' }
    },
    {
      question: 'GET /api/usage-records answered 400 when called with only a limit. What does the spec say is missing?',
      options: ['An idempotency key', 'owner, meterSlug and status', 'A newer API version'],
      answer: 1,
      why: 'All three are marked required: true. Reading the spec before guessing saves a round of trial and error.',
      wrong: { 0: 'Idempotency keys protect writes from being repeated. This is a read.', 2: 'The spec has no version parameter. The request was simply incomplete.' }
    },
    {
      question: 'The spec lists 404 among the possible responses of the entitlement check. What does that tell you about when it happens?',
      options: ['Only that it can happen. You learn when by trying it, as lesson 06 does', 'That Salable is down', 'That the plan was deleted'],
      answer: 0,
      why: 'A list of responses tells you what can come back, not why. Here the description is just "Not found".',
      wrong: { 1: 'Outages show up as 5xx responses or timeouts.', 2: 'Nothing in the spec says so. Do not invent meanings: test them.' }
    },
    {
      question: 'You see $ref: \'#/components/schemas/CheckEntitlementsSchema\'. How do you read it?',
      options: ['sh scripts/api.sh schema CheckEntitlementsSchema', 'It is a link to the docs website', 'It is an error in the spec'],
      answer: 0,
      why: '$ref points to a shared definition further down the same file. The schema command prints it.',
      wrong: { 1: 'It points inside the same file, under components.', 2: 'It is how OpenAPI shares definitions between operations.' }
    }
  ],
  '04': [
    {
      question: 'A call returns 401 {"title":"Unauthenticated"}. What is the likeliest cause?',
      options: ['The resource does not exist', 'The key is wrong, revoked or from another mode', 'You have hit the rate limit'],
      answer: 1,
      why: '401 is about who you are. Check that the key is the Test Mode secret key for this workspace.',
      wrong: { 0: 'That would be 404, and only after you were authenticated.', 2: 'The rate limit is 429, and the x-ratelimit-remaining header warns you before you reach it.' }
    },
    {
      question: 'How do you know a list has another page?',
      options: ['The list is exactly as long as the limit', 'hasMore is true, and nextCursor goes in after=', 'The response is 206'],
      answer: 1,
      why: 'Pass nextCursor back as after=… until hasMore is false. Do not guess from the length.',
      wrong: { 0: 'A full page can also be the last page. Trust hasMore.', 2: 'Salable returns 200 for every page.' }
    },
    {
      question: 'The plugin answered with {statusCode, data} and curl with {type, data}. What does that mean?',
      options: ['They read different data', 'The MCP tool wraps the same REST response', 'One of them is out of date'],
      answer: 1,
      why: 'The fields inside data are identical, which is why you can prototype with Claude and then write the same call in code.',
      wrong: { 0: 'Compare the IDs and fields inside data: they match.', 2: 'Both read live. The difference is the wrapping.' }
    }
  ],
  '05': [
    {
      question: 'The sample Pro plan shows unitAmount: 1000 and currency GBP. How much is Pro?',
      options: ['£1,000', '£10.00', '£100.00'],
      answer: 1,
      why: 'Amounts are read in minor units: pence. When you create a price you give 10, and you read back 1000. Lesson 07 relies on this.',
      wrong: { 0: 'Salable stores money in the smallest unit of the currency to avoid rounding.', 2: 'Count the zeros again: 1000 pence.' }
    },
    {
      question: 'What grants csv_export to someone who buys Pro?',
      options: ['The price', 'The line item called CSV export', 'The entitlement attached to the plan'],
      answer: 2,
      why: 'Line items and prices decide what someone pays. Entitlements on the plan decide what they can do. The two are separate on purpose.',
      wrong: { 0: 'A price can change without changing anyone’s rights.', 1: 'Its name and slug match here by coincidence. The grant comes from the plan’s entitlements list.' }
    },
    {
      question: 'Which line item type would charge £8 for each member of a team?',
      options: ['flat_rate', 'per_seat', 'metered'],
      answer: 1,
      why: 'Per seat multiplies the price by the quantity. Lesson 12 shows that a seat can be anything you choose to count.',
      wrong: { 0: 'flat_rate charges the same whatever the quantity.', 2: 'metered charges for what was used, after the period ends.' }
    }
  ],
  '06': [
    {
      question: 'Your app checks a brand new user that Salable has never seen. What comes back?',
      options: ['200 with an empty list', '404 Not found', '500'],
      answer: 1,
      why: 'Salable does not know the grantee yet. Your app should treat 404 as "no access", not as an outage.',
      wrong: { 0: 'That is the answer for someone Salable knows who has no rights, such as a group member with no subscription.', 2: 'Nothing failed. Never turn a 404 here into an error page.' }
    },
    {
      question: 'Alex has Pro. You call the check with granteeId=Alex’s ID and owner=some other company. What comes back?',
      options: ['Alex’s entitlements anyway', '404, because the owner narrows the question and Alex has nothing from that owner', '403'],
      answer: 1,
      why: 'owner limits the check to one customer’s subscriptions. Leave it out to ask about everything Alex has, or pass it to ask about one workspace.',
      wrong: { 0: 'The owner narrows the answer. That is how a person in two companies gets different rights in each.', 2: 'The API does not use 403 for this.' }
    },
    {
      question: 'The check times out. What should /export.csv do?',
      options: ['Allow the download, to be friendly', 'Refuse with "access could not be confirmed" and log it', 'Retry forever'],
      answer: 1,
      why: 'Fail closed, and tell people it is temporary. The app answers 503, not 403, so nobody is told they have not paid.',
      wrong: { 0: 'An outage would then give the paid feature to everyone.', 2: 'Retry once or twice at most. The person is waiting for an answer.' }
    },
    {
      question: 'Who is the owner, and who is the grantee, in a personal Pro plan?',
      options: ['Both are the same user’s ID', 'The owner is Salable and the grantee is the user', 'The owner is the plan'],
      answer: 0,
      why: 'For one person, the payer and the person with access are the same ID. In a team plan, the owner is the team and each member is a grantee.',
      wrong: { 1: 'The owner is your customer, whoever pays. Salable is the platform.', 2: 'Plans are what is bought. Owners are who bought them.' }
    }
  ]
}

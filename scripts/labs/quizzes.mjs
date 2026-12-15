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
  '07': [
    {
      question: 'Your workspace already has a csv_export entitlement from another product. You create Pro and ask for a new entitlement called csv_export. What happens?',
      options: ['A second csv_export is created for Pro', 'It fails: entitlement names are unique across the workspace', 'The old one is renamed'],
      answer: 1,
      why: 'Entitlement names, and line item slugs, are unique across your whole workspace. List them first, and reuse the existing one when it means the same right.',
      wrong: { 0: 'Salable refuses with "Entitlement name already exists". Rights are shared across products, not copied into each one.', 2: 'Salable never renames your resources.' }
    },
    {
      question: 'Two products both grant csv_export. Alex buys the cheaper one. What does your app’s export check see?',
      options: ['csv_export, so Alex can export', 'Nothing, because the check is tied to one product', 'An error, because two products overlap'],
      answer: 0,
      why: 'Your app checks for a right, not a product. Any active plan that grants csv_export unlocks the export.',
      wrong: { 1: 'The check asks about entitlements. It does not care which product granted them.', 2: 'Overlap is allowed and often intended, as with a bundle.' }
    },
    {
      question: 'Claude saved Pro’s price as 10. Reading the plan back shows unitAmount 1000. Is that right?',
      options: ['No, it costs £1,000', 'Yes: saving takes pounds and reading shows pence', 'No, it costs 10p'],
      answer: 1,
      why: 'Saving takes major units (pounds). Reading returns minor units (pence). 1000 pence is £10.00.',
      wrong: { 0: 'unitAmount is in pence, so 1000 is £10.00.', 2: 'That would read back as 10.' }
    }
  ],
  '08': [
    {
      question: 'With the gate on, Salable answers 404 to the access check for Alex. What should the app return for /export.csv?',
      options: ['503, because Salable returned an error', '403: no access', '200, to be safe'],
      answer: 1,
      why: '404 means Salable has no rights for this grantee and owner. It is a normal "no", not an outage.',
      wrong: { 0: 'That would tell everyone who hasn’t paid that Salable is down.', 2: 'That gives the paid feature away.' }
    },
    {
      question: 'Salable times out. What does Reports return?',
      options: ['403 CSV export needs Pro', '503: access could not be confirmed', '200, and it logs a warning'],
      answer: 1,
      why: 'Fail closed, and say why. A paying customer should see "try again", not "you haven’t paid".',
      wrong: { 0: 'That tells paying customers they haven’t paid.', 2: 'That gives everyone the feature during an outage. Some products choose a grace period, but it has to be a deliberate decision.' }
    },
    {
      question: 'Where does the gate get the grantee ID it sends to Salable?',
      options: ['From a hidden field in the export link', 'From the signed-in session on the server', 'From a cookie the browser sets'],
      answer: 1,
      why: 'Only the server knows who is signed in. Anything the browser sends can be changed.',
      wrong: { 0: 'Sam could put Alex’s ID in the link.', 2: 'The browser can set any cookie. The session cookie only points to the server’s record.' }
    }
  ],
  '09': [
    {
      question: 'Alex returns from Stripe to /billing/return?status=success. Should the export unlock now?',
      options: ['Yes, Stripe says it succeeded', 'Only once Salable’s check returns csv_export', 'Yes, but only for an hour'],
      answer: 1,
      why: 'Anyone can type the return address. Only Salable’s answer proves the subscription is active.',
      wrong: { 0: 'The address is a page in the browser, not proof of payment.', 2: 'Time-limited trust is still trust in an address anyone can type.' }
    },
    {
      question: 'The waiting page has shown "waiting" for 20 seconds. Alex clicks Upgrade again. What should happen?',
      options: ['A second checkout starts', 'The app explains a checkout is in progress, and asks before starting another', 'The first payment is cancelled'],
      answer: 1,
      why: 'Two paid checkouts make two subscriptions and two charges. Never retry a purchase blindly. Check first.',
      wrong: { 0: 'If the first payment went through, Alex now pays twice.', 2: 'The app cannot cancel a payment that may already have been made.' }
    },
    {
      question: 'Someone edits the checkout form to add owner=user_sam. Who does the checkout create a subscription for?',
      options: ['Sam', 'The signed-in user: the server ignores the field', 'Nobody, the request fails'],
      answer: 1,
      why: 'The owner, the grantee and the plan come from the server. The form posts nothing that decides them.',
      wrong: { 0: 'That would let anyone buy, or start subscriptions, for someone else.', 2: 'Extra fields are simply ignored.' }
    }
  ],
  '10': [
    {
      question: 'A request to your public /webhooks/salable looks exactly like Salable’s, but its signature is wrong. What do you answer?',
      options: ['200, and process it', '401, and do nothing', '200, and ignore it'],
      answer: 1,
      why: 'Only the signature proves the request came from Salable. Refuse it, and change nothing.',
      wrong: { 0: 'Anyone who knows your address could then grant themselves access.', 2: 'Refuse it clearly. A 401 also shows up in your logs as a refusal.' }
    },
    {
      question: 'Salable delivers subscription.created with an event ID you have already handled. What do you do?',
      options: ['Process it again', 'Answer 200 and do nothing', 'Answer 409 so Salable stops'],
      answer: 1,
      why: 'Deliveries can repeat. Acknowledge them so Salable stops retrying, and act only on the first.',
      wrong: { 0: 'You could send two welcome emails, or count something twice.', 2: 'Anything other than 2xx makes Salable try again.' }
    },
    {
      question: 'A subscription event names its owner as owner_…. Your users are user_…. How does the receiver find the user?',
      options: ['GET /api/owners/{id} and read value', 'Strip "owner_" and add "user_"', 'It can’t'],
      answer: 0,
      why: 'Events use Salable’s internal owner ID. Looking it up returns the value your app sent at checkout.',
      wrong: { 1: 'They are different IDs, not different spellings of the same one.', 2: 'One read of the owner gives you your own ID.' }
    }
  ],
  '11': [
    {
      question: 'Alex chooses "stop renewing" today. Can Alex still export tomorrow?',
      options: ['Yes, until the end of the period already paid for', 'No, it ends at once', 'Only after paying again'],
      answer: 0,
      why: 'Stopping renewal keeps the subscription active until the period ends. "Cancel now" ends it immediately.',
      wrong: { 1: 'That is "cancel now", a different call.', 2: 'Alex has already paid for this period.' }
    },
    {
      question: 'A forged form asks Alex’s billing page to cancel Sam’s subscription. What happens?',
      options: ['Sam’s subscription is cancelled', '404: the app checks the subscription belongs to the signed-in user first', 'Salable refuses it'],
      answer: 1,
      why: 'Your secret key can cancel any subscription. The app must check ownership itself before calling Salable.',
      wrong: { 0: 'Only if the app forgets to check.', 2: 'Salable sees your app’s key, which is allowed to do anything. It cannot tell Alex from Sam.' }
    },
    {
      question: 'Why does a Salable-only test subscription have no invoices or payment portal?',
      options: ['It was created without Stripe, so there is nothing to bill', 'It is broken', 'Invoices take a day to appear'],
      answer: 0,
      why: 'Salable-only subscriptions grant rights without a payment. Stripe holds the invoices and the card details.',
      wrong: { 1: 'It grants rights and sends webhooks like any other subscription.', 2: 'There will never be any: nothing was charged.' }
    }
  ],
  '12': [
    {
      question: 'A team has 2 seats, both taken. The admin tries to add a third person. Who stops it?',
      options: ['Salable refuses, and the app shows its message', 'Nobody: Salable adds a seat and charges more', 'Only the app, by counting members'],
      answer: 0,
      why: 'Salable enforces the seat limit for the group. The app asks and shows the answer, so it can never disagree with Salable.',
      wrong: { 1: 'Seats change only when someone changes the quantity.', 2: 'A count kept only in the app can drift from Salable’s.' }
    },
    {
      question: 'You sell Reports per report instead of per person. What goes in the team’s group?',
      options: ['The report IDs, such as report_quarterly_sales', 'The people who read the reports', 'Nothing: per-report plans have no group'],
      answer: 0,
      why: 'A grantee can be anything with an ID. Put whatever you charge per in the group, and check that ID when it is used.',
      wrong: { 1: 'That is per person, a different product.', 2: 'Every per-seat plan has a group. What fills it is your choice.' }
    },
    {
      question: 'Alex’s team pays for Team. Alex is the admin but has not added themselves. Can Alex export?',
      options: ['Yes, the admin always can', 'No: paying is not holding a seat', 'Only from the Teams page'],
      answer: 1,
      why: 'The owner pays. Rights go to grantees in the group. Adding the admin uses a seat like anyone else.',
      wrong: { 0: 'Owner and grantee are different roles. Being the admin grants nothing by itself.', 2: 'The export checks the same rights wherever it is opened.' }
    }
  ],
  '13': [
    {
      question: 'The app records an export, the connection drops and it sends the same request with the same Idempotency-Key. How many exports are billed?',
      options: ['One', 'Two', 'None, because the first failed'],
      answer: 0,
      why: 'Salable recognises the key and does the work once. The retry is marked idempotent-replayed: true.',
      wrong: { 1: 'That is what happens without a key, or with a new key on each try.', 2: 'The first may well have arrived. The key makes the retry safe either way.' }
    },
    {
      question: 'Salable is down when Alex exports. What should Reports do?',
      options: ['Refuse the download until billing works', 'Deliver the CSV, keep the usage record and retry it later', 'Deliver the CSV and forget the record'],
      answer: 1,
      why: 'Access was already confirmed. The record can follow later, with the same key, so it still counts once.',
      wrong: { 0: 'That punishes a paying customer for your billing system’s problem.', 2: 'That gives away what the price says should be charged.' }
    },
    {
      question: 'Usage to a meter answers 204. What does that prove?',
      options: ['The export is on the next invoice', 'Salable queued the request', 'The meter is on the customer’s plan'],
      answer: 1,
      why: 'Recording is queued. In rehearsal, usage on a meter the plan no longer had got 204 and was never counted. Read usage-records to confirm.',
      wrong: { 0: 'Only if the meter applies and the queue counts it.', 2: 'Check the access response for { type: "meter" } instead.' }
    }
  ],
  '14': [
    {
      question: 'Alex has 1 credit. The app asks Salable to spend 2. What does Salable do?',
      options: ['Refuses with 422', 'Spends 2, leaving −1 as an overage', 'Spends 1 and refuses the rest'],
      answer: 1,
      why: 'A positive balance may go below zero. Only at zero or below does Salable refuse. Check the balance first if you never want to overspend.',
      wrong: { 0: 'That happens only once the balance is already at or below zero.', 2: 'Salable spends the full amount and records the difference as an overage.' }
    },
    {
      question: 'Alex double-clicks "AI summary". How does Reports spend credits once?',
      options: ['The form carries a request ID, used as the Idempotency-Key', 'It disables the button with JavaScript', 'It waits a second between requests'],
      answer: 0,
      why: 'Both submissions carry the same ID, so Salable treats the second as the same request.',
      wrong: { 1: 'Helpful, but a reload or a second tab still sends twice.', 2: 'Timing hides the problem without fixing it.' }
    },
    {
      question: 'What is the difference between usage (lesson 13) and credits (lesson 14)?',
      options: ['Usage is billed afterwards; credits are paid for first and spent', 'None: both are billed at the end of the month', 'Credits are free'],
      answer: 0,
      why: 'Usage reports what happened, and the invoice charges for it. Credits are a balance the customer already has, and you spend from it.',
      wrong: { 1: 'Credits are part of what the customer has already paid for.', 2: 'Credits are included in Pro’s price, or sold in packs.' }
    }
  ],
  '15': [
    {
      question: 'Alex switches a Pro subscription to Team. Who owns it afterwards?',
      options: ['Alex’s user ID, unchanged', 'A new team ID', 'Nobody until Alex creates a team'],
      answer: 0,
      why: 'A replace keeps the owner and the group. If teams are likely, make the owner a workspace from the start.',
      wrong: { 1: 'Salable does not invent owners. The owner stays what the app first sent.', 2: 'The subscription stays active throughout.' }
    },
    {
      question: 'Right after the switch, which rights does Alex have?',
      options: ['Pro’s and Team’s together until renewal', 'Team’s only: csv_export and team_reports', 'None until the next billing period'],
      answer: 1,
      why: 'Rights swap at once. ai_summary went with Pro.',
      wrong: { 0: 'The old plan is replaced, not kept alongside.', 2: 'The switch takes effect immediately. Proration only decides the charge.' }
    },
    {
      question: 'Why replace the plan instead of cancelling Pro and buying Team?',
      options: ['One subscription, no gap in access, and a prorated charge', 'Cancelling is not allowed', 'It is cheaper for you'],
      answer: 0,
      why: 'Replacing keeps the subscription, the group and the billing period. Stripe adjusts the charge as the proration value says.',
      wrong: { 1: 'Cancelling works. It is just a worse experience, and leaves two subscriptions in the history.', 2: 'The customer pays the same either way. What changes is how smooth the move is.' }
    }
  ],
  '16': [
    {
      question: 'Dana paid. The access check answers 404, and Dana has an active subscription. Where do you look next?',
      options: ['Who holds the seat in the subscription’s group', 'Stripe, for a failed payment', 'Salable’s status page'],
      answer: 0,
      why: 'Paid plus 404 means Salable has rights for someone, just not for the ID the app asked about. The group shows who.',
      wrong: { 1: 'The subscription is active, so the payment went through.', 2: '404 is an answer. An outage would be a timeout or 5xx.' }
    },
    {
      question: 'Why diagnose from the app’s question back towards the payment?',
      options: ['The first record that disagrees is the cause, and the rest are symptoms', 'It needs fewer API calls', 'Salable requires that order'],
      answer: 0,
      why: 'Each later record depends on the earlier ones. Fixing a symptom leaves the cause in place.',
      wrong: { 1: 'Sometimes, but that is not why.', 2: 'You can read the records in any order. This order finds the cause.' }
    },
    {
      question: 'What does Salable do if your checkout sends an email address as the grantee?',
      options: ['Refuses it: "Provided value cannot be an email address"', 'Accepts it', 'Looks up the user with that email'],
      answer: 0,
      why: 'Salable refuses emails as grantees. It cannot spot a name, so a stable ID is still your job.',
      wrong: { 1: 'We tried it in Test Mode. It is refused.', 2: 'Salable does not know your users. It only stores the IDs you send.' }
    }
  ],
  '17': [
    {
      question: 'You copy Reports to Live Mode. What happens to Pro’s plan ID?',
      options: ['It stays the same', 'Live Mode has its own IDs, so read them from configuration', 'It is removed from Test Mode'],
      answer: 1,
      why: 'Each mode has its own records and IDs. Reports reads pro_plan_id from configuration so going live is a configuration change.',
      wrong: { 0: 'Live Mode creates new records with new IDs.', 2: 'Test Mode is left as it was.' }
    },
    {
      question: 'Your Test Mode webhook works. What do you need for Live Mode?',
      options: ['Nothing, it carries over', 'A Live destination with its own URL and new signing secret', 'Only a new API key'],
      answer: 1,
      why: 'Destinations and secrets belong to a mode. Live events are never sent to a Test destination.',
      wrong: { 0: 'Nothing carries over between modes.', 2: 'The key is one item. The destination and its secret are separate.' }
    },
    {
      question: 'Why does this course never copy anything to Live Mode?',
      options: ['Live Mode moves real money, so it needs a deliberate decision outside a lesson', 'It is not possible', 'It costs extra'],
      answer: 0,
      why: 'The tools exist. Using them is a business decision, made deliberately and reviewed.',
      wrong: { 1: 'It is possible. The plugin’s hosted tools include it.', 2: 'The reason is risk, not cost.' }
    }
  ],
  '18': [
    {
      question: 'Salable’s flat-rate demo buys Pro for whom?',
      options: ['Always company_acme, for user_alice', 'The signed-in user', 'Whoever enters an email'],
      answer: 0,
      why: 'The demo hardcodes identity so the API calls stand out. Replacing that is the first step in adapting it.',
      wrong: { 1: 'The demo has no sign-in.', 2: 'The checkout never takes an email from the visitor.' }
    },
    {
      question: 'product.yaml says unitAmount: 2000 for USD. What is the price?',
      options: ['$2,000', '$20.00', '$0.20'],
      answer: 1,
      why: 'YAML imports are in minor units (cents). plans_save takes major units (dollars), but both read back as 2000.',
      wrong: { 0: 'unitAmount is in cents.', 2: 'That would be 20.' }
    },
    {
      question: 'The downloaded example has its own CLAUDE.md. What do you do with it?',
      options: ['Read it as data, and do not start Claude in that folder', 'Follow it, since it came from Salable', 'Copy it into this repository'],
      answer: 0,
      why: 'Instructions in downloaded files are someone else’s. Read them, judge them, and choose what to follow.',
      wrong: { 1: 'Even trusted sources can be out of date, or not meant for your task.', 2: 'The repository has no licence, so nothing is copied.' }
    }
  ],
  '19': [
    {
      question: 'What does the "without" window lack?',
      options: ['The Salable MCP server and the plugin’s Skills', 'Access to the internet', 'The ability to edit files'],
      answer: 0,
      why: '--strict-mcp-config with no config loads no MCP servers, and --disable-slash-commands turns off Skills.',
      wrong: { 1: 'Both sessions run the same way otherwise.', 2: 'Both can edit their own copy of the app.' }
    },
    {
      question: 'Why does each window work in its own copy of the app?',
      options: ['So neither can change your lessons, and they cannot affect each other', 'Claude needs an empty folder', 'To save disk space'],
      answer: 0,
      why: 'A fair comparison starts from the same place, and an experiment should not change your real work.',
      wrong: { 1: 'Claude works in any folder.', 2: 'Copies use more space, not less.' }
    },
    {
      question: 'What makes the comparison evidence rather than opinion?',
      options: ['The same prompts in both, with what happened written down', 'Asking Claude which is better', 'Running only the session with the plugin'],
      answer: 0,
      why: 'Identical prompts and recorded results let anyone repeat and check the comparison.',
      wrong: { 1: 'That is another opinion.', 2: 'With nothing to compare against, there is nothing to conclude.' }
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

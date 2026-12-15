// Lessons 12–15: seats, usage, credits and plan change, against the in-memory Salable in helpers.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fakeSalable, startApp } from './helpers.mjs'
import { summarise } from '../../examples/reports-app/metering.mjs'
import { report } from '../../examples/reports-app/app.mjs'

const teamIdOf = async (browser) => (await (await browser.go('/team')).text()).match(/name="team" value="(team_[\w-]+)"/)?.[1]

test('lesson 12: the team pays, the admin fills seats, and Salable enforces the limit', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'seats'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sam = await app.signUp('Sam')
  const casey = await app.signUp('Casey')
  assert.equal((await alex.post('/team/create', { name: 'Finance' })).status, 303)
  const team = await teamIdOf(alex)
  assert.match(team, /^team_/)
  // Buying: the team is the owner, there is no grantee, and seats travel as line item metadata.
  assert.equal((await alex.post('/team/checkout', { team, seats: '2' })).status, 303)
  const sent = salable.calls.find(c => c.path === '/api/checkout').body
  assert.equal(sent.owner, team)
  assert.equal(sent.grantee, undefined)
  assert.deepEqual(sent.metadata, { team_seats: { quantity: 2 } })
  assert.equal((await sam.post('/team/checkout', { team, seats: '9' })).status, 404, 'only the admin can buy for a team')
  const sub = salable.subscribe(team, { plans: [{ planId: 'plan_team', seats: 2 }] })
  // Filling seats.
  assert.match(await (await alex.go('/team')).text(), /0 of 2 seats used/)
  assert.match(await (await alex.post('/team/members', { team, action: 'add', email: 'sam@example.test' })).text(), /Done\./)
  assert.equal((await sam.go('/export.csv')).status, 200, 'Sam exports through the team')
  assert.equal((await alex.go('/export.csv')).status, 403, 'the admin pays but holds no seat yet')
  await alex.post('/team/members', { team, action: 'add', email: 'alex@example.test' })
  assert.equal((await alex.go('/export.csv')).status, 200)
  const full = await (await alex.post('/team/members', { team, action: 'add', email: 'casey@example.test' })).text()
  assert.match(full, /maximum number of grantees \(2\)/, 'Salable refuses a third person, and the app shows why')
  assert.equal((await casey.go('/export.csv')).status, 403)
  // Replacing moves the seat: Casey gains the export and Sam loses it.
  await alex.post('/team/members', { team, action: 'replace', email: 'sam@example.test', newEmail: 'casey@example.test' })
  assert.equal((await casey.go('/export.csv')).status, 200)
  assert.equal((await sam.go('/export.csv')).status, 403)
  assert.deepEqual([...salable.group(sub.subscriptionPlans.data[0].groupId).members].length, 2)
  // Seat count: never below the people holding seats.
  assert.match(await (await alex.post('/team/seats', { team, seats: '1' })).text(), /cannot lower the quantity/)
  assert.match(await (await alex.post('/team/seats', { team, seats: '3' })).text(), /now has 3 seats/)
  assert.match(await (await alex.go('/team')).text(), /2 of 3 seats used/)
  // Someone else's team: 404, and Salable is not asked.
  const before = salable.calls.length
  assert.equal((await sam.post('/team/members', { team, action: 'add', email: 'sam@example.test' })).status, 404)
  assert.equal(salable.calls.length, before)
  assert.match(await (await alex.post('/team/members', { team, action: 'add', email: 'nobody@example.test' })).text(), /need to sign up first/)
})

test('lesson 13: each export is counted once on the payer\'s meter, and billing never blocks the download', async t => {
  const salable = fakeSalable()
  let failNext = 0
  const flaky = { ...salable, post: (path, body, options) => (path === '/api/usage/record' && failNext-- > 0 ? Promise.resolve({ status: 500, body: null }) : salable.post(path, body, options)) }
  const app = await startApp({ salable: flaky, features: ['gate', 'checkout', 'usage'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  salable.subscribe(alex.id, { plans: [{ planId: 'plan_pro', grantee: alex.id }] })
  assert.equal((await alex.go('/export.csv')).status, 200)
  assert.equal((await alex.go('/export.csv')).status, 200)
  assert.equal(salable.usageOf(alex.id), 2)
  const records = salable.calls.filter(c => c.path === '/api/usage/record')
  assert.deepEqual(records[0].body, { owner: alex.id, meterSlug: 'exports', increment: 1 })
  assert.match(records[0].idempotencyKey, /^export_/)
  assert.notEqual(records[0].idempotencyKey, records[1].idempotencyKey, 'two exports, two keys')
  // Salable fails: the download still works, and the next export sends the missed record too.
  failNext = 1
  assert.equal((await alex.go('/export.csv')).status, 200)
  assert.equal(salable.usageOf(alex.id), 2)
  assert.equal(app.store.jobsWhere(j => j.status === 'pending').length, 1)
  await alex.go('/export.csv')
  assert.equal(salable.usageOf(alex.id), 4)
  assert.equal(app.store.jobsWhere(j => j.status === 'pending').length, 0)
  assert.match(await (await alex.go('/')).text(), /Exports this period: 4\. The first 100 are included/)
  // Sending a record again with the same key is counted once.
  const again = await salable.post('/api/usage/record', records[0].body, { idempotencyKey: records[0].idempotencyKey })
  assert.equal(again.replayed, true)
  assert.equal(salable.usageOf(alex.id), 4)
  assert.ok(app.logs.some(l => /usage exports \+1 for user_\S+: 204 → recorded/.test(l)))
})

test('a plan without the meter is not billed for usage, and is not retried', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'usage'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  salable.subscribe(alex.id, { plans: [{ planId: 'plan_team', seats: 1, grantee: alex.id }] })
  assert.equal((await alex.go('/export.csv')).status, 200)
  assert.equal(app.store.jobsWhere(j => j.status === 'not metered').length, 1)
  assert.equal(salable.calls.filter(c => c.path === '/api/usage/record').length, 0, 'nothing is sent, because Salable would accept it and drop it')
})

test('lesson 14: a summary spends credits once, and never more than the balance', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'credits'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sam = await app.signUp('Sam')
  salable.subscribe(alex.id, { plans: [{ planId: 'plan_pro', grantee: alex.id }] })
  const home = await (await alex.go('/')).text()
  assert.match(home, /Credits: 50/)
  const request = home.match(/name="request" value="(summary_[\w-]+)"/)[1]
  const first = await alex.post('/summary', { request })
  assert.equal(first.status, 200)
  assert.match(await first.text(), /Orders rose 92% from January \(12\) to March \(23\)/)
  assert.equal(salable.creditsOf(alex.id), 48)
  // The same form submitted again (a double click, a reload) spends nothing.
  assert.match(await (await alex.post('/summary', { request })).text(), /Already paid for/)
  assert.equal(salable.creditsOf(alex.id), 48)
  // Sam cannot spend Alex's credits with Alex's form.
  assert.equal((await sam.post('/summary', { request: (await (await alex.go('/')).text()).match(/value="(summary_[\w-]+)"/)[1] })).status, 403)
  // One credit left: Salable would allow an overage, so Reports checks first and refuses.
  salable.setCredits(alex.id, 1)
  const low = (await (await alex.go('/')).text()).match(/value="(summary_[\w-]+)"/)[1]
  const refused = await alex.post('/summary', { request: low })
  assert.equal(refused.status, 402)
  assert.match(await refused.text(), /costs 2 credits and you have 1/)
  assert.equal(salable.creditsOf(alex.id), 1)
  assert.equal(salable.calls.filter(c => c.path === '/api/tokens/consume').length, 1, 'only the first summary reached Salable: the repeat and the refusal did not')
  assert.equal((await alex.post('/summary', { request: 'summary_forged' })).status, 400)
})

test('lesson 15: switching Pro to Team keeps the owner and the seat, and swaps the rights', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'billing', 'seats', 'credits', 'upgrade'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sub = salable.subscribe(alex.id, { plans: [{ planId: 'plan_pro', grantee: alex.id }] })
  assert.match(await (await alex.go('/billing')).text(), /Pro · active[\s\S]*Switch to Team/)
  assert.match(await (await alex.go('/')).text(), /AI summary/)
  const switched = await alex.post('/billing/upgrade', { id: sub.id, seats: '3' })
  assert.match(await switched.text(), /You are on Team/)
  const call = salable.calls.find(c => c.path.endsWith('/items'))
  assert.deepEqual(call.body, { items: [{ action: 'replace', planId: 'plan_pro', newPlanId: 'plan_team', metadata: { team_seats: { quantity: 3 } } }], proration: 'create_prorations' })
  assert.equal((await alex.go('/export.csv')).status, 200, 'Alex keeps the export: same owner, same group')
  const after = await (await alex.go('/')).text()
  assert.doesNotMatch(after, /AI summary/, 'ai_summary was part of Pro')
  assert.match(after, /Your seat in Alex&#39;s team includes the export/)
  assert.match(await (await alex.go('/team')).text(), /1 of 3 seats used/)
  assert.match(await (await alex.go('/billing')).text(), /Team, 3 seats/)
})

test('a Salable-only subscription changes plan without a proration choice', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'billing', 'upgrade'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sub = salable.subscribe(alex.id, { plans: [{ planId: 'plan_pro', grantee: alex.id }], isSalableOnly: true })
  await alex.post('/billing/upgrade', { id: sub.id, seats: '2' })
  assert.equal(salable.calls.find(c => c.path.endsWith('/items')).body.proration, undefined)
})

test('the summary is computed from the report', () => {
  assert.equal(summarise(report), 'Orders rose 92% from January (12) to March (23). March was the busiest month.')
})

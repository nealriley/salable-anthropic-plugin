import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { createServer } from 'node:http'
import { fakeSalable, startApp } from './helpers.mjs'
import { appStore } from '../../examples/reports-app/store.mjs'
import { eventId, verify, webhookHandler } from '../../examples/reports-app/webhooks.mjs'
import { salableClient } from '../../examples/reports-app/salable.mjs'

test('lesson 08: with the gate on, only a csv_export grant for the signed-in user unlocks the export', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sam = await app.signUp('Sam')
  assert.equal((await alex.go('/export.csv')).status, 403, 'Salable has never seen Alex: 404 means no access')
  salable.know(sam.id)
  assert.equal((await sam.go('/export.csv')).status, 403, 'known, with no rights')
  salable.grant(alex.id, alex.id)
  assert.equal((await alex.go('/export.csv')).status, 200)
  assert.equal((await sam.go('/export.csv')).status, 403, 'Alex paying changes nothing for Sam')
  const check = salable.calls.find(c => c.query.granteeId === alex.id)
  assert.deepEqual(check.query, { granteeId: alex.id, owner: alex.id })
  salable.down = true
  assert.equal((await alex.go('/export.csv')).status, 503, 'fail closed when Salable cannot answer')
  assert.match(app.logs[0], /export user_\S+ → refused \(Salable check, owner self: 404\)/)
  assert.match(app.logs.find(l => l.includes('allowed')), /→ allowed \(Salable check, owner self: 200\)/)
  assert.match(app.logs.at(-1), /→ could not confirm \(owner self: 503\)/)
})

test('without the gate the export stays free, even when billing is configured', async t => {
  const app = await startApp({ salable: fakeSalable(), features: ['webhooks'] })
  t.after(app.close)
  assert.equal((await (await app.signUp('Alex')).go('/export.csv')).status, 200)
})

test('lesson 09: checkout is for the signed-in user, never repeated blindly, and the return page asks Salable', async t => {
  let clock = 1_000_000
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout'], now: () => clock })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  assert.match(await (await alex.go('/')).text(), /Upgrade to Pro · £10 a month/)
  const first = await alex.post('/checkout', { planId: 'plan_forged', owner: 'someone_else' })
  assert.equal(first.status, 303)
  assert.equal(first.headers.get('location'), 'https://checkout.stripe.com/c/pay/cs_test_fake')
  const sent = salable.calls.find(c => c.path === '/api/checkout').body
  assert.deepEqual(sent, {
    planId: 'plan_pro', owner: alex.id, grantee: alex.id, interval: 'month', intervalCount: 1, currency: 'GBP',
    successUrl: app.origin + '/billing/return?status=success', cancelUrl: app.origin + '/billing/return?status=cancelled'
  })
  // A second click within 30 minutes explains instead of starting another purchase.
  const again = await alex.post('/checkout')
  assert.equal(again.status, 200)
  assert.match(await again.text(), /Paying again would create a second subscription/)
  assert.equal(salable.calls.filter(c => c.path === '/api/checkout').length, 1)
  assert.equal((await alex.post('/checkout', { again: 'yes' })).status, 303)
  // Returning from Stripe proves nothing until Salable grants access.
  const waiting = await (await alex.go('/billing/return?status=success')).text()
  assert.match(waiting, /Waiting for Salable to activate Pro/)
  assert.match(waiting, /http-equiv="refresh"/)
  salable.grant(alex.id, alex.id)
  assert.match(await (await alex.go('/billing/return?status=success')).text(), /Pro is active/)
  assert.match(await (await alex.go('/')).text(), /You have Pro/)
  assert.equal(app.store.pending(alex.id), undefined)
  // Someone who already subscribed is not sent to checkout again.
  salable.subscribe(alex.id)
  const twice = await alex.post('/checkout', { again: 'yes' })
  assert.match(await twice.text(), /already have a subscription/)
})

test('checkout refuses a link that is not Stripe, and a cancelled checkout clears the pending note', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  salable.checkoutUrl = 'https://evil.example/pay'
  assert.equal((await alex.post('/checkout')).status, 503)
  salable.checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_ok'
  await alex.post('/checkout', { again: 'yes' })
  assert.match(await (await alex.go('/billing/return?status=cancelled')).text(), /Nothing was charged/)
  assert.equal(app.store.pending(alex.id), undefined)
  assert.equal((await alex.go('/checkout')).status, 404, 'GET does not start a purchase')
})

test('lesson 11: the billing page manages only your own subscriptions', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'billing'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  const sam = await app.signUp('Sam')
  const mine = salable.subscribe(alex.id)
  const theirs = salable.subscribe(sam.id)
  const page = await (await alex.go('/billing')).text()
  assert.match(page, /Renews automatically/)
  assert.match(page, /INV-1 · paid · £10\.00/)
  assert.equal((await alex.post('/billing/renewal', { id: mine.id, to: 'disable' })).status, 303)
  assert.equal(mine.cancelAtPeriodEnd, true)
  assert.match(await (await alex.go('/billing')).text(), /Ends at the end of this period/)
  const portal = await alex.post('/billing/portal', { id: mine.id })
  assert.equal(portal.headers.get('location'), 'https://billing.stripe.com/p/session/test_fake')
  const portalCall = salable.calls.find(c => c.path.endsWith('/portal'))
  assert.equal(portalCall.body.returnUrl, app.origin + '/billing')
  // Sam's subscription ID in Alex's form is refused before Salable is called.
  const before = salable.calls.length
  assert.equal((await alex.post('/billing/cancel', { id: theirs.id, confirm: 'yes' })).status, 404)
  assert.equal(salable.calls.filter(c => c.method !== 'GET').length, salable.calls.slice(0, before).filter(c => c.method !== 'GET').length)
  assert.equal(theirs.status, 'active')
  const confirm = await alex.post('/billing/cancel', { id: mine.id })
  assert.equal(confirm.status, 200)
  assert.match(await confirm.text(), /Cancel Pro now\?/)
  assert.equal(mine.status, 'active', 'nothing happens until confirmed')
  assert.equal((await alex.post('/billing/cancel', { id: mine.id, confirm: 'yes' })).status, 303)
  assert.equal(mine.status, 'canceled')
})

test('a Salable-only subscription explains why it has no invoices or payment details', async t => {
  const salable = fakeSalable()
  const app = await startApp({ salable, features: ['gate', 'checkout', 'billing'] })
  t.after(app.close)
  const alex = await app.signUp('Alex')
  salable.subscribe(alex.id, { isSalableOnly: true })
  assert.match(await (await alex.go('/billing')).text(), /Created without Stripe/)
})

const sign = (secret, timestamp, raw) => createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex')

async function receiver(t, secretValue = 'whsec_test') {
  const store = appStore()
  const lines = []
  const owners = { owner_ALEX: 'user_alex' }
  const server = createServer(webhookHandler({ secret: () => secretValue, store, log: line => lines.push(line), resolveOwner: async id => owners[id] }))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const url = `http://127.0.0.1:${server.address().port}`
  const deliver = (body, { secret = secretValue, at = new Date(), headers = {} } = {}) => {
    const raw = JSON.stringify(body)
    const timestamp = at.toISOString()
    return fetch(url + '/webhooks/salable', { method: 'POST', body: raw, headers: { 'content-type': 'application/json', 'x-salable-timestamp': timestamp, 'x-salable-signature': sign(secret, timestamp, raw), ...headers } })
  }
  return { url, deliver, store, lines }
}

test('lesson 10: the receiver accepts a signed event once and refuses everything else', async t => {
  const r = await receiver(t)
  // The shape Salable really delivers: the owner appears only as Salable's internal ID.
  const event = { id: 'evt_1', type: 'subscription.created', data: { livemode: false, subscription: { id: 'sub_1', status: 'active', ownerId: 'owner_ALEX' } } }
  assert.equal((await r.deliver(event, { headers: { 'x-salable-event-id': 'evt_1' } })).status, 200)
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.deepEqual(r.store.events().map(e => [e.id, e.type, e.ownerId, e.owner]), [['evt_1', 'subscription.created', 'owner_ALEX', 'user_alex']])
  const again = await r.deliver(event, { headers: { 'x-salable-event-id': 'evt_1' } })
  assert.equal(again.status, 200, 'a redelivery is acknowledged, so Salable stops retrying')
  assert.deepEqual(await again.json(), { status: 'duplicate' })
  assert.equal(r.store.events().length, 1)
  assert.equal((await r.deliver(event, { secret: 'whsec_wrong' })).status, 401)
  assert.equal((await r.deliver({ ...event, id: 'evt_2' }, { at: new Date(Date.now() - 6 * 60000) })).status, 401, 'replayed after five minutes')
  assert.equal((await fetch(r.url + '/webhooks/salable', { method: 'POST', body: '{}' })).status, 401, 'unsigned')
  assert.equal((await fetch(r.url + '/anything-else')).status, 404)
  assert.equal((await fetch(r.url + '/healthz')).status, 200)
  assert.equal((await r.deliver({ id: 'big', pad: 'x'.repeat(70000) })).status, 413)
  assert.match(r.lines[0], /200 accepted subscription\.created \(ID from x-salable-event-id header; headers: x-salable-event-id, x-salable-signature, x-salable-timestamp; body fields: id, type, data\)/)
  assert.ok(r.lines.every(line => !line.includes('whsec_')), 'secrets never reach the log')
})

test('the receiver waits for a signing secret instead of accepting unsigned events', async t => {
  const r = await receiver(t, null)
  const response = await r.deliver({ id: 'evt_1', type: 'x' }, { secret: 'anything' })
  assert.equal(response.status, 503)
  assert.match(r.lines[0], /webhook-secret\.sh/)
})

test('event IDs come from the header, then the body, then a hash of the body', () => {
  const raw = Buffer.from('{"a":1}')
  assert.deepEqual(eventId({ 'x-salable-event-id': 'h1' }, { id: 'b1' }, raw), { id: 'h1', from: 'x-salable-event-id header' })
  assert.deepEqual(eventId({}, { id: 'b1' }, raw), { id: 'b1', from: 'body.id' })
  assert.match(eventId({}, { a: 1 }, raw).id, /^sha256:[a-f0-9]{64}$/)
  const now = Date.parse('2026-12-15T10:00:00Z')
  const timestamp = '2026-12-15T10:00:00.000Z'
  assert.equal(verify('s', { 'x-salable-timestamp': timestamp, 'x-salable-signature': sign('s', timestamp, '{}') }, Buffer.from('{}'), now), null)
  assert.equal(verify('s', { 'x-salable-timestamp': timestamp, 'x-salable-signature': 'zz' }, Buffer.from('{}'), now), 'missing signature')
})

test('the Salable client sends the key, idempotency keys and JSON, and never accepts a live key', async () => {
  assert.throws(() => salableClient({ key: 'sk_live_x' }), /Test Mode/)
  const seen = []
  const client = salableClient({ key: 'sk_test_x', send: async (url, init) => { seen.push({ url: String(url), init }); return new Response('{"ok":true}', { status: 201 }) } })
  const result = await client.post('/api/usage/record', { owner: 'o' }, { idempotencyKey: 'job-1' })
  assert.deepEqual(result, { status: 201, body: { ok: true } })
  assert.equal(seen[0].init.headers.Authorization, 'Bearer sk_test_x')
  assert.equal(seen[0].init.headers['Idempotency-Key'], 'job-1')
  assert.equal(seen[0].init.redirect, 'error')
  await client.get('/api/entitlements/check', { granteeId: 'a b', owner: undefined })
  assert.equal(seen[1].url, 'https://salable.app/api/entitlements/check?granteeId=a+b')
  const failing = salableClient({ key: 'sk_test_x', send: async () => { throw Error('ECONNRESET') } })
  await assert.rejects(failing.get('/api/products'), { name: 'Error', message: /did not answer/ })
})

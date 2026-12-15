// Shared test helpers: the Reports app on a random port, a tiny browser, and a stand-in for Salable.
import { createServer } from 'node:http'
import { createApp, report } from '../../examples/reports-app/app.mjs'
import { userStore } from '../../examples/reports-app/auth.mjs'
import { createBilling } from '../../examples/reports-app/billing.mjs'
import { appStore } from '../../examples/reports-app/store.mjs'

export async function startApp(options = {}) {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const origin = options.origin ?? base
  const users = options.users ?? userStore()
  const store = options.store ?? appStore()
  const logs = []
  const billing = options.salable
    ? createBilling({ salable: options.salable, origin, store, users, report, features: new Set(options.features ?? []), config: { proPlanId: 'plan_pro', teamPlanId: 'plan_team', ...options.config }, now: options.now, log: line => logs.push(line) })
    : undefined
  server.on('request', createApp({ origin, users, billing }))
  const browser = () => {
    let cookie = ''
    const go = async (path, init = {}) => {
      const response = await fetch(base + path, { redirect: 'manual', ...init, headers: { ...(cookie && { cookie }), ...init.headers } })
      const set = response.headers.get('set-cookie')
      if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0]
      return response
    }
    const post = (path, fields = {}, headers = { origin }) =>
      go(path, { method: 'POST', body: new URLSearchParams(fields), headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers } })
    return { go, post }
  }
  const signUp = async (name) => {
    const b = browser()
    await b.post('/signup', { name, email: name.toLowerCase() + '@example.test', password: 'a long enough password' })
    b.id = users.byEmail(name.toLowerCase() + '@example.test').id
    return b
  }
  return { server, origin, logs, browser, signUp, users, store, close: () => new Promise(resolve => server.close(resolve)) }
}

// An in-memory Salable with just the endpoints the app uses. calls records every request.
export function fakeSalable() {
  const grants = new Map() // `${grantee}|${owner}` -> entitlement values
  const known = new Set()
  const subscriptions = []
  const calls = []
  // Behaviour copied from live Test Mode probes (docs/audit/feature-matrix.md).
  const planRights = { plan_pro: ['csv_export', 'ai_summary'], plan_team: ['csv_export', 'team_reports'] }
  const planMeters = { plan_pro: 'exports' }
  const usage = new Map() // `${owner}|${meter}` -> count
  const credits = new Map() // owner -> balance
  const keys = new Map() // Idempotency-Key -> request body
  const groups = new Map() // grp id -> { members: Set, plan }
  const livePlans = () => subscriptions.filter(s => s.status === 'active').flatMap(s => s.subscriptionPlans.data.map(p => ({ ...p, owner: s.owner })))
  const derived = (grantee, owner) => livePlans().filter(p => p.owner === owner && groups.get(p.groupId)?.members.has(grantee))
    .flatMap(p => [...(planRights[p.planId] ?? []).map(value => ({ type: 'entitlement', value })), ...(planMeters[p.planId] ? [{ type: 'meter', value: planMeters[p.planId] }] : [])])
  const replay = (key, body) => {
    if (!key) return undefined
    if (!keys.has(key)) { keys.set(key, JSON.stringify(body)); return undefined }
    return keys.get(key) === JSON.stringify(body) ? 'replayed' : 'conflict'
  }
  let checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_fake'
  let down = false
  const respond = (status, body) => ({ status, body })
  const handle = async (method, path, { query = {}, body, idempotencyKey } = {}) => {
    calls.push({ method, path, query, body, idempotencyKey })
    if (down) return respond(503, { title: 'Unavailable' })
    if (method === 'GET' && path === '/api/entitlements/check') {
      if (!known.has(query.granteeId)) return respond(404, { title: 'Not found' })
      const owners = query.owner ? [query.owner] : [...new Set([...grants.keys()].map(k => k.split('|')[1]).concat(subscriptions.map(s => s.owner)))]
      const values = owners.flatMap(o => [...(grants.get(`${query.granteeId}|${o}`) ?? []).map(value => ({ type: 'entitlement', value })), ...derived(query.granteeId, o)])
      const inGroup = o => [...groups.values()].some(g => g.owner === o && g.members.has(query.granteeId))
      if (query.owner && !grants.has(`${query.granteeId}|${query.owner}`) && !inGroup(query.owner)) return respond(404, { title: 'Not found' })
      return respond(200, { type: 'object', data: { entitlements: values.map(v => ({ ...v, expiryDate: '2099-01-01T00:00:00.000Z' })), signature: 'x' } })
    }
    if (method === 'GET' && path === '/api/subscriptions') return respond(200, { type: 'list', data: subscriptions.filter(s => s.owner === query.owner), hasMore: false, nextCursor: null })
    if (method === 'POST' && path === '/api/checkout') return respond(200, { type: 'object', data: { url: checkoutUrl } })
    if (method === 'POST' && path === '/api/usage/record') {
      const r = replay(idempotencyKey, body)
      if (r === 'conflict') return respond(409, { title: 'Requests with an idempotency key can only be used with the same parameters' })
      // Live Salable: 404 for an owner that never had the meter; 204, and nothing counted, after a plan change removed it.
      if (!subscriptions.some(x => x.owner === body.owner)) return respond(404, { title: 'Not found' })
      if (!livePlans().some(p => p.owner === body.owner && planMeters[p.planId] === body.meterSlug)) return respond(204)
      if (!r) usage.set(`${body.owner}|${body.meterSlug}`, (usage.get(`${body.owner}|${body.meterSlug}`) ?? 0) + body.increment)
      return { status: 204, body: null, ...(r && { replayed: true }) }
    }
    if (method === 'GET' && path === '/api/usage-records') {
      if (!query.meterSlug || !query.status) return respond(400, { title: 'Validation error' })
      return respond(200, { type: 'list', data: [{ status: 'current', count: usage.get(`${query.owner}|${query.meterSlug}`) ?? 0 }] })
    }
    if (method === 'GET' && path === '/api/tokens/balance') return respond(200, { type: 'list', data: credits.has(query.owner) ? [{ token: query.token ?? 'ai_credits', balance: credits.get(query.owner) }] : [] })
    if (method === 'POST' && path === '/api/tokens/consume') {
      const r = replay(idempotencyKey, body)
      if (r === 'conflict') return respond(409, { title: 'Conflict' })
      if (r) return { status: 204, body: null, replayed: true }
      const left = credits.get(body.owner) ?? 0
      if (left <= 0) return respond(422, { title: 'Insufficient token balance' })
      credits.set(body.owner, left - body.amount) // a positive balance may go below zero: an overage
      return respond(204)
    }
    const grp = path.match(/^\/api\/groups\/([^/]+)\/grantees$/)?.[1]
    if (grp && method === 'POST') {
      const g = groups.get(decodeURIComponent(grp))
      if (!g) return respond(404, { title: 'Not found' })
      const limit = livePlans().find(p => p.groupId === g.id)?.seats ?? 0
      for (const change of body) {
        if (change.type === 'add' && g.members.size >= limit) return respond(400, { title: 'Some actions failed. Please try again.', errors: [{ message: `This group has reached its maximum number of grantees (${limit}) allowed by its plans.` }] })
        if (change.type === 'add') g.members.add(change.granteeId)
        if (change.type === 'remove') g.members.delete(change.granteeId)
        if (change.type === 'replace') { g.members.delete(change.granteeId); g.members.add(change.newGranteeId) }
        known.add(change.newGranteeId ?? change.granteeId)
      }
      return respond(204)
    }
    const sp = path.match(/^\/api\/subscription-plans\/([^/]+)\/seats$/)?.[1]
    if (sp && method === 'PUT') {
      const plan = subscriptions.flatMap(s => s.subscriptionPlans.data).find(p => p.id === sp)
      if (!plan) return respond(404, { title: 'Not found' })
      if (body.quantity < groups.get(plan.groupId).members.size) return respond(400, { title: "You cannot lower the quantity of a line item to be less than the number of grantees on it's attached group" })
      plan.seats = body.quantity
      return respond(204)
    }
    const sub = path.match(/^\/api\/subscriptions\/([^/]+)/)?.[1]
    const found = subscriptions.find(s => s.id === decodeURIComponent(sub ?? ''))
    if (found && method === 'PUT' && path.endsWith('/items')) {
      for (const item of body.items) {
        const plan = found.subscriptionPlans.data.find(p => p.planId === item.planId)
        if (!plan) return respond(400, { title: 'Plan not on subscription' })
        plan.planId = item.newPlanId
        plan.seats = Object.values(item.metadata ?? {})[0]?.quantity ?? plan.seats
      }
      return respond(204)
    }
    if (found && method === 'PUT' && path.includes('/auto-renew')) { found.cancelAtPeriodEnd = path.endsWith('disable'); return respond(204) }
    if (found && method === 'POST' && path.endsWith('/cancel')) { found.status = 'canceled'; return respond(204) }
    if (found && method === 'POST' && path.endsWith('/portal')) return respond(200, { type: 'object', data: { url: 'https://billing.stripe.com/p/session/test_fake' } })
    if (found && method === 'GET' && path.endsWith('/invoices')) return respond(200, { type: 'list', data: [{ id: 'in_1', number: 'INV-1', status: 'paid', total: 1000, hostedInvoiceUrl: 'https://invoice.stripe.com/i/test' }] })
    return respond(404, { title: 'Not found' })
  }
  return {
    calls,
    get: (path, query) => handle('GET', path, { query }),
    post: (path, body, options) => handle('POST', path, { body, ...options }),
    put: (path, body, options) => handle('PUT', path, { body, ...options }),
    request: (method, path, options) => handle(method, path, options),
    know(grantee) { known.add(grantee) },
    grant(grantee, owner, value = 'csv_export') { known.add(grantee); grants.set(`${grantee}|${owner}`, [value]) },
    revoke(grantee, owner) { grants.set(`${grantee}|${owner}`, []) },
    // plans: [{ planId, seats, grantee }]. Each plan gets a group; a grantee starts as its only member.
    subscribe(owner, { plans = [], ...extra } = {}) {
      const n = subscriptions.length + 1
      const data = plans.map((p, i) => {
        const groupId = `grp_${n}_${i}`
        groups.set(groupId, { id: groupId, owner, members: new Set(p.grantee ? [p.grantee] : []) })
        if (p.grantee) known.add(p.grantee)
        return { id: `sp_${n}_${i}`, planId: p.planId, seats: p.seats ?? 1, groupId, status: 'active' }
      })
      if (plans.some(p => p.planId === 'plan_pro')) credits.set(owner, 50)
      const s = { id: 'sub_' + n, owner, status: 'active', interval: 'month', intervalCount: 1, cancelAtPeriodEnd: false, isSalableOnly: false, subscriptionPlans: { data }, ...extra }
      subscriptions.push(s)
      return s
    },
    group: id => groups.get(id),
    usageOf: (owner, meter = 'exports') => usage.get(`${owner}|${meter}`) ?? 0,
    creditsOf: owner => credits.get(owner),
    setCredits(owner, n) { credits.set(owner, n) },
    set checkoutUrl(url) { checkoutUrl = url },
    set down(value) { down = value }
  }
}

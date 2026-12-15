// Shared test helpers: the Reports app on a random port, a tiny browser, and a stand-in for Salable.
import { createServer } from 'node:http'
import { createApp } from '../../examples/reports-app/app.mjs'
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
    ? createBilling({ salable: options.salable, origin, store, features: new Set(options.features ?? []), config: { proPlanId: 'plan_pro', ...options.config }, now: options.now, log: line => logs.push(line) })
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
  let checkoutUrl = 'https://checkout.stripe.com/c/pay/cs_test_fake'
  let down = false
  const respond = (status, body) => ({ status, body })
  const handle = async (method, path, { query = {}, body, idempotencyKey } = {}) => {
    calls.push({ method, path, query, body, idempotencyKey })
    if (down) return respond(503, { title: 'Unavailable' })
    if (method === 'GET' && path === '/api/entitlements/check') {
      if (!known.has(query.granteeId)) return respond(404, { title: 'Not found' })
      const owners = query.owner ? [query.owner] : [...new Set([...grants.keys()].map(k => k.split('|')[1]))]
      const values = owners.flatMap(o => grants.get(`${query.granteeId}|${o}`) ?? [])
      if (query.owner && !grants.has(`${query.granteeId}|${query.owner}`)) return respond(404, { title: 'Not found' })
      return respond(200, { type: 'object', data: { entitlements: values.map(value => ({ type: 'entitlement', value, expiryDate: '2099-01-01T00:00:00.000Z' })), signature: 'x' } })
    }
    if (method === 'GET' && path === '/api/subscriptions') return respond(200, { type: 'list', data: subscriptions.filter(s => s.owner === query.owner), hasMore: false, nextCursor: null })
    if (method === 'POST' && path === '/api/checkout') return respond(200, { type: 'object', data: { url: checkoutUrl } })
    const sub = path.match(/^\/api\/subscriptions\/([^/]+)/)?.[1]
    const found = subscriptions.find(s => s.id === decodeURIComponent(sub ?? ''))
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
    subscribe(owner, extra = {}) { const s = { id: 'sub_' + (subscriptions.length + 1), owner, status: 'active', interval: 'month', intervalCount: 1, cancelAtPeriodEnd: false, isSalableOnly: false, ...extra }; subscriptions.push(s); return s },
    set checkoutUrl(url) { checkoutUrl = url },
    set down(value) { down = value }
  }
}

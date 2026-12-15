// Lesson 10: receive Salable's webhooks on a separate port (4319), the only port made public.
// It accepts nothing but signed POSTs to /webhooks/salable, and records each event once.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const LIMIT = 64 * 1024
const WINDOW = 5 * 60 * 1000

// Salable signs `${timestamp}.${raw body}` with the destination's secret (HMAC SHA-256, hex).
export function verify(secret, headers, raw, now = Date.now()) {
  const timestamp = headers['x-salable-timestamp']
  const signature = headers['x-salable-signature']
  const sent = Date.parse(timestamp)
  if (!Number.isFinite(sent) || Math.abs(now - sent) > WINDOW) return 'stale or missing timestamp'
  if (!/^[a-f0-9]{64}$/i.test(signature ?? '')) return 'missing signature'
  const expected = createHmac('sha256', secret).update(timestamp + '.').update(raw).digest()
  return timingSafeEqual(Buffer.from(signature, 'hex'), expected) ? null : 'signature does not match'
}

// Which value identifies an event, so a redelivery is recognised. We record which source was used,
// because lesson 10's first real ping shows what Salable actually sends.
export function eventId(headers, body, raw) {
  if (headers['x-salable-event-id']) return { id: headers['x-salable-event-id'], from: 'x-salable-event-id header' }
  for (const name of ['id', 'eventId']) if (typeof body?.[name] === 'string') return { id: body[name], from: `body.${name}` }
  if (typeof body?.data?.eventId === 'string') return { id: body.data.eventId, from: 'body.data.eventId' }
  return { id: 'sha256:' + createHash('sha256').update(raw).digest('hex'), from: 'hash of the body' }
}

// Deliveries name the owner by Salable's internal ID (data.subscription.ownerId: owner_…), not by
// the value your app chose. resolveOwner turns one into the other, after the reply has been sent.
const salableOwnerOf = data => [data?.subscription?.ownerId, data?.ownerId, data?.owner?.id].find(v => typeof v === 'string' && v.startsWith('owner_'))

// secret(): returns the signing secret, or undefined if it has not been set yet.
// resolveOwner(ownerId): optional, returns your app's owner value, such as user_….
export function webhookHandler({ secret, store, resolveOwner, log = console.log, now = Date.now }) {
  return async function handle(req, res) {
    const reply = (status, verdict, extra = '') => {
      log(`${new Date(now()).toISOString()} ${req.method} ${req.url} ${status} ${verdict}${extra}`)
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ status: verdict }))
    }
    if (req.method === 'GET' && req.url === '/healthz') return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}')
    if (req.method !== 'POST' || req.url !== '/webhooks/salable') return reply(404, 'not found')
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > LIMIT) return reply(413, 'too large')
      chunks.push(chunk)
    }
    const raw = Buffer.concat(chunks)
    const key = secret()
    if (!key) return reply(503, 'no signing secret yet', ': run sh scripts/webhook-secret.sh')
    const problem = verify(key, req.headers, raw, now())
    if (problem) return reply(401, 'refused', `: ${problem}`)
    let body
    try { body = JSON.parse(raw.toString('utf8')) } catch { return reply(400, 'not JSON') }
    const type = typeof body?.type === 'string' ? body.type : typeof body?.event === 'string' ? body.event : 'unknown'
    const { id, from } = eventId(req.headers, body, raw)
    const headers = Object.keys(req.headers).filter(h => h.startsWith('x-salable')).sort().join(', ')
    if (store.hasEvent(id)) return reply(200, 'duplicate', ` ${type}: already handled, nothing done`)
    // Record first, answer quickly. Slow work belongs in a background job: Salable waits at most 15 seconds.
    const ownerId = salableOwnerOf(body?.data)
    store.addEvent({ id, type, ownerId, receivedAt: new Date(now()).toISOString() })
    reply(200, 'accepted', ` ${type} (ID from ${from}; headers: ${headers}; body fields: ${Object.keys(body ?? {}).join(', ')})`)
    if (ownerId && resolveOwner) {
      try {
        const owner = await resolveOwner(ownerId)
        if (owner) store.updateEvent(id, { owner })
      } catch (error) { log('Could not look up the owner of ' + type + ': ' + error.message) }
    }
  }
}

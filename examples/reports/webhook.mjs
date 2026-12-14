import { createHmac, timingSafeEqual } from 'node:crypto'

// Pass raw bytes from a size-limited POST body. One destination per receiver.
// storeOnce must durably enqueue or recognise a duplicate before resolving.
export function receiver(secret, storeOnce, now = Date.now) {
  if (!secret || typeof storeOnce !== 'function') throw Error('Configure the destination')
  return async (headers, raw) => {
    const timestamp = headers.get('x-salable-timestamp')
    const signature = headers.get('x-salable-signature')
    const event = headers.get('x-salable-event-id')
    const sent = Date.parse(timestamp)
    if (!event || !Buffer.isBuffer(raw)) return 400
    if (!Number.isFinite(sent) || Math.abs(now() - sent) > 300000 || !/^[a-f0-9]{64}$/i.test(signature)) return 401
    const expected = createHmac('sha256',secret).update(timestamp+'.').update(raw).digest()
    if (!timingSafeEqual(Buffer.from(signature,'hex'),expected)) return 401
    let data
    try { data = JSON.parse(raw.toString('utf8')) } catch { return 400 }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return 400
    try {
      await storeOnce(event,data)
      return 204
    } catch { return 503 }
  }
}

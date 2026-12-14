import { createHmac } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { receiver } from '../examples/reports/webhook.mjs'

test('preserve bytes, check freshness and persist once before acknowledging', async () => {
  const now = Date.parse('2026-12-14T12:00:00Z')
  const raw = Buffer.from('{ "type": "ping" }')
  const inbox = new Map()
  function headers(offset = 0) {
    const at = new Date(now+offset).toISOString()
    return new Headers({
      'x-salable-timestamp':at,
      'x-salable-event-id':'event-a',
      'x-salable-signature':createHmac('sha256','demo').update(at+'.'+raw).digest('hex')
    })
  }
  const receive = receiver('demo',(id,data) => { if (!inbox.has(id)) inbox.set(id,data) },()=>now)
  assert.equal(await receive(headers(),Buffer.from('{"type":"ping"}')),401)
  for (const offset of [-300001,300001]) assert.equal(await receive(headers(offset),raw),401)
  const bad = headers()
  bad.set('x-salable-signature','abc')
  assert.equal(await receive(bad,raw),401)
  assert.equal(inbox.size,0)
  const down = receiver('demo',async()=>{ throw Error('unavailable') },()=>now)
  assert.equal(await down(headers(),raw),503)
  assert.equal(await receive(headers(),raw),204)
  assert.equal(await receive(headers(1000),raw),204)
  assert.equal(inbox.size,1)
})

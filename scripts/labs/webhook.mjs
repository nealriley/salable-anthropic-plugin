// Look after your lesson 10 webhook destination from the practice pane.
//   node scripts/labs/webhook.mjs list             destinations, with the events they receive (never the secret)
//   node scripts/labs/webhook.mjs ping [WEBHOOK]    ask Salable to send a ping
//   node scripts/labs/webhook.mjs resend [EVENT]    deliver an event again (default: the latest)
//   node scripts/labs/webhook.mjs attempts [N]      the latest delivery attempts
// Pings and resends change no subscriptions. Run it where your key is: the practice pane.
import { salableClient } from '../../examples/reports-app/salable.mjs'

const [command = 'list', arg] = process.argv.slice(2)
const salable = salableClient({ key: process.env.SALABLE_API_KEY })
const ok = (result, what) => {
  if (result.status >= 200 && result.status < 300) return result.body
  console.error(`${what} answered ${result.status}${result.status >= 500 ? '. If a delivery of it is still in progress, wait a minute and try again.' : ''}`)
  process.exit(1)
}
const webhooks = async () => ok(await salable.get('/api/webhooks'), 'Listing webhooks').data ?? []
async function only(id) {
  if (id) return id
  const list = await webhooks()
  if (list.length === 1) return list[0].id
  console.error(list.length ? 'You have several webhooks. Name one: node scripts/labs/webhook.mjs list' : 'No webhooks yet. Lesson 10 shows how to add one.')
  process.exit(1)
}

if (command === 'list') {
  const list = await webhooks()
  if (!list.length) console.log('No webhooks yet. Lesson 10 shows how to add one.')
  for (const w of list) console.log(`${w.id}  ${w.name ?? ''}  ${w.url}${w.disabledAt ? '  (disabled)' : ''}`)
} else if (command === 'ping') {
  const id = await only(arg)
  ok(await salable.post(`/api/webhooks/${encodeURIComponent(id)}/ping`), 'Ping')
  console.log('Ping sent. In a few seconds: sh scripts/app.sh logs 5')
} else if (command === 'resend') {
  const event = arg ?? ok(await salable.get('/api/events', { limit: 1 }), 'Listing events').data?.[0]?.id
  if (!event) { console.error('No events yet.'); process.exit(1) }
  const destinations = ok(await salable.get('/api/destinations', { limit: 50 }), 'Listing destinations').data?.filter(d => d.eventId === event) ?? []
  if (!destinations.length) { console.error(`${event} has no destinations: it happened before your webhook existed, or was not one of its events.`); process.exit(1) }
  for (const d of destinations) ok(await salable.post(`/api/destinations/${encodeURIComponent(d.id)}`), 'Resend')
  console.log(`Resent ${event}. Your receiver should answer "duplicate".`)
} else if (command === 'attempts') {
  const attempts = ok(await salable.get('/api/event-attempts', { limit: Number(arg) || 5 }), 'Listing attempts').data ?? []
  if (!attempts.length) console.log('No delivery attempts yet.')
  for (const a of attempts) {
    console.log(`${a.createdAt}  attempt ${a.attempt}  ${a.status}${a.responseCode ? ' ' + a.responseCode : ''}${a.status === 'pending' ? '  next try ' + a.scheduledAt : ''}`)
  }
} else {
  console.error('Use list, ping, resend or attempts.')
  process.exit(2)
}

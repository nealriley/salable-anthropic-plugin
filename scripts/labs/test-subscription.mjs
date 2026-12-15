// Create a Salable-only Test Mode subscription: no Stripe, no card, no invoices.
// Use it when a lesson needs a subscriber and a card checkout is not the point, or Stripe is not connected.
//   node scripts/labs/test-subscription.mjs --plan PLAN_ID --owner OWNER [--grantee GRANTEE] [--quantity SLUG=N] [--yes]
// Leave out --grantee for a per-seat plan: Salable creates an empty group for the owner to fill.
// It shows exactly what it will create and asks first. Salable-only subscriptions are real Test Mode
// records: they grant entitlements and send webhooks like any other subscription.
import { createInterface } from 'node:readline/promises'
import { salableClient } from '../../examples/reports-app/salable.mjs'

const args = process.argv.slice(2)
const flag = name => {
  const i = args.indexOf('--' + name)
  if (i < 0) return undefined
  const value = args[i + 1]
  // An empty shell variable shifts the next flag into this one's place. Refuse instead of guessing.
  if (!value || value.startsWith('--')) { console.error(`--${name} needs a value.`); process.exit(2) }
  return value
}
const plan = flag('plan'), owner = flag('owner'), grantee = flag('grantee')
const quantities = args.flatMap((a, i) => (a === '--quantity' ? [args[i + 1]] : []))
if (!plan?.startsWith('plan_') || !owner) {
  console.error('Usage: node scripts/labs/test-subscription.mjs --plan PLAN_ID --owner OWNER [--grantee GRANTEE] [--quantity SLUG=N] [--yes]')
  process.exit(2)
}
const metadata = {}
for (const q of quantities) {
  const [slug, n] = q.split('=')
  if (!/^[a-z0-9_]+$/.test(slug) || !(Number(n) >= 1)) { console.error('Use --quantity slug=number'); process.exit(2) }
  metadata[slug] = { quantity: Number(n) }
}
const body = { owner, interval: 'month', intervalCount: 1, plans: [{ planId: plan, ...(grantee && { grantee }), ...(quantities.length && { metadata }) }] }
console.log('This creates a Salable-only subscription in your Test Mode workspace:')
console.log(JSON.stringify(body, null, 2))
if (!args.includes('--yes')) {
  if (!process.stdin.isTTY) { console.error('Run it in your practice pane to confirm, or add --yes.'); process.exit(1) }
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question('Create it? Type yes: ')
  rl.close()
  if (answer.trim().toLowerCase() !== 'yes') { console.log('Nothing created.'); process.exit(1) }
}
const salable = salableClient({ key: process.env.SALABLE_API_KEY })
const result = await salable.post('/api/subscriptions', body)
if (result.status !== 201) {
  console.error(`Salable answered ${result.status}: ${JSON.stringify(result.body)}`)
  console.error('Read the subscriptions list before trying again, in case it was created after all.')
  process.exit(1)
}
console.log(`Created ${result.body.data.id}: ${result.body.data.status}, Salable-only.`)

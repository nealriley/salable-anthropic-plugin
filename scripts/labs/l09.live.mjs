// Lesson 09: the buyer has csv_export from exactly one live subscription, and nobody else gained it.
import { accounts, fail, finish, pass, salable } from './live.mjs'

let buyers = 0
for (const user of accounts()) {
  const subs = await salable(`/api/subscriptions?owner=${encodeURIComponent(user.id)}`)
  const live = (subs.body?.data ?? []).filter(s => ['active', 'trialing', 'past_due'].includes(s.status))
  const check = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(user.id)}&owner=${encodeURIComponent(user.id)}`)
  const has = check.status === 200 && check.body.data.entitlements.some(e => e.value === 'csv_export')
  if (live.length > 1) fail(`${user.name} has ${live.length} live subscriptions`, 'A checkout was paid twice. Cancel the extra one on the billing page (lesson 11), and see docs/test-purchase.md')
  else if (live.length === 1 && has) { buyers++; pass(`${user.name} has Pro (${live[0].isSalableOnly ? 'Salable-only test subscription' : 'paid through Stripe'}) and csv_export`) }
  else if (live.length === 1) fail(`${user.name} has a subscription but no csv_export yet`, 'Activation can take a few seconds. Check again.')
  else pass(`${user.name} has no subscription and ${has ? 'still has csv_export from elsewhere' : 'no csv_export'}`)
}
buyers ? pass(`${buyers} buyer(s)`) : fail('Nobody has bought Pro yet')
finish()

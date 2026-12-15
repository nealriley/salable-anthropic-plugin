// Lesson 14: Pro includes AI credits, and nobody's balance has gone below zero.
import { readState } from './state.mjs'
import { accounts, fail, finish, pass, plan, salable } from './live.mjs'

const { pro_plan_id: id, token_slug: slug = 'ai_credits' } = readState()
const pro = id && await plan(id)
if (!pro) { fail('Could not read the Pro plan'); finish() }
const token = pro.items.find(li => li.priceType === 'token')
token ? pass(`Pro includes ${token.tokenQuantity} ${token.token?.slug ?? slug} a period (${token.tokenResetBehaviour})`) : fail('Pro has no token line item', 'Lesson 14 adds one with /salable:catalogue')
pro.rights.includes('ai_summary') ? pass('Pro grants ai_summary') : fail('Pro does not grant ai_summary')
for (const user of accounts()) {
  const r = await salable(`/api/tokens/balance?owner=${encodeURIComponent(user.id)}&token=${encodeURIComponent(slug)}`)
  const b = r.body?.data?.[0]?.balance
  if (b === undefined) continue
  b >= 0 ? pass(`${user.name}: ${b} credits`) : fail(`${user.name}: ${b} credits, an overage`, 'Something spent more than the balance. Check the balance before spending.')
}
finish()

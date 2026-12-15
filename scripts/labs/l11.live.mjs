// Lesson 11: the billing page is on and someone's subscription shows a renewal choice.
import { readState } from './state.mjs'
import { accounts, fail, finish, pass, salable } from './live.mjs'

String(readState().features ?? '').split(',').includes('billing') ? pass('The billing page is switched on') : fail('The billing page is off', 'Run: sh scripts/lesson.sh 11 apply')
let seen = 0
for (const user of accounts()) {
  const subs = (await salable(`/api/subscriptions?owner=${encodeURIComponent(user.id)}`)).body?.data ?? []
  for (const s of subs) {
    seen++
    const state = s.status === 'canceled' ? 'cancelled' : s.cancelAtPeriodEnd ? 'ends at the end of this period' : 'renews automatically'
    pass(`${user.name}: ${s.status}, ${state}${s.isSalableOnly ? ', Salable-only' : ''}`)
    if (!s.isSalableOnly) {
      const invoices = await salable(`/api/subscriptions/${encodeURIComponent(s.id)}/invoices`)
      invoices.status === 200 ? pass(`  ${invoices.body.data?.length ?? 0} invoice(s)`) : fail(`  Invoices answered ${invoices.status}`)
    }
  }
}
seen ? pass(`${seen} subscription(s) found`) : fail('No subscriptions yet', 'Lesson 09 creates one')
finish()

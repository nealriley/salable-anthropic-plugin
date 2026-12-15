// Lesson 16: the planted case is repaired, so the buyer can export, and their name holds no rights.
import { readState } from './state.mjs'
import { accounts, fail, finish, pass, salable } from './live.mjs'

const id = readState().l16_user
const user = accounts().find(u => u.id === id)
if (!user) { fail('No lesson 16 case yet', 'node scripts/labs/l16-scenario.mjs setup EMAIL'); finish() }
const subs = (await salable(`/api/subscriptions?owner=${encodeURIComponent(user.id)}&expand=subscriptionPlans`)).body?.data ?? []
subs.some(s => s.status === 'active') ? pass(`${user.name} has an active subscription`) : fail(`${user.name} has no active subscription`)
const byId = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(user.id)}&owner=${encodeURIComponent(user.id)}`)
byId.status === 200 && byId.body.data.entitlements.some(e => e.value === 'csv_export')
  ? pass(`${user.name}'s user ID has csv_export`)
  : fail(`${user.name}'s user ID has no csv_export (${byId.status})`, 'Diagnose with the steps in the lesson, then: node scripts/labs/l16-scenario.mjs fix')
const byName = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(user.name)}&owner=${encodeURIComponent(user.id)}`)
byName.status === 200 && byName.body.data.entitlements.length ? fail(`The name "${user.name}" still holds rights as a grantee`) : pass(`No rights are held by the name "${user.name}"`)
finish()

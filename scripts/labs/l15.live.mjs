// Lesson 15: someone moved from Pro to Team on the same subscription, and kept their seat.
import { readState } from './state.mjs'
import { accounts, appData, fail, finish, pass, salable } from './live.mjs'

const { team_plan_id: team } = readState()
const teams = appData().teams ?? []
let moved = 0
for (const user of accounts()) {
  const subs = (await salable(`/api/subscriptions?owner=${encodeURIComponent(user.id)}&expand=subscriptionPlans`)).body?.data ?? []
  for (const s of subs.filter(s => s.status === 'active')) {
    const sp = (s.subscriptionPlans?.data ?? []).find(p => p.planId === team)
    if (!sp) continue
    moved++
    pass(`${user.name}: Team with ${sp.seats} seats, still owned by ${user.name}`)
    teams.some(t => t.id === user.id) ? pass('  The app knows this team') : fail('  The app has no team record for it')
    const c = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(user.id)}&owner=${encodeURIComponent(user.id)}`)
    const rights = c.body?.data?.entitlements?.map(e => e.value) ?? []
    rights.includes('csv_export') ? pass(`  ${user.name} keeps the export: ${rights.join(', ')}`) : fail(`  ${user.name} lost the export`)
    rights.includes('ai_summary') && fail('  ai_summary is still granted, but it belongs to Pro')
  }
}
moved || fail('Nobody has switched from Pro to Team yet', 'Use Switch to Team on the billing page')
finish()

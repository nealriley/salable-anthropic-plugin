// Lesson 12: Team is sold by the seat, and every seat holder in the app is a grantee in the team's group.
import { readState } from './state.mjs'
import { appData, fail, finish, pass, plan, salable } from './live.mjs'

const { team_plan_id: id, seat_slug: slug = 'team_seats' } = readState()
if (!id) { fail('No team_plan_id saved', 'node scripts/labs/state.mjs set team_plan_id plan_…'); finish() }
const team = await plan(id)
if (!team) { fail(`Could not read ${id}`); finish() }
const seat = team.items.find(li => li.priceType === 'per_seat')
seat ? pass(`Team has a per-seat line item (${seat.slug}), ${seat.minQuantity}–${seat.maxQuantity} seats`) : fail('Team has no per-seat line item')
seat && seat.slug !== slug && fail(`The seat line item is ${seat.slug}, but seat_slug is ${slug}`, `node scripts/labs/state.mjs set seat_slug ${seat.slug}`)
team.rights.includes('csv_export') ? pass(`Team grants ${team.rights.join(', ')}`) : fail('Team does not grant csv_export')
const teams = appData().teams ?? []
if (!teams.length) fail('No teams in the app yet', 'Open /team and create one')
for (const t of teams) {
  const subs = (await salable(`/api/subscriptions?owner=${encodeURIComponent(t.id)}&expand=subscriptionPlans`)).body?.data ?? []
  const sp = subs.filter(s => s.status === 'active').flatMap(s => s.subscriptionPlans?.data ?? []).find(p => p.planId === id)
  if (!sp) { pass(`${t.name}: no Team subscription yet`); continue }
  t.members.length <= sp.seats ? pass(`${t.name}: ${t.members.length} of ${sp.seats} seats used`) : fail(`${t.name}: ${t.members.length} members but ${sp.seats} seats`)
  for (const m of t.members) {
    const c = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(m)}&owner=${encodeURIComponent(t.id)}`)
    c.status === 200 && c.body.data.entitlements.some(e => e.value === 'csv_export') ? pass(`  seat holder ${m.slice(0, 8)}… has csv_export`) : fail(`  seat holder ${m.slice(0, 8)}… has no csv_export from the team (${c.status})`)
  }
}
finish()

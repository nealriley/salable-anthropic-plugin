// Lesson 16: plant, then repair, a real "I paid but can't export" case in your Test Mode workspace.
//   node scripts/labs/l16-scenario.mjs setup EMAIL   a Salable-only Pro subscription for that app user,
//                                                   with a bug you will diagnose
//   node scripts/labs/l16-scenario.mjs fix           repair it, after you have found the cause
// Each step shows what it will change and asks first.
import { createInterface } from 'node:readline/promises'
import { readState, writeState } from './state.mjs'
import { accounts } from './live.mjs'
import { salableClient } from '../../examples/reports-app/salable.mjs'

const [step, email] = process.argv.slice(2)
const salable = salableClient({ key: process.env.SALABLE_API_KEY })
async function confirm(what) {
  console.log(what)
  if (process.argv.includes('--yes')) return
  if (!process.stdin.isTTY) { console.error('Run it in your practice pane to confirm, or add --yes.'); process.exit(1) }
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question('Go ahead? Type yes: ')
  rl.close()
  if (answer.trim().toLowerCase() !== 'yes') { console.log('Nothing changed.'); process.exit(1) }
}

if (step === 'setup') {
  const user = accounts().find(u => u.email === String(email ?? '').trim().toLowerCase())
  if (!user) { console.error('Sign up in the app with that email first, then run this again.'); process.exit(2) }
  const plan = readState().pro_plan_id
  if (!plan) { console.error('No pro_plan_id saved: see lesson 07.'); process.exit(2) }
  // The planted bug: an integration that sent the display name as the grantee, instead of the user's ID.
  // (Salable refuses an email address as a grantee, so that mistake is caught for you.)
  const body = { owner: user.id, interval: 'month', intervalCount: 1, plans: [{ planId: plan, grantee: user.name }] }
  await confirm(`This creates a Salable-only Pro subscription for ${user.name}, with one deliberate mistake for you to find.`)
  const result = await salable.post('/api/subscriptions', body)
  if (result.status !== 201) { console.error(`Salable answered ${result.status}. Read the subscriptions list before trying again.`); process.exit(1) }
  writeState({ ...readState(), l16_user: user.id })
  console.log(`Done. ${user.name} has paid. Sign in as ${user.name} and try the export.`)
} else if (step === 'fix') {
  const userId = readState().l16_user
  const user = accounts().find(u => u.id === userId)
  if (!user) { console.error('Run setup first.'); process.exit(2) }
  const subs = (await salable.get('/api/subscriptions', { owner: user.id, expand: 'subscriptionPlans' })).body?.data ?? []
  const plan = subs.filter(s => s.status === 'active').flatMap(s => s.subscriptionPlans?.data ?? [])[0]
  if (!plan) { console.error('No active subscription found for that user.'); process.exit(1) }
  const change = [{ type: 'replace', granteeId: user.name, newGranteeId: user.id, name: user.name }]
  await confirm(`This replaces the grantee "${user.name}" with ${user.id} in group ${plan.groupId}:\n${JSON.stringify(change)}`)
  const result = await salable.post(`/api/groups/${encodeURIComponent(plan.groupId)}/grantees`, change)
  if (result.status !== 204) { console.error(`Salable answered ${result.status}: ${JSON.stringify(result.body)}`); process.exit(1) }
  console.log(`Fixed. ${user.name} holds the seat by their user ID now. Try the export again.`)
} else {
  console.error('Use setup EMAIL or fix.')
  process.exit(2)
}

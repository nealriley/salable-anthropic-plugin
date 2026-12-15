// Lesson 07: the Pro plan saved in lesson state is £10 a month, personal, and grants csv_export.
import { readState } from './state.mjs'
import { fail, finish, pass, salable } from './live.mjs'

const { pro_plan_id: id, entitlement = 'csv_export' } = readState()
if (!id) { fail('No pro_plan_id saved yet', 'After Claude creates Pro: node scripts/labs/state.mjs set pro_plan_id plan_…'); finish() }
const result = await salable(`/api/plans/${encodeURIComponent(id)}?expand=entitlements,lineItems`)
if (result.status !== 200) { fail(`Reading ${id} answered ${result.status}`); finish() }
const plan = result.body.data
plan.isActive && !plan.archivedAt ? pass(`${plan.name} is active`) : fail(`${plan.name} is not active`)
const names = plan.entitlements.data.map(e => e.name)
names.includes(entitlement) ? pass(`It grants ${entitlement}`) : fail(`It grants ${names.join(', ') || 'nothing'}, not ${entitlement}`)
plan.trialPeriodDays ? fail(`It has a ${plan.trialPeriodDays}-day trial, which the design did not include`) : pass('No trial')
const items = plan.lineItems.data.filter(li => !li.archivedAt)
const flat = items.filter(li => li.priceType === 'flat_rate')
if (flat.length !== 1) fail(`Expected one flat-rate line item, found ${flat.length}`)
else {
  const li = flat[0]
  li.maxQuantity === 1 ? pass(`One flat-rate line item (${li.slug}), quantity 1: personal`) : fail(`Quantity can reach ${li.maxQuantity}; a personal plan should be 1`)
  const monthly = li.prices.data.filter(p => p.interval === 'month' && p.intervalCount === 1 && !p.archivedAt)
  const gbp = monthly.flatMap(p => p.currencyOptions.data).filter(c => c.currency === 'GBP')
  if (gbp.length === 1 && gbp[0].unitAmount === 1000) pass('£10.00 a month: unitAmount 1000 in pence')
  else if (gbp.length === 1 && gbp[0].unitAmount === 10) fail('unitAmount is 10, which is 10p', 'Saving takes pounds (10), and reading shows pence (1000). Check what was sent.')
  else fail('No single GBP monthly price of 1000 pence')
}
finish()

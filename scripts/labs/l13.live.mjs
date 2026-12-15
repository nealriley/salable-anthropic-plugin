// Lesson 13: Pro meters exports, and the app's export records have all reached Salable.
import { readState } from './state.mjs'
import { accounts, appData, fail, finish, pass, plan, salable } from './live.mjs'

const { pro_plan_id: id, meter_slug: slug = 'exports' } = readState()
const pro = id && await plan(id)
if (!pro) { fail('Could not read the Pro plan'); finish() }
const meter = pro.items.find(li => li.priceType === 'metered')
if (!meter) fail('Pro has no metered line item', 'Lesson 13 adds one with /salable:catalogue')
else {
  pass(`Pro meters ${meter.meter?.slug ?? meter.slug} (${meter.tiersMode ?? meter.billingScheme})`)
  ;(meter.meter?.slug ?? meter.slug) === slug ? pass(`meter_slug is ${slug}`) : fail(`meter_slug is ${slug}, but Pro's meter is ${meter.meter?.slug}`, `node scripts/labs/state.mjs set meter_slug ${meter.meter?.slug}`)
}
const jobs = Object.values(appData().jobs ?? {}).filter(j => j.kind === 'export')
const by = status => jobs.filter(j => j.status === status).length
pass(`${jobs.length} export(s): ${by('recorded')} recorded, ${by('not metered')} on plans without the meter, ${by('pending')} pending`)
by('pending') && fail(`${by('pending')} export record(s) have not reached Salable yet`, 'They are retried on the next export')
for (const user of accounts()) {
  const r = await salable(`/api/usage-records?owner=${encodeURIComponent(user.id)}&meterSlug=${encodeURIComponent(slug)}&status=current`)
  if (r.status === 200 && r.body.data?.length) pass(`${user.name}: ${r.body.data[0].count} export(s) this period`)
}
finish()

import { pathToFileURL } from 'node:url'
import { billing } from './salable.mjs'

function check(condition, label) {
  if (!condition) throw Error('Verify ' + label)
}
function single(page, label) {
  check(page?.hasMore === false && page.data?.length === 1, label)
  return page.data[0]
}

export function verifyOffer(plan, expected) {
  check(plan.id === expected && plan.name === 'Pro' && plan.isActive === true && !plan.archivedAt, 'active plan')
  check(plan.organisation?.startsWith('test_'), 'Test Mode')
  check(plan.productId && plan.product?.id === plan.productId && plan.product.name === 'Reports Lesson 21' && plan.product.archivedAt === null, 'product')
  check(plan.isPerpetual === false && plan.trialPeriodDays === null && plan.tierTagId === null, 'plan settings')
  const grant = single(plan.entitlements,'grant list')
  check(grant.id && grant.name === 'csv_export', 'feature')
  const item = single(plan.lineItems,'line items')
  check(item.slug === 'csv_export' && item.priceType === 'flat_rate' && item.billingScheme === 'per_unit'
    && item.intervalType === 'recurring' && item.isActive && !item.archivedAt && item.minQuantity === 1 && item.maxQuantity === 1 && !item.isUnlimited, 'one fixed charge')
  const price = single(item.prices,'prices')
  check(price.id && !price.archivedAt && price.interval === 'month' && price.intervalCount === 1, 'cadence')
  const option = single(price.currencyOptions,'currency options')
  check(option.currency === 'GBP' && option.isDefault && option.unitAmount === 1000, '£10 in pence')
  check(option.tiers?.hasMore === false && option.tiers.data.length === 0, 'untiered price')
  return price.id
}

export async function verifyJourney(stage, config, send = fetch) {
  check(['before','after'].includes(stage), 'stage before or after')
  const app = billing(config,send)
  const id = config.SALABLE_PLAN_ID
  async function get(path) {
    const response = await send('https://salable.app/api/'+path, {
      headers:{ Authorization:'Bearer '+config.SALABLE_API_KEY },
      redirect:'error', signal:AbortSignal.timeout(12000)
    })
    check(response.ok,'read status ' + response.status)
    return response.json()
  }
  const { data } = await get('plans/'+encodeURIComponent(id)+'?expand=product,entitlements,lineItems,tierTag')
  const price = verifyOffer(data,id)
  // The product expansion supplies only id, name and archivedAt.
  const { data: product } = await get('products/' + encodeURIComponent(data.productId))
  check(product?.id === data.productId && product.name === data.product.name &&
    product.organisation === data.organisation && product.isActive === true &&
    product.archivedAt === null, 'active product in the same Test Mode workspace')
  const query = new URLSearchParams({owner:'alex_demo',plans:id,expand:'owner,subscriptionPlans'})
  // Before checkout reject any previous purchase, including an older price.
  if (stage === 'after') query.set('price',price)
  const subscriptions = await get('subscriptions?' + query)
  if (stage === 'before') {
    check(subscriptions.hasMore === false && subscriptions.data?.length === 0,'fresh buyer')
  } else {
    const sub = single(subscriptions,'buyer subscription')
    check(sub.owner?.value === 'alex_demo' && sub.organisation === data.organisation && sub.status === 'active'
      && sub.stripeSubscriptionId && sub.isSalableOnly === false, 'active Stripe test subscription')
    check(sub.currencyShortCode === 'GBP' && sub.interval === 'month' && sub.intervalCount === 1, 'subscription terms')
    const attached = single(sub.subscriptionPlans,'subscription plan list')
    check(attached.planId === id && attached.status === 'active' &&
      attached.subscriptionId === sub.id && sub.id, 'active plan attachment')
  }
  check(await app.canExport('alex_demo') === (stage === 'after'),'buyer access')
  check(!await app.canExport('sam_demo'),'other login denied')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    await verifyJourney(process.argv[2],process.env)
    console.log('Offer and access checks passed for stage',process.argv[2])
  } catch (error) {
    console.error(error.message.startsWith('Verify ') ? error.message : 'Check configuration and connectivity privately')
    process.exitCode = 1
  }
}

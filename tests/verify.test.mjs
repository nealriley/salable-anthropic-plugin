import {test} from 'node:test'
import assert from 'node:assert/strict'
import {verifyOffer, verifyJourney} from '../examples/reports/verify.mjs'

const list = (...data) => ({data,hasMore:false})
const config = {SALABLE_API_KEY:'sk_test_fake',SALABLE_PLAN_ID:'plan_demo'}
const option = {currency:'GBP',isDefault:true,unitAmount:1000,tiers:list()}
const plan = {
  id:'plan_demo',name:'Pro',isActive:true,organisation:'test_demo',productId:'example',
  product:{id:'example',name:'Reports Lesson 21',organisation:'test_demo',isActive:true},
  isPerpetual:false,trialPeriodDays:null,tierTagId:null,entitlements:list({id:'sample',name:'csv_export'}),
  lineItems:list({slug:'csv_export',priceType:'flat_rate',billingScheme:'per_unit',isActive:true,
    minQuantity:1,maxQuantity:1,prices:list({interval:'month',intervalCount:1,currencyOptions:list(option)})})
}

test('readback rejects truncated pages, wrong units and another environment', () => {
  verifyOffer(plan,plan.id)
  assert.throws(() => verifyOffer({...plan,organisation:'other'},plan.id),/Test Mode/)
  assert.throws(() => verifyOffer({...plan,entitlements:{...plan.entitlements,hasMore:true}},plan.id),/grant list/)
  const wrong = structuredClone(plan)
  wrong.lineItems.data[0].prices.data[0].currencyOptions.data[0].unitAmount = 10
  assert.throws(() => verifyOffer(wrong,plan.id),/pence/)
})

test('only a matching paid subscription and a personal grant satisfy the after check', async () => {
  let paid = false, direct = false
  const fake = async url => {
    const {pathname,searchParams:q} = new URL(url)
    if (pathname === '/api/plans/plan_demo') return Response.json({data:plan})
    if (pathname === '/api/subscriptions') {
      assert.equal(q.get('plans'),plan.id)
      return Response.json(paid ? list({status:'active',owner:{value:'alex_demo'},organisation:'test_demo',
        stripeSubscriptionId:'example',isSalableOnly:direct}) : list())
    }
    assert.equal(pathname,'/api/entitlements/check')
    return Response.json({data:{entitlements:paid && q.get('owner')==='alex_demo' ?
      [{type:'entitlement', value:'csv_export', expiryDate:null}] : []}})
  }
  await verifyJourney('before',config,fake)
  await assert.rejects(verifyJourney('after',config,fake),/buyer subscription/)
  paid = true
  await verifyJourney('after',config,fake)
  direct = true
  await assert.rejects(verifyJourney('after',config,fake),/Stripe/)
})

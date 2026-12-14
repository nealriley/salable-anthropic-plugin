import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {verifyOffer, verifyJourney} from '../examples/reports/verify.mjs'
import {billing} from '../examples/reports/salable.mjs'
import {reports} from '../examples/reports/server.mjs'

const list = (...data) => ({data,hasMore:false})
const config = {SALABLE_API_KEY:'sk_test_fake',SALABLE_PLAN_ID:'plan_demo'}
const option = {currency:'GBP',isDefault:true,unitAmount:1000,tiers:list()}
// Match GET /plans/{id}?expand=product. Only the separate product endpoint supplies mode and activity.
const summary = {id:'prod_demo',name:'Reports Lesson 21',archivedAt:null}
const plan = {
  id:'plan_demo',name:'Pro',isActive:true,organisation:'test_demo',productId:summary.id,
  product:summary, isPerpetual:false,trialPeriodDays:null,tierTagId:null,
  entitlements:list({id:'sample',name:'csv_export'}),
  lineItems:list({slug:'csv_export',priceType:'flat_rate',intervalType:'recurring',billingScheme:'per_unit',
    isActive:true,minQuantity:1,maxQuantity:1,prices:list({id:'price_demo',interval:'month',
      intervalCount:1,currencyOptions:list(option)})})
}

function fixture() {
  const state = {
    paid:false, checkouts:0,
    product:{...summary,organisation:'test_demo',isActive:true},
    sub:{
      id:'sub_demo', status:'active',owner:{value:'alex_demo'},organisation:'test_demo',
      stripeSubscriptionId:'example',isSalableOnly:false,currencyShortCode:'GBP',
      interval:'month',intervalCount:1,
      subscriptionPlans:list({subscriptionId:'sub_demo',planId:plan.id,status:'active'})
    }
  }
  const send = async (url,init) => {
    const {origin,pathname,searchParams:q} = new URL(url)
    assert.equal(origin,'https://salable.app')
    assert.equal(init.headers.Authorization,'Bearer '+config.SALABLE_API_KEY)
    if (pathname === '/api/plans/plan_demo') {
      assert.deepEqual(q.get('expand').split(',').sort(),['entitlements','lineItems','product','tierTag'])
      return Response.json({data:plan})
    }
    if (pathname === '/api/products/prod_demo') return Response.json({data:state.product})
    if (pathname === '/api/subscriptions') {
      assert.equal(q.get('owner'),'alex_demo')
      assert.equal(q.get('plans'),plan.id)
      assert.equal(q.get('expand'),'owner,subscriptionPlans')
      state.priceFilter = q.get('price')
      return Response.json(state.paid ? list(state.sub) : list())
    }
    if (pathname === '/api/checkout') {
      assert.equal(init.method,'POST')
      const {owner,grantee,planId} = JSON.parse(init.body)
      assert.deepEqual([owner,grantee,planId],['alex_demo','alex_demo',plan.id])
      state.checkouts++
      return Response.json({data:{url:'https://checkout.stripe.com/c/pay/cs_test_fake'}})
    }
    assert.equal(pathname,'/api/entitlements/check')
    assert.equal(q.get('granteeId'),q.get('owner'))
    return Response.json({data:{entitlements:state.paid && q.get('owner')==='alex_demo' ?
      [{type:'entitlement', value:'csv_export', expiryDate:'2099-01-01T00:00:00Z'}] : []}})
  }
  return {send,state}
}

test('readback rejects truncated pages, wrong units and another environment', () => {
  verifyOffer(plan,plan.id)
  assert.throws(() => verifyOffer({...plan,organisation:'other'},plan.id),/Test Mode/)
  assert.throws(() => verifyOffer({...plan,entitlements:{...plan.entitlements,hasMore:true}},plan.id),/grant list/)
  const wrong = structuredClone(plan)
  wrong.lineItems.data[0].prices.data[0].currencyOptions.data[0].unitAmount = 10
  assert.throws(() => verifyOffer(wrong,plan.id),/pence/)
})

test('the expanded product summary cannot establish product status or organisation', async () => {
  const {send,state} = fixture()
  state.product.isActive = false
  await assert.rejects(verifyJourney('before',config,send),/active product/)
  state.product.isActive = true
  state.product.organisation = 'test_other'
  await assert.rejects(verifyJourney('before',config,send),/same Test Mode workspace/)
})

test('a grant cannot mask an unrelated subscription, plan or billing interval', async () => {
  const {send,state} = fixture()
  await assert.rejects(verifyJourney('after',config,send),/buyer subscription/)
  state.paid = true
  await assert.rejects(verifyJourney('before',config,send),/fresh buyer/)
  state.sub.isSalableOnly = true
  await assert.rejects(verifyJourney('after',config,send),/Stripe/)
  state.sub.isSalableOnly = false
  state.sub.interval = 'year'
  await assert.rejects(verifyJourney('after',config,send),/subscription terms/)
  state.sub.interval = 'month'
  state.sub.subscriptionPlans.data[0].planId = 'another'
  await assert.rejects(verifyJourney('after',config,send),/attachment/)
})

test('local journey checks both logins before and after a simulated payment, including delayed activation', async t => {
  const {send,state} = fixture()
  const app = reports({REPORT_A_PASSWORD:'a',REPORT_B_PASSWORD:'b'},billing(config,send)).listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(() => app.close())
  const origin = 'http://127.0.0.1:'+app.address().port
  const request = (path,login,method='GET') => fetch(origin+path,{
    method, redirect:'manual',
    headers:login ? {origin,authorization:'Basic '+Buffer.from(login).toString('base64')} : {origin}
  })
  await verifyJourney('before',config,send)
  assert.equal(state.priceFilter,null)
  assert.equal((await request('/export.csv','alex_demo:a')).status,403)
  assert.equal((await request('/checkout','alex_demo:a','POST')).status,303)
  assert.equal((await request('/export.csv?return=success','alex_demo:a')).status,403)
  state.paid = true
  await verifyJourney('after',config,send)
  assert.equal(state.priceFilter,'price_demo')
  const unlocked = await request('/export.csv','alex_demo:a')
  assert.equal(unlocked.status,200)
  assert.match(await unlocked.text(),/February,19/)
  assert.equal((await request('/export.csv','sam_demo:b')).status,403)
  assert.equal((await request('/export.csv')).status,401)
  assert.equal(state.checkouts,1)
})

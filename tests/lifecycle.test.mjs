import test from 'node:test'
import assert from 'node:assert/strict'
import { membershipChange } from '../examples/reports/seats.mjs'

test('a replacement at capacity never needs a sixth seat', () => {
  const group = {groupId:'grp_demo',owner:'team',adminOf:['team'],complete:true,
    roster:['a','b','c','d','e'],limit:5}
  const add = {type:'add',granteeId:'f'}
  assert.throws(() => membershipChange(group,add), /No spare/)
  assert.throws(() => membershipChange({...group,owner:'other'},add), /Wrong workspace/)
  assert.throws(() => membershipChange({...group,complete:false},add), /Refresh/)
  const replace = {type:'replace',granteeId:'e',newGranteeId:'f'}
  const edit = membershipChange(group,replace)
  assert.deepEqual(edit.body,[replace])
  assert.deepEqual(edit.expectedMembers,['a','b','c','d','f'])
  const fewer = membershipChange(group,{type:'remove',granteeId:'e'}).expectedMembers
  assert.deepEqual(membershipChange({...group,roster:fewer},add).expectedMembers,edit.expectedMembers)
})

import { subscriptionAction } from '../examples/reports/subscriptions.mjs'

test('only the payer can prepare a change and ambiguous cancellation is rejected', () => {
  const sub = {id:'sub_demo',owner:'alex',planId:'starter'}
  const act = action => subscriptionAction(sub,'alex',action)
  assert.throws(() => subscriptionAction(sub,'sam',{type:'portal'}),/ownership/)
  assert.equal(act({type:'portal'}).body.features.paymentMethodUpdate.enabled,true)
  assert.throws(() => act({type:'cancel'}),/Clarify/)
  assert.match(act({type:'end-at-renewal'}).path,/auto-renew\?status=disable$/)
  assert.throws(() => act({type:'cancel-now'}),/refund/)
  assert.deepEqual(act({type:'cancel-now',prorate:false}).body,{prorate:false})
  for (const newPlanId of ['pro','basic']) {
    const replace = {type:'replace',newPlanId}
    assert.throws(() => act(replace),/proration/)
    assert.deepEqual(act({...replace,proration:'none'}).body.items,[{action:'replace',planId:'starter',newPlanId}])
  }
})

import { completedExports } from '../examples/reports/usage.mjs'

test('a lost acknowledgement reuses the job identity', () => {
  const job = {owner:'workspace',jobId:'job1',count:4}
  const sent = completedExports(job)
  assert.deepEqual(sent.body,{owner:'workspace',meterSlug:'exports',increment:4})
  assert.deepEqual(completedExports({...job}),sent)
  assert.notDeepEqual(completedExports({...job,jobId:'job2'}).headers,sent.headers)
  assert.notDeepEqual(completedExports({...job,owner:'another'}).headers,sent.headers)
  for (const count of [0,-1,1.5]) assert.throws(() => completedExports({...job,count}))
})

import { debitExport } from '../examples/reports/tokens.mjs'

test('two concurrent jobs compete for one credit and replay does not reauthorise work', async () => {
  let balance = 1
  const accepted = new Set()
  const fakeService = async ({headers,body}) => {
    const key = headers['Idempotency-Key']
    if (accepted.has(key)) return new Response(null,{status:204,headers:{'Idempotent-Replayed':'true'}})
    if (balance < body.amount) return new Response(null,{status:422})
    balance -= body.amount
    accepted.add(key)
    return new Response(null,{status:204})
  }
  const job = {owner:'alex',amount:1,jobId:'one'}
  const outcomes = await Promise.all([debitExport(job,fakeService),debitExport({...job,jobId:'two'},fakeService)])
  assert.deepEqual(outcomes,['debited','insufficient'])
  assert.equal(await debitExport(job,fakeService),'check-fulfilment')
  assert.equal(balance,0)
  assert.equal(await debitExport(job,async()=>({status:409})),'reconcile')
  await assert.rejects(debitExport(job,async()=>({status:500})))
})

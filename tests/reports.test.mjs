import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { reports } from '../examples/reports/server.mjs'

const secrets = { REPORT_A_PASSWORD: 'fake-first', REPORT_B_PASSWORD: 'fake-second' }
const alex = 'alex_demo:fake-first'
const sam = 'sam_demo:fake-second'

async function start(t, ...options) {
  const app = reports(secrets, ...options).listen(0, '127.0.0.1')
  await once(app,'listening')
  t.after(() => app.close())
  const origin = 'http://127.0.0.1:' + app.address().port
  return (path, login, init = {}) => fetch(origin + path, {
    ...init, redirect: 'manual',
    headers: { origin, ...init.headers, ...(login ? {authorization: 'Basic ' + Buffer.from(login).toString('base64')} : {}) }
  })
}

test('two authenticated users can view the report', async t => {
  const request = await start(t)
  assert.throws(() => reports({}), /distinct/)
  assert.equal((await request('/')).status,401)
  assert.equal((await request('/export.csv')).status,401)
  assert.equal((await request('/export.csv','sam_demo:fake-first')).status,401)
  for (const user of [alex,sam]) {
    assert.equal((await request('/',user)).status,200)
    assert.equal((await request('/export.csv',user)).status,403)
  }
})

import { billing } from '../examples/reports/salable.mjs'

const config = { SALABLE_API_KEY: 'sk_test_fake', SALABLE_PLAN_ID: 'plan_fake' }

test('only a same-origin authenticated POST can start a checkout for its own identity', async t => {
  const calls = []
  const request = await start(t,billing(config, async (url,opts) => {
    calls.push({url, ...JSON.parse(opts.body)})
    return Response.json({ data: {url: 'https://checkout.stripe.com/c/pay/cs_test_fake'} })
  }))
  const post = { method:'POST', body: JSON.stringify({ owner:'sam_demo',planId:'other' }) }
  assert.equal((await request('/checkout',null,post)).status,401)
  assert.equal((await request('/checkout',alex,{...post,headers:{origin:'https://other.invalid'}})).status,403)
  assert.equal((await request('/checkout',alex,post)).status,303)
  assert.equal(calls.length,1)
  const [c] = calls
  assert.equal(c.url,'https://salable.app/api/checkout')
  assert.deepEqual([c.planId,c.owner,c.grantee,c.interval,c.intervalCount,c.currency],
    ['plan_fake','alex_demo','alex_demo','month',1,'GBP'])
})

test('Quick Checkout redirects preserve the fragment on both supported Stripe test paths', async t => {
  for (const prefix of ['c','g']) {
    const url = 'https://checkout.stripe.com/'+prefix+'/pay/cs_test_fake#example'
    const request = await start(t, billing(config, async endpoint => {
      assert.equal(endpoint, 'https://salable.app/api/checkout')
      return Response.json({ data: { url } })
    }))
    const response = await request('/checkout', alex, { method: 'POST' })
    assert.equal(response.status, 303)
    assert.equal(response.headers.get('location'), url)
  }
})

test('wrong mode and foreign redirects fail closed', async () => {
  assert.throws(() => billing({...config,SALABLE_API_KEY:'unexpected'}))
  for(const url of [
    'https://other.invalid/g/pay/cs_test_fake','https://checkout.stripe.com/c/pay/cs_live_fake',
    'https://checkout.stripe.com/g/pay/cs_live_fake','https://checkout.stripe.com/g/pay/cs_test_',
    'https://checkout.stripe.com/g/pay/cs_test_fake/extra','http://checkout.stripe.com/g/pay/cs_test_fake',
    'https://unexpected@checkout.stripe.com/g/pay/cs_test_fake'
  ]) {
    await assert.rejects(billing(config,async () => Response.json({data:{url}})).checkout('sam_demo'))
  }
})

test('a success URL cannot grant access and the same URL stays scoped to the buyer', async t => {
  let paid = false
  const request = await start(t,billing(config, async url => {
    const q = new URL(url).searchParams
    const user = q.get('granteeId')
    assert.equal(q.get('owner'),user)
    if (!paid) return new Response(null,{status:404})
    return Response.json({data:{entitlements:[{ type:user === 'alex_demo' ? 'entitlement' : 'token',
      value:'csv_export', expiryDate:null }]}})
  }))
  assert.equal((await request('/export.csv?return=success',alex)).status,403)
  paid = true
  const csv = await request('/export.csv',alex)
  assert.equal(csv.status,200)
  assert.match(await csv.text(),/January,12/)
  assert.equal((await request('/export.csv?owner=alex_demo',sam)).status,403)
  paid = false
  assert.equal((await request('/export.csv',alex)).status,403)
})

test('access lookup failure is distinct from a missing grant', async t => {
  const request = await start(t,billing(config, async () => new Response(null,{status:500})))
  assert.equal((await request('/export.csv',sam)).status,503)
})

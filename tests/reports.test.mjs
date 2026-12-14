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
    assert.equal((await request('/export.csv',user)).status,200)
  }
})

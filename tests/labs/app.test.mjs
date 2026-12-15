import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { appOrigin, createApp } from '../../examples/reports-app/app.mjs'
import { sessionStore, userStore } from '../../examples/reports-app/auth.mjs'

async function start(options = {}) {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = options.origin ?? `http://127.0.0.1:${server.address().port}`
  const base = `http://127.0.0.1:${server.address().port}`
  server.on('request', createApp({ ...options, origin }))
  // A tiny browser: keeps the session cookie and sends the app's Origin on POST.
  const browser = () => {
    let cookie = ''
    const go = async (path, init = {}) => {
      const response = await fetch(base + path, { redirect: 'manual', ...init, headers: { ...(cookie && { cookie }), ...init.headers } })
      const set = response.headers.get('set-cookie')
      if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0]
      return response
    }
    const post = (path, fields, headers = { origin }) =>
      go(path, { method: 'POST', body: new URLSearchParams(fields), headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers } })
    return { go, post, get cookie() { return cookie } }
  }
  return { server, origin, browser, close: () => new Promise(resolve => server.close(resolve)) }
}

const alex = { name: 'Alex', email: 'alex@example.test', password: 'correct horse battery' }

test('the origin follows Codespaces forwarding, then an explicit setting', () => {
  assert.equal(appOrigin({}), 'http://127.0.0.1:4318')
  assert.equal(appOrigin({ CODESPACE_NAME: 'demo-x1', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev' }), 'https://demo-x1-4318.app.github.dev')
  assert.equal(appOrigin({ APP_ORIGIN: 'http://localhost:9000/ignored' }), 'http://localhost:9000')
})

test('a visitor signs up, reads the report, exports for free and logs out', async t => {
  const app = await start()
  t.after(app.close)
  const visitor = app.browser()
  assert.equal((await visitor.go('/export.csv')).headers.get('location'), '/login')
  const signup = await visitor.post('/signup', alex)
  assert.equal(signup.status, 303)
  assert.match(signup.headers.get('set-cookie'), /^session=[\w-]{43}; Path=\/; HttpOnly; SameSite=Lax; Max-Age=28800$/)
  const home = await (await visitor.go('/')).text()
  assert.match(home, /Monthly orders/)
  assert.match(home, /Alex/)
  const csv = await visitor.go('/export.csv')
  assert.equal(csv.status, 200)
  assert.match(await csv.text(), /^month,orders\nJanuary,12/)
  await visitor.post('/logout', {})
  assert.equal((await visitor.go('/export.csv')).status, 303)
})

test('sign-up and login refuse bad input without revealing which accounts exist', async t => {
  const app = await start()
  t.after(app.close)
  const browser = app.browser()
  assert.equal((await browser.post('/signup', { ...alex, password: 'short' })).status, 400)
  assert.equal((await browser.post('/signup', { ...alex, email: 'not-an-email' })).status, 400)
  assert.equal((await browser.post('/signup', alex)).status, 303)
  const again = await app.browser().post('/signup', { ...alex, email: 'ALEX@example.test ' })
  assert.equal(again.status, 400)
  assert.match(await again.text(), /already has an account/)
  const wrong = await (await app.browser().post('/login', { email: alex.email, password: 'wrong password!' })).text()
  const absent = await (await app.browser().post('/login', { email: 'nobody@example.test', password: 'wrong password!' })).text()
  assert.match(wrong, /do not match/)
  assert.equal(wrong.replace(alex.email, 'X'), absent.replace('nobody@example.test', 'X'))
  const back = app.browser()
  assert.equal((await back.post('/login', { email: alex.email, password: alex.password })).status, 303)
  assert.equal((await back.go('/')).status, 200)
})

test('five wrong passwords lock the account for a minute', async () => {
  const users = userStore()
  await users.create(alex)
  let now = 1000
  for (let i = 0; i < 5; i++) assert.match((await users.verify(alex.email, 'nope nope nope', now)).error, /do not match/)
  assert.match((await users.verify(alex.email, alex.password, now)).error, /Too many/)
  now += 60001
  assert.equal((await users.verify(alex.email, alex.password, now)).user.email, alex.email)
})

test('forms from another site, or with no origin, are refused', async t => {
  const app = await start()
  t.after(app.close)
  const browser = app.browser()
  await browser.post('/signup', alex)
  assert.equal((await browser.post('/logout', {}, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await browser.post('/logout', {}, {})).status, 403)
  assert.equal((await browser.go('/')).status, 200, 'the session survived the forged logout')
})

test('behind the Codespaces proxy, the rewritten origin is accepted and other sites are not', async t => {
  const { proxyOrigins } = await import('../../examples/reports-app/app.mjs')
  assert.deepEqual(proxyOrigins({ CODESPACES: 'true' }, 4318), ['http://localhost:4318'])
  assert.deepEqual(proxyOrigins({ CODESPACES: 'true', APP_ORIGIN: 'https://x.example' }), [])
  assert.deepEqual(proxyOrigins({}), [])
  const app = await start({ origin: 'https://demo-x1-4318.app.github.dev', alsoAccept: ['http://localhost:4318'] })
  t.after(app.close)
  assert.equal((await app.browser().post('/signup', alex, { origin: 'http://localhost:4318', 'sec-fetch-site': 'same-origin' })).status, 303)
  assert.equal((await app.browser().post('/signup', { ...alex, email: 'b@example.test' }, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await app.browser().post('/signup', { ...alex, email: 'c@example.test' }, { origin: 'http://localhost:4318', 'sec-fetch-site': 'cross-site' })).status, 403)
})

test('over HTTPS the cookie is Secure and host-only', async t => {
  const app = await start({ origin: 'https://demo-x1-4318.app.github.dev' })
  t.after(app.close)
  const response = await app.browser().post('/signup', alex)
  assert.match(response.headers.get('set-cookie'), /^__Host-session=[\w-]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=28800; Secure$/)
})

test('sessions expire, and each person keeps their own', async () => {
  let now = 0
  const sessions = sessionStore(1000, () => now)
  const a = sessions.create('user_a'), b = sessions.create('user_b')
  assert.notEqual(a, b)
  assert.equal(sessions.userId(a), 'user_a')
  assert.equal(sessions.userId(b), 'user_b')
  assert.equal(sessions.userId('forged'), undefined)
  now = 1000
  assert.equal(sessions.userId(a), undefined)
})

test('accounts are stored privately, with no password and an ID that is not the email', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'reports-app-'))
  const file = join(dir, 'data', 'users.json')
  const { user } = await userStore(file).create(alex)
  assert.match(user.id, /^user_[\w-]{12}$/)
  const saved = readFileSync(file, 'utf8')
  assert.doesNotMatch(saved, /correct horse/)
  assert.equal(statSync(file).mode & 0o777, 0o600)
  assert.equal((await userStore(file).verify(alex.email, alex.password)).user.id, user.id)
})

test('a billing gate decides the export on the server', async t => {
  const seen = []
  const app = await start({ billing: { canExport: async user => { seen.push(user.id); return false } } })
  t.after(app.close)
  const browser = app.browser()
  await browser.post('/signup', alex)
  const denied = await browser.go('/export.csv')
  assert.equal(denied.status, 403)
  assert.match(seen[0], /^user_/)
  const failing = await start({ billing: { canExport: async () => { throw Error('down') } } })
  t.after(failing.close)
  const other = failing.browser()
  await other.post('/signup', alex)
  assert.equal((await other.go('/export.csv')).status, 503)
})

// Accounts and sessions for the Reports app. Node built-ins only.
// Passwords are hashed with scrypt and a per-user salt. Sessions live in memory,
// so restarting the app signs everyone out.
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const KEY_LENGTH = 64
export const MIN_PASSWORD = 10

async function hash(password, salt = randomBytes(16)) {
  const derived = await scrypt(password.normalize('NFKC'), salt, KEY_LENGTH)
  return { salt: salt.toString('hex'), hash: derived.toString('hex') }
}

// Answers in the same time whether or not the account exists.
const decoy = hash('decoy password for absent accounts')

export function normaliseEmail(value) {
  const email = String(value ?? '').trim().toLowerCase()
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined
}

// file: where accounts are kept, or undefined to keep them in memory (tests).
export function userStore(file) {
  let users = []
  if (file) {
    try { users = JSON.parse(readFileSync(file, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  const save = () => {
    if (!file) return
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    writeFileSync(file + '.tmp', JSON.stringify(users, null, 2) + '\n', { mode: 0o600 })
    renameSync(file + '.tmp', file)
  }
  const failures = new Map()
  return {
    byId: id => users.find(user => user.id === id),
    byEmail: email => users.find(user => user.email === normaliseEmail(email)),
    // Returns the new user, or a reason the form can show.
    async create({ name, email, password }) {
      name = String(name ?? '').trim().slice(0, 80)
      email = normaliseEmail(email)
      password = String(password ?? '')
      if (!name) return { error: 'Enter your name.' }
      if (!email) return { error: 'Enter a valid email address.' }
      if (password.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters for your password.` }
      if (users.some(user => user.email === email)) return { error: 'That email already has an account. Log in instead.' }
      // The ID, never the email, is what Salable sees as a grantee or owner.
      const user = { id: 'user_' + randomBytes(9).toString('base64url'), name, email, ...await hash(password), created: new Date().toISOString() }
      users.push(user)
      save()
      return { user }
    },
    // Returns the user, or a reason. Five failures lock the email for a minute.
    async verify(email, password, now = Date.now()) {
      email = normaliseEmail(email)
      const record = failures.get(email)
      if (record && record.until > now) return { error: 'Too many attempts. Wait a minute and try again.' }
      const user = email && users.find(u => u.email === email)
      const salt = Buffer.from(user ? user.salt : (await decoy).salt, 'hex')
      const attempt = Buffer.from((await hash(String(password ?? ''), salt)).hash, 'hex')
      const expected = Buffer.from(user ? user.hash : (await decoy).hash, 'hex')
      if (user && timingSafeEqual(attempt, expected)) {
        failures.delete(email)
        return { user }
      }
      if (email) {
        const fails = (record?.fails ?? 0) + 1
        failures.set(email, { fails, until: fails >= 5 ? now + 60000 : 0 })
      }
      return { error: 'That email and password do not match.' }
    }
  }
}

export function sessionStore(ttl = 8 * 60 * 60 * 1000, clock = Date.now) {
  const sessions = new Map()
  return {
    create(userId) {
      const id = randomBytes(32).toString('base64url')
      sessions.set(id, { userId, expires: clock() + ttl })
      return id
    },
    userId(id) {
      const session = id && sessions.get(id)
      if (!session) return
      if (session.expires <= clock()) { sessions.delete(id); return }
      return session.userId
    },
    destroy(id) { sessions.delete(id) }
  }
}

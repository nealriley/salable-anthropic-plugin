// Helpers for the lessons' live checks. Each check prints ✓ or ✗ lines and exits 1 if anything failed.
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

let failed = false
export const pass = message => console.log('  ✓ ' + message)
export const fail = (message, hint) => { failed = true; console.log('  ✗ ' + message + (hint ? '\n    ' + hint : '')) }
export const finish = () => process.exit(failed ? 1 : 0)
export const root = fileURLToPath(new URL('../../', import.meta.url))

export function key() {
  const value = process.env.SALABLE_API_KEY
  if (!value?.startsWith('sk_test_')) {
    fail('No Test Mode key in this terminal', 'Use the practice pane, which has your key, or restart with sh scripts/setup.sh')
    finish()
  }
  return value
}

// Read-only request to the Salable API. Returns { status, body, headers }.
export async function salable(path) {
  const response = await fetch('https://salable.app' + path, {
    headers: { Authorization: 'Bearer ' + key(), Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  })
  let body
  try { body = await response.json() } catch { body = undefined }
  return { status: response.status, body, headers: response.headers }
}

export async function app(path = '/healthz', port = process.env.PORT ?? 4318) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, { signal: AbortSignal.timeout(3000), redirect: 'manual' })
    return { status: response.status, body: response.headers.get('content-type')?.includes('json') ? await response.json() : await response.text() }
  } catch {
    return { status: 0 }
  }
}

export function appData() {
  const file = root + 'examples/reports-app/.data/app.json'
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { teams: [], jobs: {}, events: [] }
}

export async function plan(id) {
  const result = await salable(`/api/plans/${encodeURIComponent(id)}?expand=entitlements,lineItems`)
  if (result.status !== 200) return undefined
  const p = result.body.data
  return { ...p, rights: p.entitlements.data.map(e => e.name), items: p.lineItems.data.filter(li => !li.archivedAt) }
}

export function accounts() {
  const file = root + 'examples/reports-app/.data/users.json'
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// A trimmed copy of the public spec's layout: quoted scalars, tags before or after the summary.
const fixture = `openapi: '3.1.0'
components:
  schemas:
    CheckEntitlementsSchema:
      type: 'object'
      properties:
        data:
          type: 'object'
    ErrorResponseBody:
      type: 'object'
security:
  - BearerAuth: []
paths:
  /api/entitlements/check:
    get:
      tags:
        - 'Entitlements'
      parameters:
        - name: 'granteeId'
          in: 'query'
          required: true
      summary: 'Check Entitlements'
      responses:
        '404':
          description: 'Not found'
  /api/line-items/{id}:
    get:
      summary: 'Retrieve Line Item'
      tags:
        - 'Line Items'
    delete:
      tags:
        - 'Line Items'
      summary: 'Delete Line Item'
`
const dir = mkdtempSync(join(tmpdir(), 'salable-api-'))
const spec = join(dir, 'openapi.yaml')
writeFileSync(spec, fixture)
const run = (args, env = {}) => spawnSync('sh', ['scripts/api.sh', ...args], {
  encoding: 'utf8', env: { PATH: process.env.PATH, HOME: dir, SALABLE_OPENAPI: spec, ...env }
})

test('ops lists every operation with its first tag and summary', () => {
  const result = run(['ops'])
  assert.equal(result.status, 0)
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'GET\t/api/entitlements/check\tEntitlements\tCheck Entitlements',
    'GET\t/api/line-items/{id}\tLine Items\tRetrieve Line Item',
    'DELETE\t/api/line-items/{id}\tLine Items\tDelete Line Item'
  ])
  assert.equal(run(['ops', 'delete']).stdout.trim().split('\n').length, 1)
  assert.equal(run(['ops', 'nothing-matches']).status, 0)
})

test('show prints one operation and stops at the next one', () => {
  const result = run(['show', 'GET', '/api/line-items/{id}'])
  assert.equal(result.status, 0)
  assert.match(result.stdout, /Retrieve Line Item/)
  assert.doesNotMatch(result.stdout, /Delete Line Item/)
  assert.match(run(['show', 'get', '/api/entitlements/check']).stdout, /'404':\n +description: 'Not found'/)
  const missing = run(['show', 'POST', '/api/entitlements/check'])
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /No POST/)
})

test('schema prints one component and nothing after it', () => {
  const result = run(['schema', 'CheckEntitlementsSchema'])
  assert.equal(result.status, 0)
  assert.match(result.stdout, /^    CheckEntitlementsSchema:/)
  assert.doesNotMatch(result.stdout, /ErrorResponseBody|security/)
  assert.equal(run(['schema', 'Nope']).status, 1)
})

test('get refuses before any request unless it has a Test Mode key and an API path', () => {
  const none = run(['get', '/api/products'])
  assert.equal(none.status, 1)
  assert.match(none.stderr, /No key/)
  const live = run(['get', '/api/products'], { SALABLE_API_KEY: 'sk_live_example' })
  assert.equal(live.status, 1)
  assert.match(live.stderr, /Test Mode/)
  const elsewhere = run(['get', 'https://example.com/api/products'], { SALABLE_API_KEY: 'sk_test_example' })
  assert.equal(elsewhere.status, 2)
  for (const path of ['/api/signing-keys', '/api/api-keys/key_1', '/api/ai/conversations']) {
    const secret = run(['get', path], { SALABLE_API_KEY: 'sk_test_example' })
    assert.equal(secret.status, 2, path)
    assert.match(secret.stderr, /secrets or private data/)
  }
  for (const r of [none, live, elsewhere]) assert.doesNotMatch(r.stdout + r.stderr, /sk_(test|live)_example/)
})

test('the helper offers reads only and keeps the key off the command line', () => {
  const source = readFileSync('scripts/api.sh', 'utf8')
  const curls = source.split('\n').filter(line => /\bcurl\b/.test(line)).join('\n')
  assert.doesNotMatch(curls, / (-X|--request|--data\S*|-d|-F|--form|-T|--upload-file) /)
  assert.match(source, /printf 'Authorization: Bearer %s\\n' "\$SALABLE_API_KEY" \|\n +curl [^\n]*-H @-/)
  assert.equal(run([]).status, 2)
  assert.equal(run(['post', '/api/products']).status, 2)
})

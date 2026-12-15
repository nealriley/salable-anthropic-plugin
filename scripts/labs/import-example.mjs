// Lesson 18: import, or remove, the flat-rate example's product.yaml in your Test Mode workspace.
//   node scripts/labs/import-example.mjs DIR            import DIR/product.yaml (asks first)
//   node scripts/labs/import-example.mjs --remove       delete the imported "Music Streaming" product and its entitlement
// Names are unique across your workspace, so remove it when you are done, or a second import is refused.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'

const key = process.env.SALABLE_API_KEY ?? ''
if (!key.startsWith('sk_test_')) { console.error('Run this in your practice pane, which has your Test Mode key.'); process.exit(2) }
const api = (method, path, body) => fetch('https://salable.app' + path, { method, headers: { Authorization: 'Bearer ' + key }, body })
const args = process.argv.slice(2)
async function confirm(what) {
  console.log(what)
  if (args.includes('--yes')) return
  if (!process.stdin.isTTY) { console.error('Run it in your practice pane to confirm, or add --yes.'); process.exit(1) }
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question('Go ahead? Type yes: ')
  rl.close()
  if (answer.trim().toLowerCase() !== 'yes') { console.log('Nothing changed.'); process.exit(1) }
}

if (args.includes('--remove')) {
  const products = (await (await api('GET', '/api/products?search=Music%20Streaming')).json()).data ?? []
  const ents = ((await (await api('GET', '/api/entitlements?search=ad_free_listening')).json()).data ?? []).filter(e => e.name === 'ad_free_listening')
  if (!products.length && !ents.length) { console.log('Nothing to remove.'); process.exit(0) }
  await confirm(`This deletes ${products.length} product(s) named Music Streaming and the ad_free_listening entitlement.`)
  for (const p of products) console.log(`delete ${p.name}: ${(await api('DELETE', '/api/products/' + p.id)).status}`)
  for (const e of ents) console.log(`delete ${e.name}: ${(await api('DELETE', '/api/entitlements/' + e.id)).status}`)
} else {
  const dir = args.find(a => !a.startsWith('--'))
  if (!dir) { console.error('Give the folder that fetch-example.sh printed.'); process.exit(2) }
  const yaml = readFileSync(join(dir, 'product.yaml'), 'utf8')
  await confirm(`This imports ${join(dir, 'product.yaml')} into your Test Mode workspace: product Music Streaming, plan Pro, entitlement ad_free_listening.`)
  const form = new FormData()
  form.append('file', new Blob([yaml], { type: 'application/yaml' }), 'product.yaml')
  const result = await api('POST', '/api/products/import', form)
  if (result.status !== 201) { console.error(`Salable answered ${result.status}: ${await result.text()}`); process.exit(1) }
  console.log('Imported. Read it with /salable:catalogue, or: sh scripts/api.sh get "/api/products?search=Music%20Streaming&expand=plans"')
}

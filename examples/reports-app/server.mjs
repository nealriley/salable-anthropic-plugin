// Start the Reports app: node examples/reports-app/server.mjs (or sh scripts/app.sh start)
// Lessons switch Salable features on through the lesson state (sh scripts/lesson.sh NN apply).
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readState, stateDir } from '../../scripts/labs/state.mjs'
import { appOrigin, createApp, proxyOrigins, report } from './app.mjs'
import { userStore } from './auth.mjs'
import { createBilling } from './billing.mjs'
import { salableClient } from './salable.mjs'
import { appStore } from './store.mjs'
import { webhookHandler } from './webhooks.mjs'

const port = Number(process.env.PORT ?? 4318)
const origin = appOrigin(process.env, port)
const data = name => fileURLToPath(new URL('.data/' + name, import.meta.url))
const users = userStore(data('users.json'))
const store = appStore(data('app.json'))
const state = readState()
const features = new Set(String(process.env.REPORTS_FEATURES ?? state.features ?? '').split(',').filter(Boolean))

let billing, salable
if (features.size) {
  const missing = [!process.env.SALABLE_API_KEY && 'a Test Mode key (start from the practice pane)', !state.pro_plan_id && 'pro_plan_id (lesson 07)'].filter(Boolean)
  if (missing.length) {
    console.error('Salable features are switched on but missing ' + missing.join(' and ') + '. Starting without them.')
  } else {
    salable = salableClient({ key: process.env.SALABLE_API_KEY })
    // Plan IDs and slugs come from lesson state: each workspace chooses its own (slugs are unique per workspace).
    const config = { proPlanId: state.pro_plan_id, teamPlanId: state.team_plan_id, entitlement: state.entitlement ?? 'csv_export', seatSlug: state.seat_slug, meterSlug: state.meter_slug, tokenSlug: state.token_slug }
    billing = createBilling({ salable, origin, store, features, users, report, config })
  }
}

createServer(createApp({ origin, alsoAccept: proxyOrigins(process.env, port), users, billing })).listen(port, '127.0.0.1', () => {
  console.log(`Reports is running. Open ${origin}`)
  if (features.size) console.log('Salable features: ' + [...features].join(', ') + (billing ? '' : ' (not active)'))
  if (process.env.CODESPACES === 'true') console.log(`In Codespaces, keep port ${port} private: only you can open it.`)
})

if (features.has('webhooks')) {
  const secretFile = join(stateDir(), 'webhook-secret')
  const secret = () => (existsSync(secretFile) ? readFileSync(secretFile, 'utf8').trim() || undefined : undefined)
  const receiverPort = Number(process.env.RECEIVER_PORT ?? 4319)
  const resolveOwner = salable && (async ownerId => {
    const result = await salable.get('/api/owners/' + encodeURIComponent(ownerId))
    return result.status === 200 ? result.body?.data?.value : undefined
  })
  createServer(webhookHandler({ secret, store, resolveOwner })).listen(receiverPort, '127.0.0.1', () => {
    console.log(`Webhook receiver on port ${receiverPort}: POST /webhooks/salable${secret() ? '' : '. No signing secret yet: sh scripts/webhook-secret.sh'}`)
  })
}

// Lesson 08: the gate is on, the app is connected, and nobody has paid yet.
import { readState } from './state.mjs'
import { accounts, app, fail, finish, pass, salable } from './live.mjs'

const features = String(readState().features ?? '').split(',')
features.includes('gate') ? pass('The gate is switched on') : fail('The gate is off', 'Run: sh scripts/lesson.sh 08 apply')
const health = await app()
if (health.status !== 200) fail('Reports is not running', 'Start it from the practice pane: sh scripts/app.sh start')
else health.body.billing ? pass('Reports is connected to Salable') : fail('Reports started without Salable', 'Restart it from the practice pane, which has your key: sh scripts/app.sh restart')
for (const user of accounts()) {
  const check = await salable(`/api/entitlements/check?granteeId=${encodeURIComponent(user.id)}&owner=${encodeURIComponent(user.id)}`)
  const has = check.status === 200 && check.body.data.entitlements.some(e => e.value === 'csv_export')
  if (check.status === 404 || check.status === 200) pass(`${user.name}: ${check.status}${has ? ', has csv_export, so the export is allowed' : ', no csv_export, so the export is refused'}`)
  else fail(`${user.name}'s check answered ${check.status}`)
}
finish()

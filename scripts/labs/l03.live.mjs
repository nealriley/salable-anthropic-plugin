// Lesson 03: the spec is downloaded and lists the operations the lessons use.
import { execFileSync } from 'node:child_process'
import { fail, finish, pass, root } from './live.mjs'

let ops = ''
try { ops = execFileSync('sh', [root + 'scripts/api.sh', 'ops'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) } catch {}
const count = ops.trim() ? ops.trim().split('\n').length : 0
if (count) pass(`The spec is downloaded: ${count} operations`)
else fail('No spec yet', 'Run: sh scripts/api.sh spec')
for (const op of ['GET\t/api/entitlements/check', 'POST\t/api/checkout', 'POST\t/api/usage/record', 'POST\t/api/webhooks']) {
  if (ops.includes(op + '\t')) pass('Found ' + op.replace('\t', ' '))
  else if (count) fail('Missing ' + op.replace('\t', ' '), 'The API may have changed. Tell the course maintainers.')
}
finish()

// Lesson 10: the receiver runs, has a secret, has accepted a real event, and the port is closed again.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readState, stateDir } from './state.mjs'
import { app, fail, finish, pass, root } from './live.mjs'

String(readState().features ?? '').split(',').includes('webhooks') ? pass('Webhooks are switched on') : fail('Webhooks are off', 'Run: sh scripts/lesson.sh 10 apply')
;(await app('/healthz', 4319)).status === 200 ? pass('The receiver is listening on 4319') : fail('The receiver is not running', 'Restart the app: sh scripts/app.sh restart')
existsSync(join(stateDir(), 'webhook-secret')) ? pass('A signing secret is saved') : fail('No signing secret', 'Run: sh scripts/webhook-secret.sh')
const file = root + 'examples/reports-app/.data/app.json'
const events = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).events ?? [] : []
events.length ? pass(`${events.length} event(s) received: ${[...new Set(events.map(e => e.type))].join(', ')}`) : fail('No events received yet', 'Ping the destination from the dashboard, or wait: deliveries can take a minute')
events.some(e => e.owner) ? pass('An event was matched to one of your users') : events.length && fail('No event matched to a user yet', 'Subscription events are matched by looking up their owner. Try a subscription event.')
let status = ''
try { status = execFileSync('sh', [root + 'scripts/port.sh', 'status'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) } catch {}
if (/^4319 public/m.test(status)) fail('Port 4319 is still public', 'When you finish the lesson: sh scripts/port.sh private 4319')
else pass('Port 4319 is private')
finish()

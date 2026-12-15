// Lesson 01: the app runs and two people have signed up.
import { accounts, app, fail, finish, pass } from './live.mjs'

const health = await app()
if (health.status === 200) pass('Reports is running at ' + health.body.origin)
else fail('Reports is not running', 'Start it: sh scripts/app.sh start')
const people = accounts()
if (people.length >= 2) pass(`${people.length} accounts: ${people.map(p => p.name).join(', ')}`)
else fail(`${people.length} account(s). Sign up as Alex and as Sam`, 'Use a private window for the second account')
if (people.length && people.every(p => /^user_[\w-]+$/.test(p.id))) pass('Every account has an app ID, which is what Salable will see')
finish()

// Lesson 06: a grantee Salable has never seen gets 404, which the app treats as "no access".
import { randomBytes } from 'node:crypto'
import { accounts, fail, finish, pass, salable } from './live.mjs'

const stranger = 'user_lesson06_' + randomBytes(4).toString('hex')
const unknown = await salable('/api/entitlements/check?granteeId=' + stranger)
if (unknown.status === 404) pass(`A brand new ID (${stranger}) gets 404: Salable has never seen it`)
else fail(`A brand new ID got ${unknown.status}, not 404. The API may have changed. Tell the course maintainers.`)
const alex = accounts()[0]
if (alex) {
  const yours = await salable('/api/entitlements/check?granteeId=' + encodeURIComponent(alex.id) + '&owner=' + encodeURIComponent(alex.id))
  if (yours.status === 404) pass(`${alex.name} (${alex.id}) gets 404 too: nobody has bought anything yet`)
  else if (yours.status === 200) pass(`${alex.name} is known to Salable: ${JSON.stringify(yours.body.data.entitlements.map(e => e.value))}`)
  else fail(`${alex.name}'s check answered ${yours.status}`)
}
finish()

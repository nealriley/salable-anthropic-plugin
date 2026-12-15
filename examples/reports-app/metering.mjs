// Lesson 13: count each CSV export against the payer's meter (usage, billed after the fact).
// Lesson 14: spend prepaid AI credits on a report summary (tokens, paid before use).
import { randomBytes } from 'node:crypto'
import { SalableUnavailable } from './salable.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
export const SUMMARY_COST = 2

export function summarise(report) {
  const [first, ...rest] = report.rows
  const last = rest.at(-1) ?? first
  const peak = report.rows.reduce((a, b) => (b[1] > a[1] ? b : a))
  const change = Math.round(((last[1] - first[1]) / first[1]) * 100)
  return `Orders ${change >= 0 ? 'rose' : 'fell'} ${Math.abs(change)}% from ${first[0]} (${first[1]}) to ${last[0]} (${last[1]}). ${peak[0]} was the busiest month.`
}

export function createMetering({ salable, config, store, features, rights, ownersFor, report, log = console.log, now = Date.now }) {
  const on = name => features.has(name)
  const meterSlug = config.meterSlug ?? 'exports'
  const tokenSlug = config.tokenSlug ?? 'ai_credits'
  const stamp = () => new Date(now()).toISOString()

  // ---- Usage (lesson 13) ----
  // Each export gets a job ID before it is recorded. The ID is the Idempotency-Key, so a retry is
  // counted once. A failed record stays pending and is retried on the next export; the download
  // itself is never held up by billing.
  async function send(id, job) {
    const result = await salable.post('/api/usage/record', { owner: job.owner, meterSlug, increment: 1 }, { idempotencyKey: id })
    // 404: this owner's plan has no such meter (an older subscription, or a plan without usage).
    const status = result.status === 204 ? 'recorded' : result.status === 404 ? 'not metered' : 'pending'
    store.setJob(id, { ...job, status, tries: (job.tries ?? 0) + 1 })
    log(`${stamp()} usage ${meterSlug} +1 for ${job.owner}: ${result.status}${result.replayed ? ' (replayed: already counted)' : ''} → ${status}`)
    return status
  }

  async function exported(user, owner) {
    if (!on('usage') || !owner) return
    const id = 'export_' + randomBytes(9).toString('base64url')
    // Only record usage when the payer's plan has the meter: the access check lists it as
    // { type: 'meter', value: slug }. After a plan change Salable still answers 204 to usage on a
    // meter the plan no longer has, and the count never moves, so the app must decide.
    const metered = (await rights(user.id, owner)).some(e => e.type === 'meter' && e.value === meterSlug)
    if (!metered) {
      store.setJob(id, { kind: 'export', owner, user: user.id, at: now(), status: 'not metered' })
      log(`${stamp()} usage ${meterSlug}: not recorded for ${owner}, whose plan has no such meter`)
      return
    }
    store.setJob(id, { kind: 'export', owner, user: user.id, at: now(), status: 'pending' })
    try { await send(id, store.job(id)) } catch (error) { log(`${stamp()} usage not sent yet (${error.message}); it will be retried`) }
    // Retry any earlier exports whose record did not get through.
    for (const [old, job] of store.jobsWhere(j => j.kind === 'export' && j.status === 'pending' && j.tries < 5).slice(0, 5)) {
      if (old !== id) try { await send(old, job) } catch {}
    }
  }

  async function exportsThisPeriod(owner) {
    const result = await salable.get('/api/usage-records', { owner, meterSlug, status: 'current' })
    if (result.status !== 200) return undefined
    return result.body?.data?.[0]?.count
  }

  // ---- Credits (lesson 14) ----
  async function creditOwner(user) {
    for (const owner of ownersFor(user)) {
      if ((await rights(user.id, owner)).some(e => e.value === 'ai_summary')) return owner
    }
  }

  async function balance(owner) {
    const result = await salable.get('/api/tokens/balance', { owner, token: tokenSlug })
    if (result.status !== 200) throw new SalableUnavailable('Balance answered ' + result.status)
    return result.body?.data?.find(t => t.token === tokenSlug)?.balance ?? 0
  }

  // Each summary form carries a one-time request ID. Submitting it twice (a double click, a reload)
  // reuses the same Idempotency-Key, so the credits are spent once.
  function summaryForm(owner) {
    const id = 'summary_' + randomBytes(9).toString('base64url')
    store.setJob(id, { kind: 'summary', owner, at: now(), status: 'offered' })
    return `<form method="post" action="/summary"><input type="hidden" name="request" value="${id}"><button>AI summary · ${SUMMARY_COST} credits</button></form>`
  }

  async function summary(user, fields) {
    const id = String(fields.get('request') ?? '')
    const job = store.job(id)
    if (!job || job.kind !== 'summary') return ['Summary', '<h1>That summary link has expired</h1><p><a href="/">Back to the report</a></p>', 400]
    const owner = await creditOwner(user)
    if (!owner || owner !== job.owner) return ['Summary', '<h1>AI summaries are part of Pro</h1><p><a href="/">Back</a></p>', 403]
    if (job.status === 'spent') return ['Summary', `<h1>Summary</h1><p>${escape(summarise(report))}</p><p class="note">Already paid for: no credits were spent again.</p>`]
    // Salable lets a spend take a positive balance below zero (an overage). Reports never overspends,
    // so it checks the balance first. Two spends racing for the last credits are still possible:
    // the second gets 422 once the balance is at or below zero.
    const left = await balance(owner)
    if (left < SUMMARY_COST) return ['Out of credits', `<h1>Not enough credits</h1><p>A summary costs ${SUMMARY_COST} credits and you have ${Math.max(0, left)}. Credits reset each month.</p><p><a href="/">Back</a></p>`, 402]
    const result = await salable.post('/api/tokens/consume', { owner, token: tokenSlug, amount: SUMMARY_COST }, { idempotencyKey: id })
    log(`${stamp()} credits ${tokenSlug} -${SUMMARY_COST} for ${owner}: ${result.status}${result.replayed ? ' (replayed)' : ''}`)
    if (result.status === 422) return ['Out of credits', '<h1>Not enough credits</h1><p>Your balance ran out. Nothing was spent.</p><p><a href="/">Back</a></p>', 402]
    if (result.status === 409) return ['Summary', '<h1>That request is already being handled</h1><p>Reload in a moment.</p>', 409]
    if (result.status !== 204) throw new SalableUnavailable('Consume answered ' + result.status)
    store.setJob(id, { ...job, status: 'spent' })
    return ['Summary', `<h1>Summary</h1><p>${escape(summarise(report))}</p><p class="note">${SUMMARY_COST} credits spent. ${Math.max(0, left - SUMMARY_COST)} left.</p><p><a href="/">Back to the report</a></p>`]
  }

  async function home(user, owner) {
    const parts = []
    if (on('usage') && owner) {
      const count = await exportsThisPeriod(owner).catch(() => undefined)
      if (count !== undefined) parts.push(`<p class="note">Exports this period: ${count}. The first 100 are included, then 5p each. Counts can take a minute to update.</p>`)
    }
    if (on('credits')) {
      const creditsOwner = await creditOwner(user).catch(() => undefined)
      if (creditsOwner) {
        const left = await balance(creditsOwner).catch(() => undefined)
        parts.push(`<p>Credits: ${left === undefined ? 'unavailable' : Math.max(0, left)}</p>${summaryForm(creditsOwner)}`)
      }
    }
    return parts.join('')
  }

  async function route({ req, path, user, readForm, send: respond, page }) {
    if (!(on('credits') && req.method === 'POST' && path === '/summary')) return false
    const [title, body, status = 200] = await summary(user, await readForm(req))
    return respond(status, page(title, body))
  }

  return { exported, home, route, balance, exportsThisPeriod }
}

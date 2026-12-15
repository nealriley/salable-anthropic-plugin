// Salable inside the Reports app. Each lesson switches on one feature:
//   gate (08)      /export.csv asks Salable whether the signed-in user has csv_export
//   checkout (09)  "Upgrade to Pro" starts a Stripe checkout for the signed-in user
//   billing (11)   /billing: renewal, cancellation, payment details and invoices
//   seats (12)     /team: teams buy Team by the seat (seats.mjs)
//   usage (13)     each export is counted on the payer's meter (metering.mjs)
//   credits (14)   AI summaries spend prepaid credits (metering.mjs)
//   upgrade (15)   switch a Pro subscription to Team
// Lesson 10's webhook receiver lives in webhooks.mjs.
import { createMetering } from './metering.mjs'
import { SalableUnavailable } from './salable.mjs'
import { createSeats } from './seats.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const PENDING_MINUTES = 30

export function createBilling({ salable, origin, config, store, features, users, report, now = Date.now, log = console.log }) {
  const on = name => features.has(name)
  const entitlement = config.entitlement ?? 'csv_export'

  // The owners whose subscriptions can give this user rights: themselves, and any team they belong to.
  const ownersFor = user => [...new Set([user.id, ...store.teamsOf(user.id).map(team => team.id)])]

  async function rights(granteeId, owner, trace) {
    const result = await salable.get('/api/entitlements/check', { granteeId, owner })
    trace?.push(`owner ${owner === granteeId ? 'self' : owner}: ${result.status}`)
    if (result.status === 404) return [] // Salable has never seen this grantee for this owner: no access.
    if (result.status !== 200 || !Array.isArray(result.body?.data?.entitlements)) {
      throw new SalableUnavailable('Access check answered ' + result.status)
    }
    return result.body.data.entitlements
  }

  // Returns the owner whose subscription grants the export (so usage is billed to them), or false.
  async function canExport(user, trace) {
    for (const owner of ownersFor(user)) {
      const granted = await rights(user.id, owner, trace)
      if (granted.some(e => e.type === 'entitlement' && e.value === entitlement)) return owner
    }
    return false
  }

  async function subscriptionsOf(owner) {
    // expand=subscriptionPlans adds each subscription's plans, with their seats and group.
    const result = await salable.get('/api/subscriptions', { owner, limit: 25, expand: 'subscriptionPlans' })
    if (result.status !== 200 || !Array.isArray(result.body?.data)) throw new SalableUnavailable('Subscriptions answered ' + result.status)
    return result.body.data.map(s => ({ ...s, plans: s.subscriptionPlans?.data ?? [] }))
  }
  const live = s => ['active', 'trialing', 'past_due'].includes(s.status)
  const seats = createSeats({ salable, origin, config, store, users, subscriptionsOf, log })
  const metering = createMetering({ salable, config, store, features, rights, ownersFor, report, log, now })

  async function home(user) {
    const teams = on('seats') ? '<p><a href="/team">Teams</a></p>' : ''
    if (!on('checkout')) return (on('gate') ? '<p class="note">CSV export is part of Pro.</p>' : '') + teams
    let owner
    try { owner = await canExport(user) } catch { return '<p class="note">Billing is unavailable right now.</p>' }
    if (owner) {
      store.setPending(user.id, undefined)
      // After lesson 15 the user's own ID can own a Team subscription, so ask the store, not the ID.
      const team = store.teamById(owner)
      const via = team ? `Your seat in ${escape(team.name)} includes the export` : 'You have Pro'
      return `<p>✓ ${via}.${on('billing') ? ' <a href="/billing">Billing</a>' : ''}</p>${teams}${await metering.home(user, owner).catch(() => '')}`
    }
    return `<form method="post" action="/checkout"><button>Upgrade to Pro · £10 a month</button></form>
<p class="note">Test Mode: pay with card 4242 4242 4242 4242, any future date and any CVC.</p>${teams}`
  }

  const checkoutPage = (title, body) => [title, body]

  async function startCheckout({ user, fields }) {
    // Never start a second purchase blindly. Look at what already exists first.
    const active = (await subscriptionsOf(user.id)).filter(live)
    if (active.length) return { page: checkoutPage('Already subscribed', '<h1>You already have a subscription</h1><p><a href="/">Back to the report</a></p>') }
    const pending = store.pending(user.id)
    if (pending && now() - pending.at < PENDING_MINUTES * 60000 && fields.get('again') !== 'yes') {
      return {
        page: checkoutPage('Checkout in progress', `<h1>You started a checkout ${Math.round((now() - pending.at) / 60000)} minute(s) ago</h1>
<p>If you paid, Pro is being activated. Paying again would create a second subscription.</p>
<p><a href="/billing/return?status=success">Check whether Pro is active</a></p>
<form method="post" action="/checkout"><input type="hidden" name="again" value="yes"><button>I did not pay: start a new checkout</button></form>`)
      }
    }
    const result = await salable.post('/api/checkout', {
      planId: config.proPlanId,
      owner: user.id, // who pays
      grantee: user.id, // who gets csv_export: the same person, because Pro is personal
      interval: 'month',
      intervalCount: 1,
      currency: 'GBP',
      successUrl: origin + '/billing/return?status=success',
      cancelUrl: origin + '/billing/return?status=cancelled'
    })
    const url = result.status === 200 && typeof result.body?.data?.url === 'string' ? new URL(result.body.data.url) : undefined
    if (!url || url.origin !== 'https://checkout.stripe.com' || url.username || url.password) {
      throw new SalableUnavailable('Checkout answered ' + result.status)
    }
    store.setPending(user.id, { at: now() })
    return { redirect: url.href }
  }

  async function returned({ user, query }) {
    if (query.get('status') === 'cancelled') {
      store.setPending(user.id, undefined)
      return checkoutPage('Checkout cancelled', '<h1>Checkout cancelled</h1><p>Nothing was charged. <a href="/">Back to the report</a></p>')
    }
    // The success URL can be opened by anyone, so it proves nothing. Ask Salable.
    if (await canExport(user)) {
      store.setPending(user.id, undefined)
      return checkoutPage('Pro is active', '<h1>Pro is active</h1><p><a href="/export.csv">Download the CSV</a></p>')
    }
    const told = store.events().filter(e => e.owner === user.id && e.type === 'subscription.created').at(-1)
    return checkoutPage('Activating Pro', `<h1>Waiting for Salable to activate Pro…</h1>
<p>This page checks again every 3 seconds. Activation usually takes a few seconds after payment. Please do not pay again.</p>
${told ? `<p class="note">Salable's webhook arrived at ${escape(told.receivedAt)}.</p>` : ''}
<meta http-equiv="refresh" content="3">`)
  }

  // Subscriptions this user may manage: their own. Team owners are added in lesson 12.
  async function manageable(user) {
    const owners = [user.id, ...store.teamsOf(user.id).filter(t => t.admin === user.id).map(t => t.id)]
    return (await Promise.all(owners.map(subscriptionsOf))).flat()
  }

  async function billingPage({ user }) {
    const subs = await manageable(user)
    if (!subs.length) return checkoutPage('Billing', '<h1>Billing</h1><p>No subscriptions yet.</p>')
    const rows = await Promise.all(subs.map(async s => {
      const renewal = s.cancelAtPeriodEnd ? 'Ends at the end of this period' : 'Renews automatically'
      const actions = live(s) ? `
<form class="inline" method="post" action="/billing/renewal"><input type="hidden" name="id" value="${escape(s.id)}"><input type="hidden" name="to" value="${s.cancelAtPeriodEnd ? 'enable' : 'disable'}"><button>${s.cancelAtPeriodEnd ? 'Keep renewing' : 'Stop renewing'}</button></form>
<form class="inline" method="post" action="/billing/portal"><input type="hidden" name="id" value="${escape(s.id)}"><button>Payment details</button></form>
<form class="inline" method="post" action="/billing/cancel"><input type="hidden" name="id" value="${escape(s.id)}"><button>Cancel now</button></form>
${on('upgrade') && config.teamPlanId && s.plans.some(p => p.planId === config.proPlanId) ? `<form method="post" action="/billing/upgrade"><input type="hidden" name="id" value="${escape(s.id)}"><label>Switch to Team with <input name="seats" type="number" min="1" max="10" value="3"> seats</label> <button>Switch</button></form>` : ''}` : ''
      let invoices = ''
      if (s.isSalableOnly) invoices = '<p class="note">Created without Stripe, so there are no invoices or payment details.</p>'
      else {
        const result = await salable.get(`/api/subscriptions/${encodeURIComponent(s.id)}/invoices`)
        const list = Array.isArray(result.body?.data) ? result.body.data : []
        invoices = list.length ? '<ul>' + list.map(i => {
          const link = i.hostedInvoiceUrl ?? i.hosted_invoice_url ?? i.invoicePdf ?? i.invoice_pdf
          const total = i.total ?? i.amountPaid ?? i.amount_paid
          const label = `${escape(i.number ?? i.id ?? 'Invoice')} · ${escape(i.status ?? '')}${Number.isFinite(total) ? ` · £${(total / 100).toFixed(2)}` : ''}`
          return `<li>${link?.startsWith('https://') ? `<a href="${escape(link)}">${label}</a>` : label}</li>`
        }).join('') + '</ul>' : '<p class="note">No invoices yet.</p>'
      }
      const names = s.plans.map(p => (p.planId === config.proPlanId ? 'Pro' : p.planId === config.teamPlanId ? `Team, ${p.seats} seats` : 'Other plan')).join(', ')
      return `<section><h2>${escape(names || 'Subscription')} · ${escape(s.status)} · every ${s.intervalCount > 1 ? s.intervalCount + ' ' : ''}${escape(s.interval)}</h2><p>${renewal}</p>${actions}${invoices}</section>`
    }))
    return checkoutPage('Billing', '<h1>Billing</h1>' + rows.join(''))
  }

  // Only act on a subscription this user may manage, whatever ID the form sends.
  async function owned(user, id) {
    const sub = (await manageable(user)).find(s => s.id === id)
    if (!sub) throw Object.assign(Error('Not your subscription'), { status: 404 })
    return sub
  }

  // Lesson 15: replace Pro with Team on the same subscription. Salable keeps the owner and the group,
  // so the payer becomes the team (here, the user's own ID) and they keep their seat.
  async function upgrade(user, fields) {
    const sub = await owned(user, fields.get('id'))
    if (!sub.plans.some(p => p.planId === config.proPlanId)) return ['Switch plan', '<h1>This subscription is not on Pro</h1><p><a href="/billing">Back</a></p>']
    const quantity = Math.max(1, Math.min(10, Number.parseInt(fields.get('seats'), 10) || 1))
    const body = {
      items: [{ action: 'replace', planId: config.proPlanId, newPlanId: config.teamPlanId, metadata: { [config.seatSlug ?? 'team_seats']: { quantity } } }],
      // Proration decides what Stripe charges for the rest of this period. Salable-only subscriptions have none.
      ...(sub.isSalableOnly ? {} : { proration: 'create_prorations' })
    }
    const result = await salable.put(`/api/subscriptions/${encodeURIComponent(sub.id)}/items`, body)
    if (result.status === 400 || result.status === 409) return ['Switch plan', `<h1>Salable refused the switch</h1><p>${escape(result.body?.title ?? '')}</p><p><a href="/billing">Back</a></p>`]
    if (result.status !== 204 && result.status !== 200) throw new SalableUnavailable('Plan change answered ' + result.status)
    const owner = user.id
    const team = store.teamById(owner) ?? { id: owner, name: `${user.name}'s team`, admin: user.id, members: [user.id] }
    store.saveTeam(team)
    log(`${new Date(now()).toISOString()} plan change ${sub.id}: Pro → Team (${quantity} seats)`)
    return ['Switched to Team', `<h1>You are on Team</h1><p>${quantity} seats. You keep your seat; add colleagues on the <a href="/team">Teams</a> page.</p><p class="note">AI credits and usage were part of Pro, so they stop with it.</p>`]
  }

  async function route({ req, res, path, user, readForm, send, redirect, page }) {
    const html = ([title, body], status = 200) => send(status, page(title, body))
    try {
      if (on('checkout') && req.method === 'POST' && path === '/checkout') {
        const result = await startCheckout({ user, fields: await readForm(req) })
        return result.redirect ? redirect(result.redirect) : html(result.page)
      }
      if (on('checkout') && req.method === 'GET' && path === '/billing/return') {
        return html(await returned({ user, query: new URL(req.url, origin).searchParams }))
      }
      if (on('billing') && req.method === 'GET' && path === '/billing') return html(await billingPage({ user }))
      if (on('upgrade') && req.method === 'POST' && path === '/billing/upgrade') return html(await upgrade(user, await readForm(req)))
      if (on('seats')) { const handled = await seats.route({ req, path, user, readForm, send, redirect, page }); if (handled !== false) return handled }
      { const handled = await metering.route({ req, path, user, readForm, send, page }); if (handled !== false) return handled }
      if (on('billing') && req.method === 'POST' && ['/billing/renewal', '/billing/portal', '/billing/cancel'].includes(path)) {
        const fields = await readForm(req)
        const sub = await owned(user, fields.get('id'))
        const id = encodeURIComponent(sub.id)
        if (path === '/billing/renewal') {
          const to = fields.get('to') === 'enable' ? 'enable' : 'disable'
          const result = await salable.put(`/api/subscriptions/${id}/auto-renew?status=${to}`)
          if (result.status !== 204 && result.status !== 200) throw new SalableUnavailable('Auto-renew answered ' + result.status)
          return redirect('/billing')
        }
        if (path === '/billing/cancel') {
          // Cancelling ends access at once, so ask first and offer the gentler choice.
          if (fields.get('confirm') !== 'yes') {
            return html(['Cancel now?', `<h1>Cancel Pro now?</h1><p>Your access ends immediately and is not refunded by this app. To keep it until the end of the period you paid for, stop renewing instead.</p>
<form class="inline" method="post" action="/billing/cancel"><input type="hidden" name="id" value="${escape(sub.id)}"><input type="hidden" name="confirm" value="yes"><button>Yes, cancel now</button></form>
${sub.cancelAtPeriodEnd ? '' : `<form class="inline" method="post" action="/billing/renewal"><input type="hidden" name="id" value="${escape(sub.id)}"><input type="hidden" name="to" value="disable"><button>Stop renewing instead</button></form>`}
<p><a href="/billing">Back</a></p>`])
          }
          const result = await salable.post(`/api/subscriptions/${id}/cancel`, {})
          if (result.status !== 204 && result.status !== 200) throw new SalableUnavailable('Cancel answered ' + result.status)
          return redirect('/billing')
        }
        const result = await salable.post(`/api/subscriptions/${id}/portal`, { returnUrl: origin + '/billing', features: { paymentMethodUpdate: { enabled: true } } })
        const url = typeof result.body?.data?.url === 'string' ? new URL(result.body.data.url) : undefined
        if (!url || url.origin !== 'https://billing.stripe.com') {
          return html(['Payment details', `<h1>Payment details are not available</h1><p>${sub.isSalableOnly ? 'This subscription was created without Stripe.' : 'Salable answered ' + result.status + '.'}</p><p><a href="/billing">Back</a></p>`], 409)
        }
        return redirect(url.href)
      }
    } catch (error) {
      if (error.status === 404) return html(['Not found', '<h1>Not found</h1>'], 404)
      if (error instanceof SalableUnavailable) {
        console.error('Salable:', error.message)
        return html(['Unavailable', '<h1>Billing is unavailable right now</h1><p>Nothing was charged. Try again in a minute.</p>'], 503)
      }
      throw error
    }
    return false
  }

  // Before lesson 08 switches on the gate, the export stays free.
  // The export route's check, logged so you can watch each decision: sh scripts/app.sh logs
  async function exportAllowed(user) {
    if (!on('gate')) return true
    const trace = []
    try {
      const owner = await canExport(user, trace)
      log(`${new Date(now()).toISOString()} export ${user.id} → ${owner ? 'allowed' : 'refused'} (Salable check, ${trace.join('; ')})`)
      return owner
    } catch (error) {
      log(`${new Date(now()).toISOString()} export ${user.id} → could not confirm (${trace.join('; ') || error.message})`)
      throw error
    }
  }

  return { canExport: exportAllowed, exported: (user, owner) => (typeof owner === 'string' ? metering.exported(user, owner) : undefined), home, route, ownersFor, rights, subscriptionsOf }
}

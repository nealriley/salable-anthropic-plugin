// Salable inside the Reports app. Each lesson switches on one feature:
//   gate (08)      /export.csv asks Salable whether the signed-in user has csv_export
//   checkout (09)  "Upgrade to Pro" starts a Stripe checkout for the signed-in user
//   billing (11)   /billing: renewal, cancellation, payment details and invoices
// Lesson 10's webhook receiver lives in webhooks.mjs. Later lessons add seats, usage and credits.
import { SalableUnavailable } from './salable.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const PENDING_MINUTES = 30

export function createBilling({ salable, origin, config, store, features, now = Date.now, log = console.log }) {
  const on = name => features.has(name)
  const entitlement = config.entitlement ?? 'csv_export'

  // The owners whose subscriptions can give this user rights: themselves, and any team they belong to.
  const ownersFor = user => [user.id, ...store.teamsOf(user.id).map(team => team.id)]

  async function rights(granteeId, owner, trace) {
    const result = await salable.get('/api/entitlements/check', { granteeId, owner })
    trace?.push(`owner ${owner === granteeId ? 'self' : owner}: ${result.status}`)
    if (result.status === 404) return [] // Salable has never seen this grantee for this owner: no access.
    if (result.status !== 200 || !Array.isArray(result.body?.data?.entitlements)) {
      throw new SalableUnavailable('Access check answered ' + result.status)
    }
    return result.body.data.entitlements
  }

  async function canExport(user, trace) {
    for (const owner of ownersFor(user)) {
      const granted = await rights(user.id, owner, trace)
      if (granted.some(e => e.type === 'entitlement' && e.value === entitlement)) return true
    }
    return false
  }

  async function subscriptionsOf(owner) {
    const result = await salable.get('/api/subscriptions', { owner, limit: 25 })
    if (result.status !== 200 || !Array.isArray(result.body?.data)) throw new SalableUnavailable('Subscriptions answered ' + result.status)
    return result.body.data
  }
  const live = s => ['active', 'trialing', 'past_due'].includes(s.status)

  async function home(user) {
    if (!on('checkout')) return on('gate') ? '<p class="note">CSV export is part of Pro.</p>' : ''
    let pro
    try { pro = await canExport(user) } catch { return '<p class="note">Billing is unavailable right now.</p>' }
    if (pro) {
      store.setPending(user.id, undefined)
      return `<p>✓ You have Pro.${on('billing') ? ' <a href="/billing">Billing</a>' : ''}</p>`
    }
    return `<form method="post" action="/checkout"><button>Upgrade to Pro · £10 a month</button></form>
<p class="note">Test Mode: pay with card 4242 4242 4242 4242, any future date and any CVC.</p>`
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
<form class="inline" method="post" action="/billing/cancel"><input type="hidden" name="id" value="${escape(s.id)}"><button>Cancel now</button></form>` : ''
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
      return `<section><h2>${escape(s.status)} · every ${s.intervalCount > 1 ? s.intervalCount + ' ' : ''}${escape(s.interval)}</h2><p>${renewal}</p>${actions}${invoices}</section>`
    }))
    return checkoutPage('Billing', '<h1>Billing</h1>' + rows.join(''))
  }

  // Only act on a subscription this user may manage, whatever ID the form sends.
  async function owned(user, id) {
    const sub = (await manageable(user)).find(s => s.id === id)
    if (!sub) throw Object.assign(Error('Not your subscription'), { status: 404 })
    return sub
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
      const allowed = await canExport(user, trace)
      log(`${new Date(now()).toISOString()} export ${user.id} → ${allowed ? 'allowed' : 'refused'} (Salable check, ${trace.join('; ')})`)
      return allowed
    } catch (error) {
      log(`${new Date(now()).toISOString()} export ${user.id} → could not confirm (${trace.join('; ') || error.message})`)
      throw error
    }
  }

  return { canExport: exportAllowed, home, route, ownersFor, rights, subscriptionsOf }
}

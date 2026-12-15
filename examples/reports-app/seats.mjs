// Lesson 12: teams buy Team by the seat. The team is the owner; each seat is a grantee in the team's group.
// Here a seat is a person. It could be a report, a device or a project: whatever ID you put in the group.
import { randomBytes } from 'node:crypto'
import { SalableUnavailable } from './salable.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const live = s => ['active', 'trialing', 'past_due'].includes(s.status)

export function createSeats({ salable, origin, config, store, users, subscriptionsOf, log = console.log }) {
  const seatSlug = config.seatSlug ?? 'team_seats'
  const fail = (status, message) => Object.assign(Error(message), { status })

  // Only the team's admin may buy or manage it. Everyone else gets 404, as if it did not exist.
  function adminTeam(user, id) {
    const team = store.teamById(id)
    if (!team || team.admin !== user.id) throw fail(404, 'Not your team')
    return team
  }

  async function teamSubscription(team) {
    for (const sub of (await subscriptionsOf(team.id)).filter(live)) {
      const plan = sub.plans.find(p => p.planId === config.teamPlanId && p.status !== 'canceled')
      if (plan) return { sub, plan, seats: plan.seats, groupId: plan.groupId }
    }
  }

  async function teamPage(user, message = '') {
    const mine = store.teams().filter(t => t.admin === user.id)
    const member = store.teamsOf(user.id).filter(t => t.admin !== user.id)
    const sections = await Promise.all(mine.map(async team => {
      const current = await teamSubscription(team)
      const people = team.members.map(id => users.byId(id)).filter(Boolean)
      const roster = people.map(p => `<li>${escape(p.name)} <span class="note">${escape(p.email)}</span>
<form class="inline" method="post" action="/team/members"><input type="hidden" name="team" value="${escape(team.id)}"><input type="hidden" name="action" value="remove"><input type="hidden" name="email" value="${escape(p.email)}"><button>Remove</button></form></li>`).join('')
      if (!current) {
        return `<section><h2>${escape(team.name)}</h2><p class="note">Team ID (the owner Salable bills): ${escape(team.id)}</p><p>No Team subscription yet. Each seat costs £8 a month.</p>
<form method="post" action="/team/checkout"><input type="hidden" name="team" value="${escape(team.id)}"><label>Seats <input name="seats" type="number" min="1" max="10" value="5"></label> <button>Buy Team</button></form></section>`
      }
      return `<section><h2>${escape(team.name)}</h2><p class="note">Team ID (the owner Salable bills): ${escape(team.id)}</p><p>${team.members.length} of ${current.seats} seats used.</p><ul>${roster || '<li class="note">Nobody holds a seat yet. Add yourself too, if you want the export.</li>'}</ul>
<form method="post" action="/team/members"><input type="hidden" name="team" value="${escape(team.id)}"><input type="hidden" name="action" value="add"><label>Add by email <input name="email" type="email" required></label> <button>Add</button></form>
<form method="post" action="/team/members"><input type="hidden" name="team" value="${escape(team.id)}"><input type="hidden" name="action" value="replace"><label>Replace <input name="email" type="email" required></label> <label>with <input name="newEmail" type="email" required></label> <button>Replace</button></form>
<form method="post" action="/team/seats"><input type="hidden" name="team" value="${escape(team.id)}"><label>Seats <input name="seats" type="number" min="1" max="10" value="${current.seats}"></label> <button>Change seats</button></form></section>`
    }))
    return ['Teams', `<h1>Teams</h1>${message ? `<p class="message">${escape(message)}</p>` : ''}
${member.length ? `<p>You hold a seat in: ${member.map(t => escape(t.name)).join(', ')}.</p>` : ''}
${sections.join('')}
<form method="post" action="/team/create"><label>New team <input name="name" required maxlength="60"></label> <button>Create</button></form>`]
  }

  async function changeMembers(user, fields) {
    const team = adminTeam(user, fields.get('team'))
    const action = fields.get('action')
    // People are found by email among this app's accounts, then sent to Salable by their user ID.
    const person = users.byEmail(fields.get('email') ?? '')
    if (!person) return `No Reports account uses ${fields.get('email')}. They need to sign up first.`
    const current = await teamSubscription(team)
    if (!current) return 'Buy Team before adding people.'
    let change, members
    if (action === 'add') {
      if (team.members.includes(person.id)) return `${person.name} already holds a seat.`
      change = { type: 'add', granteeId: person.id, name: person.name }
      members = [...team.members, person.id]
    } else if (action === 'remove') {
      if (!team.members.includes(person.id)) return `${person.name} does not hold a seat.`
      change = { type: 'remove', granteeId: person.id }
      members = team.members.filter(id => id !== person.id)
    } else if (action === 'replace') {
      const incoming = users.byEmail(fields.get('newEmail') ?? '')
      if (!incoming) return `No Reports account uses ${fields.get('newEmail')}.`
      if (!team.members.includes(person.id) || team.members.includes(incoming.id)) return 'Replace someone who holds a seat with someone who does not.'
      change = { type: 'replace', granteeId: person.id, newGranteeId: incoming.id, name: incoming.name }
      members = team.members.map(id => (id === person.id ? incoming.id : id))
    } else throw fail(400, 'Unknown action')
    // Salable enforces the seat limit. Ask it, and show its answer, rather than counting here and hoping.
    const result = await salable.post(`/api/groups/${encodeURIComponent(current.groupId)}/grantees`, [change])
    if (result.status === 400) return result.body?.errors?.[0]?.message ?? result.body?.title ?? 'Salable refused the change.'
    if (result.status !== 204 && result.status !== 200) throw new SalableUnavailable('Group change answered ' + result.status)
    store.saveTeam({ ...team, members })
    log(`${new Date().toISOString()} seats ${team.id}: ${change.type} ${change.newGranteeId ?? change.granteeId}`)
    return 'Done.'
  }

  async function buy(user, fields) {
    const team = adminTeam(user, fields.get('team'))
    const seats = Math.max(1, Math.min(10, Number.parseInt(fields.get('seats'), 10) || 1))
    if ((await subscriptionsOf(team.id)).some(live)) return { message: `${team.name} already has a subscription.` }
    const pending = store.pending(team.id)
    if (pending && Date.now() - pending.at < 30 * 60000 && fields.get('again') !== 'yes') return { message: 'A checkout for this team was started recently. If you paid, Team is being activated: reload in a moment.' }
    const result = await salable.post('/api/checkout', {
      planId: config.teamPlanId,
      owner: team.id, // the team pays
      // No grantee: Salable creates an empty group for the team, and the admin fills its seats.
      interval: 'month',
      intervalCount: 1,
      currency: 'GBP',
      metadata: { [seatSlug]: { quantity: seats } },
      successUrl: origin + '/team?status=success',
      cancelUrl: origin + '/team?status=cancelled'
    })
    const url = result.status === 200 && typeof result.body?.data?.url === 'string' ? new URL(result.body.data.url) : undefined
    if (!url || url.origin !== 'https://checkout.stripe.com') throw new SalableUnavailable('Checkout answered ' + result.status)
    store.setPending(team.id, { at: Date.now() })
    return { redirect: url.href }
  }

  async function resize(user, fields) {
    const team = adminTeam(user, fields.get('team'))
    const seats = Number.parseInt(fields.get('seats'), 10)
    const current = await teamSubscription(team)
    if (!current) return 'No Team subscription to change.'
    if (!(seats >= 1 && seats <= 10) || seats === current.seats) return 'Choose a different number of seats, from 1 to 10.'
    const body = { quantity: seats, proration: 'create_prorations' }
    const result = await salable.put(`/api/subscription-plans/${encodeURIComponent(current.plan.id)}/seats`, body)
    if (result.status === 400) return result.body?.title ?? 'Salable refused the change.'
    if (result.status !== 204 && result.status !== 200) throw new SalableUnavailable('Seat change answered ' + result.status)
    return `${team.name} now has ${seats} seats.`
  }

  async function route({ req, path, user, readForm, send, redirect, page }) {
    const html = ([title, body], status = 200) => send(status, page(title, body))
    if (req.method === 'GET' && path === '/team') {
      const status = new URL(req.url, origin).searchParams.get('status')
      if (status) for (const t of store.teams().filter(t => t.admin === user.id)) store.setPending(t.id, undefined)
      return html(await teamPage(user, status === 'success' ? 'Thanks. Team activates a few seconds after payment: reload if it is not shown yet.' : status === 'cancelled' ? 'Checkout cancelled. Nothing was charged.' : ''))
    }
    if (req.method !== 'POST' || !['/team/create', '/team/members', '/team/checkout', '/team/seats'].includes(path)) return false
    const fields = await readForm(req)
    if (path === '/team/create') {
      const name = String(fields.get('name') ?? '').trim().slice(0, 60)
      if (!name) return html(await teamPage(user, 'Give the team a name.'))
      // The team's ID is the owner Salable bills. Create it here, never from a form value.
      store.saveTeam({ id: 'team_' + randomBytes(9).toString('base64url'), name, admin: user.id, members: [] })
      return redirect('/team')
    }
    if (path === '/team/checkout') {
      const result = await buy(user, fields)
      return result.redirect ? redirect(result.redirect) : html(await teamPage(user, result.message))
    }
    const message = path === '/team/members' ? await changeMembers(user, fields) : await resize(user, fields)
    return html(await teamPage(user, message))
  }

  return { route, teamSubscription }
}

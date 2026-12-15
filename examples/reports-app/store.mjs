// The app's own records: checkouts in progress, webhook events seen, teams and export jobs.
// Salable remains the source of truth for who has paid. This is only what the app must remember itself.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

export function appStore(file) {
  let data = { pending: {}, events: [], teams: [], jobs: {} }
  if (file) {
    try { data = { ...data, ...JSON.parse(readFileSync(file, 'utf8')) } } catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  const save = () => {
    if (!file) return
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    writeFileSync(file + '.tmp', JSON.stringify(data, null, 2) + '\n', { mode: 0o600 })
    renameSync(file + '.tmp', file)
  }
  return {
    // Checkouts started and not yet seen to activate, keyed by owner.
    pending: owner => data.pending[owner],
    setPending(owner, value) { if (value) data.pending[owner] = value; else delete data.pending[owner]; save() },
    // Webhook events: remember each ID so a redelivery is recognised.
    hasEvent: id => data.events.some(e => e.id === id),
    addEvent(event) { data.events.push(event); data.events = data.events.slice(-200); save() },
    updateEvent(id, changes) { const e = data.events.find(x => x.id === id); if (e) { Object.assign(e, changes); save() } },
    events: () => [...data.events],
    // Teams for lesson 12. A team ID is the owner of a per-seat subscription.
    teams: () => data.teams.map(t => ({ ...t, members: [...t.members] })),
    teamsOf: userId => data.teams.filter(t => t.members.includes(userId)),
    teamById: id => data.teams.find(t => t.id === id),
    saveTeam(team) { data.teams = data.teams.filter(t => t.id !== team.id).concat({ ...team, members: [...team.members] }); save() },
    // Export jobs for lesson 13: one ID per export, reused if the same export is retried.
    job: id => data.jobs[id],
    setJob(id, value) {
      data.jobs[id] = value
      const ids = Object.keys(data.jobs)
      for (const old of ids.slice(0, Math.max(0, ids.length - 500))) delete data.jobs[old]
      save()
    },
    jobsWhere: test => Object.entries(data.jobs).filter(([, job]) => test(job))
  }
}

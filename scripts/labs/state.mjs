// Remembers what earlier lessons created, such as plan IDs, outside the repository.
//   node scripts/labs/state.mjs get NAME | has NAME | set NAME VALUE | list
// Values are Test Mode resource IDs and settings. Never store a key or a signing secret here.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export const stateDir = (env = process.env) => join(env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude-salable-lessons'), 'lessons')
const file = env => join(stateDir(env), 'state.json')
const secret = /sk_(test|live)_|whsec_/

export function readState(env = process.env) {
  try { return JSON.parse(readFileSync(file(env), 'utf8')) } catch (error) { if (error.code === 'ENOENT') return {}; throw error }
}

export function writeState(changes, env = process.env) {
  for (const [name, value] of Object.entries(changes)) {
    if (!/^[a-z][a-z0-9_]*$/.test(name)) throw Error('Use a lower-case name with underscores: ' + name)
    if (secret.test(String(value))) throw Error('Secrets do not belong in lesson state')
  }
  const next = { ...readState(env), ...changes }
  mkdirSync(stateDir(env), { recursive: true, mode: 0o700 })
  writeFileSync(file(env) + '.tmp', JSON.stringify(next, null, 2) + '\n', { mode: 0o600 })
  renameSync(file(env) + '.tmp', file(env))
  return next
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [command, name, value] = process.argv.slice(2)
  const state = readState()
  if (command === 'get' && name && name in state) console.log(state[name])
  else if (command === 'has' && name) process.exit(name in state ? 0 : 1)
  else if (command === 'set' && name && value !== undefined) writeState({ [name]: value })
  else if (command === 'list') for (const [k, v] of Object.entries(state)) console.log(`${k}\t${v}`)
  else { console.error('Usage: node scripts/labs/state.mjs get NAME | has NAME | set NAME VALUE | list'); process.exit(command === 'get' ? 1 : 2) }
}

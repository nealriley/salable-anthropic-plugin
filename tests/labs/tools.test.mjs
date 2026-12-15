import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { redact, render, summarise } from '../../scripts/walkthrough-report.mjs'
import { readState, writeState } from '../../scripts/labs/state.mjs'

const secret = 'sk_test_' + 'abcdef123456'
const sandbox = () => {
  const dir = mkdtempSync(join(tmpdir(), 'labs-tools-'))
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  return { dir, bin, config: join(dir, 'config'), log: join(dir, 'calls') }
}
const sh = (script, args, env, input) => spawnSync('sh', [script, ...args], { encoding: 'utf8', input, timeout: 20000, env: { PATH: process.env.PATH, HOME: env.HOME ?? tmpdir(), ...env } })
const wait = async (check, ms = 5000) => { for (let t = 0; t < ms; t += 50) { if (check()) return true; await new Promise(r => setTimeout(r, 50)) } return false }

test('the practice pane receives the key through a FIFO and never on a command line', async () => {
  const s = sandbox()
  const paneOut = join(s.dir, 'pane-output')
  // A stand-in tmux: split-window runs the pane's command, which prints its environment.
  writeFileSync(join(s.bin, 'tmux'), `#!/bin/sh
printf '%s\\n' "$*" >> "${s.log}"
case "$*" in
  *split-window*) for last; do :; done; PRACTICE_SHELL=env sh -c "$last" > "${paneOut}" 2>&1 </dev/null & echo '%7' ;;
  *list-panes*) echo '%7' ;;
  *capture-pane*) echo "practice $ curl -H 'Authorization: Bearer ${secret}'" ;;
esac`, { mode: 0o755 })
  const env = { PATH: s.bin + ':' + process.env.PATH, CLAUDE_CONFIG_DIR: s.config, SALABLE_API_KEY: secret }
  const open = sh('scripts/practice.sh', ['open'], env)
  assert.equal(open.status, 0, open.stderr)
  assert.ok(await wait(() => existsSync(paneOut) && readFileSync(paneOut, 'utf8').includes('CLAUDE_CONFIG_DIR')), 'the pane started')
  const pane = readFileSync(paneOut, 'utf8')
  assert.match(pane, new RegExp('^SALABLE_API_KEY=' + secret + '$', 'm'))
  assert.match(pane, /Nothing runs until you press Enter/)
  assert.doesNotMatch(pane, /^Your Test Mode key is loaded here.*sk_test/m)
  assert.doesNotMatch(readFileSync(s.log, 'utf8'), /sk_test_/)
  assert.match(sh('scripts/practice.sh', ['open'], env).stdout, /already open/)

  const typed = sh('scripts/practice.sh', ['type', 'sh scripts/api.sh ops usage'], env)
  assert.equal(typed.status, 0)
  assert.match(readFileSync(s.log, 'utf8'), /send-keys -t %7 -l -- sh scripts\/api\.sh ops usage\n/)
  assert.doesNotMatch(readFileSync(s.log, 'utf8'), /Enter|C-m/)
  assert.equal(sh('scripts/practice.sh', ['type', 'export K=' + secret], env).status, 2)
  const read = sh('scripts/practice.sh', ['read', '5'], env)
  assert.match(read.stdout, /sk_test_\*\*\*/)
  assert.doesNotMatch(read.stdout, /abcdef/)
})

test('a pane opened without a key says so and leaves no key behind', async () => {
  const s = sandbox()
  const paneOut = join(s.dir, 'pane-output')
  writeFileSync(join(s.bin, 'tmux'), `#!/bin/sh
case "$*" in *split-window*) for last; do :; done; PRACTICE_SHELL=env sh -c "$last" > "${paneOut}" 2>&1 </dev/null & echo '%3' ;; esac`, { mode: 0o755 })
  sh('scripts/practice.sh', ['open'], { PATH: s.bin + ':' + process.env.PATH, CLAUDE_CONFIG_DIR: s.config })
  assert.ok(await wait(() => existsSync(paneOut) && readFileSync(paneOut, 'utf8').includes('CLAUDE_CONFIG_DIR')))
  const pane = readFileSync(paneOut, 'utf8')
  assert.match(pane, /No Salable key here/)
  assert.doesNotMatch(pane, /^SALABLE_API_KEY=/m)
})

test('only the webhook receiver can be made public, and only with consent', () => {
  const s = sandbox()
  writeFileSync(join(s.bin, 'gh'), `#!/bin/sh
printf '%s\\n' "$*" >> "${s.log}"
case "$*" in *--json*) echo "4318 private"; echo "4319 \${FAKE_4319:-private}" ;; esac`, { mode: 0o755 })
  const env = { PATH: s.bin + ':' + process.env.PATH, CODESPACES: 'true', CODESPACE_NAME: 'demo-x1', GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: 'app.github.dev' }
  assert.equal(sh('scripts/port.sh', ['warn'], {}).status, 0)
  assert.equal(sh('scripts/port.sh', ['status'], {}).status, 1)
  assert.equal(sh('scripts/port.sh', ['url', '4318'], env).stdout.trim(), 'https://demo-x1-4318.app.github.dev')
  assert.equal(sh('scripts/port.sh', ['public', '4318', '--yes'], env).status, 2)
  const noTerminal = sh('scripts/port.sh', ['public', '4319'], env)
  assert.equal(noTerminal.status, 1)
  assert.match(noTerminal.stderr, /practice pane/)
  assert.doesNotMatch(existsSync(s.log) ? readFileSync(s.log, 'utf8') : '', /visibility/)
  const yes = sh('scripts/port.sh', ['public', '4319', '--yes'], env)
  assert.match(yes.stdout, /Public: https:\/\/demo-x1-4319\.app\.github\.dev\/webhooks\/salable/)
  assert.match(readFileSync(s.log, 'utf8'), /codespace ports visibility 4319:public -c demo-x1/)
  assert.equal(sh('scripts/port.sh', ['warn'], env).stdout, '')
  assert.match(sh('scripts/port.sh', ['warn'], { ...env, FAKE_4319: 'public' }).stdout, /port 4319 is public.*port\.sh private 4319/)
})

test('the lesson runner reports what is missing, runs checks and records progress', () => {
  const s = sandbox()
  const lessons = join(s.dir, 'labs')
  mkdirSync(lessons)
  writeFileSync(join(s.dir, 'pass.test.mjs'), "import { test } from 'node:test'\ntest('ok', () => {})\n")
  writeFileSync(join(lessons, '04-first-calls.md'), `<!-- lesson needs=key,state:pro_plan_id check=${join(s.dir, 'pass.test.mjs')} -->\n# Lesson 04 — First calls\n`)
  writeFileSync(join(lessons, '05-anatomy.md'), '# Lesson 05 — Anatomy of an offer\n')
  const env = { LESSONS_DIR: lessons, CLAUDE_CONFIG_DIR: s.config }
  const list = sh('scripts/lesson.sh', ['list'], env)
  assert.match(list.stdout, / {2}04 {2}First calls\n {3}05 {2}Anatomy of an offer/)
  const start = sh('scripts/lesson.sh', ['4'], env)
  assert.match(start.stdout, /✗ Test Mode key/)
  assert.match(start.stdout, /✗ pro_plan_id/)
  writeState({ pro_plan_id: 'plan_example' }, env)
  const ready = sh('scripts/lesson.sh', ['04'], { ...env, SALABLE_API_KEY: secret })
  assert.match(ready.stdout, /✓ Test Mode key\n {2}✓ pro_plan_id/)
  assert.match(sh('scripts/lesson.sh', ['04', 'check'], env).stdout, /✓ passed/)
  sh('scripts/lesson.sh', ['04', 'done'], env)
  assert.match(sh('scripts/lesson.sh', ['list'], env).stdout, / ✓ 04/)
  assert.equal(sh('scripts/lesson.sh', ['09'], env).status, 1)
  const events = readFileSync(join(s.config, 'lessons', 'progress.jsonl'), 'utf8').trim().split('\n').map(JSON.parse)
  assert.deepEqual(events.map(e => [e.lesson, e.event, e.ok]), [['04', 'start', false], ['04', 'start', true], ['04', 'check', true], ['04', 'done', undefined]])
})

test('apply switches on a lesson\'s feature once, and the webhook secret prompt refuses to run without a terminal', () => {
  const s = sandbox()
  const lessons = join(s.dir, 'labs')
  mkdirSync(lessons)
  writeFileSync(join(lessons, '08-gate.md'), '<!-- lesson needs=key feature=gate -->\n# Lesson 08 — Gate\n')
  writeFileSync(join(lessons, '09-checkout.md'), '<!-- lesson feature=checkout -->\n# Lesson 09 — Checkout\n')
  writeFileSync(join(lessons, '05-read.md'), '# Lesson 05 — Read\n')
  const env = { LESSONS_DIR: lessons, CLAUDE_CONFIG_DIR: s.config, PORT: '1' }
  const first = sh('scripts/lesson.sh', ['08', 'apply'], env)
  assert.match(first.stdout, /Switched on: gate\nStart the app to use it/)
  assert.match(sh('scripts/lesson.sh', ['08', 'apply'], env).stdout, /gate is already on/)
  sh('scripts/lesson.sh', ['09', 'apply'], env)
  assert.equal(readState(env).features, 'gate,checkout')
  const none = sh('scripts/lesson.sh', ['05', 'apply'], env)
  assert.equal(none.status, 1)
  assert.match(none.stderr, /nothing to switch on/)
  const secretPrompt = sh('scripts/webhook-secret.sh', [], env, 'whsec_' + 'notreal\n')
  assert.equal(secretPrompt.status, 1)
  assert.match(secretPrompt.stderr, /practice pane/)
  assert.equal(existsSync(join(s.config, 'lessons', 'webhook-secret')), false)
})

test('lesson 19 opens two Claude windows, one without MCP servers or Skills, in copies of the app', () => {
  const s = sandbox()
  writeFileSync(join(s.bin, 'tmux'), `#!/bin/sh\necho "$*" >> '${s.log}'\n`, { mode: 0o755 })
  const env = { PATH: `${s.bin}:${process.env.PATH}`, CLAUDE_CONFIG_DIR: s.config, TMUX: 'x' }
  const open = sh('scripts/labs/compare.sh', ['open'], env)
  assert.equal(open.status, 0, open.stderr)
  const calls = readFileSync(s.log, 'utf8')
  assert.match(calls, /-L salable new-window -d -n with -c \S+\/compare\/with claude\n/)
  assert.match(calls, /-L salable new-window -d -n without -c \S+\/compare\/without claude --strict-mcp-config --disable-slash-commands/)
  assert.ok(existsSync(join(s.config, 'lessons', 'compare', 'without', 'billing.mjs')))
  assert.equal(sh('scripts/labs/compare.sh', ['open'], { ...env, TMUX: '' }).status, 1, 'only inside the Salable tmux session')
})

test('lesson 18 fetches only the flat-rate example, into the cache, and runs nothing', () => {
  const s = sandbox()
  const commit = '31337d150ee9fab0d7bd42fbd60b0363c3b64183'
  const src = join(s.dir, 'src', `examples-${commit}`)
  mkdirSync(join(src, 'flat-rate-quick-start-demo'), { recursive: true })
  mkdirSync(join(src, 'usage-quick-start-demo'), { recursive: true })
  writeFileSync(join(src, 'flat-rate-quick-start-demo', 'product.yaml'), 'product:\n  name: Music Streaming\n')
  writeFileSync(join(src, 'flat-rate-quick-start-demo', 'package.json'), '{"scripts":{"postinstall":"exit 1"}}')
  const tarball = join(s.dir, 'examples.tgz')
  assert.equal(spawnSync('tar', ['-czf', tarball, '-C', join(s.dir, 'src'), `examples-${commit}`]).status, 0)
  const env = { XDG_CACHE_HOME: join(s.dir, 'cache'), SALABLE_EXAMPLES_TARBALL: 'file://' + tarball }
  const first = sh('scripts/labs/fetch-example.sh', [], env)
  assert.equal(first.status, 0, first.stderr)
  const dir = first.stdout.trim()
  assert.equal(dir, join(s.dir, 'cache', 'salable', 'examples-31337d150ee9', 'flat-rate-quick-start-demo'))
  assert.ok(existsSync(join(dir, 'product.yaml')))
  assert.equal(existsSync(join(s.dir, 'cache', 'salable', 'examples-31337d150ee9', 'usage-quick-start-demo')), false)
  assert.equal(existsSync(join(dir, 'node_modules')), false)
  assert.equal(sh('scripts/labs/fetch-example.sh', [], { ...env, SALABLE_EXAMPLES_TARBALL: 'file:///missing' }).stdout.trim(), dir, 'a second run reuses the cache')
})

test('lesson state keeps IDs privately and refuses secrets', () => {
  const s = sandbox()
  const env = { CLAUDE_CONFIG_DIR: s.config }
  writeState({ pro_plan_id: 'plan_1' }, env)
  writeState({ team_plan_id: 'plan_2' }, env)
  assert.deepEqual(readState(env), { pro_plan_id: 'plan_1', team_plan_id: 'plan_2' })
  assert.equal(statSync(join(s.config, 'lessons', 'state.json')).mode & 0o777, 0o600)
  assert.throws(() => writeState({ key: secret }, env), /Secrets/)
  assert.throws(() => writeState({ 'Bad Name': 'x' }, env), /lower-case/)
})

test('the walkthrough report counts each lesson and leaves secrets out', () => {
  const at = minute => new Date(Date.UTC(2026, 11, 15, 10, minute)).toISOString()
  const progress = [
    { at: at(0), lesson: '01', event: 'start', ok: true },
    { at: at(9), lesson: '01', event: 'check', ok: false },
    { at: at(10), lesson: '01', event: 'check', ok: true },
    { at: at(11), lesson: '01', event: 'done' },
    { at: at(12), lesson: '02', event: 'start', ok: true }
  ]
  const transcript = [
    { type: 'user', timestamp: at(1), message: { content: `Why does Sam get a 404? my key is ${secret}, see https://x.example/c/pay/cs_test_1, mail sam@example.test` } },
    { type: 'assistant', timestamp: at(2), message: { content: [{ type: 'tool_use', name: 'Bash' }, { type: 'tool_use', name: 'Read' }] } },
    { type: 'user', timestamp: at(2), permissionDecision: { decision: 'accept', source: 'user_temporary' }, message: { content: [{ type: 'tool_result', is_error: true }] } },
    { type: 'user', timestamp: at(3), permissionDecision: { decision: 'reject', source: 'config' }, message: { content: [{ type: 'tool_result' }] } },
    { type: 'assistant', timestamp: at(13), message: { content: [{ type: 'tool_use', name: 'Bash' }] } },
    { type: 'assistant', timestamp: at(14), isSidechain: true, message: { content: [{ type: 'tool_use', name: 'Agent' }] } }
  ]
  const rows = new Map(summarise(progress, transcript))
  const one = rows.get('01')
  assert.equal(one.prompts.length, 1)
  assert.deepEqual(one.tools, { Bash: 1, Read: 1 })
  assert.equal(one.toolErrors, 1)
  assert.equal(one.asked, 1)
  assert.equal(one.refused, 1)
  assert.deepEqual(one.checks, { passed: 1, failed: 1 })
  assert.equal(one.done, true)
  assert.deepEqual(rows.get('02').tools, { Bash: 1 })
  const report = render([...rows])
  assert.match(report, /\| 01 \| 11 \| 1 \| 2 \| 1 \| 1 \| 1 \| 1 \/ 1 \| yes \|/)
  assert.doesNotMatch(report, /abcdef|cs_test_|sam@example/)
  assert.equal(redact('a  b\nc'), 'a b c')
})

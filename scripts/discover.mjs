// Local Claude Code inventory. This sends no user prompt and never calls a catalogue tool.
// Exit 0: connected. Exit 2: the server refused the connection, usually a wrong key. Exit 1: discovery could not finish.
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import assert from 'node:assert/strict'

const key = process.env.SALABLE_API_KEY
assert.ok(/^sk_test_/.test(key ?? ''), 'Supply only the Salable Test Mode secret privately')
const root = fileURLToPath(new URL('../', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), 'report-discovery-'))
const cwd = join(dir, 'app')
const env = {
  PATH: process.env.PATH, HOME: dir, CLAUDE_CONFIG_DIR: join(dir, 'config'),
  DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', SALABLE_API_KEY: key
}
let child
let timer, closed
let refused = false
try {
  mkdirSync(cwd)
  mkdirSync(env.CLAUDE_CONFIG_DIR)
  function cli(...args) {
    return execFileSync('claude', args, { cwd, env, encoding: 'utf8', timeout: 30000, stdio: ['ignore','pipe','ignore'] })
  }
  console.log(cli('--version').trim())
  cli('plugin','marketplace','add',root)
  cli('plugin','install','salable@salable-lessons')
  const installed = JSON.parse(cli('plugin','list','--json')).filter(p => p.enabled && !p.id.endsWith('@builtin'))
  assert.deepEqual(installed.map(p => p.id), ['salable@salable-lessons'])
  console.log(installed[0].id, installed[0].version)
  child = spawn('claude', ['-p','--verbose','--input-format','stream-json','--output-format','stream-json',
    '--no-session-persistence','--permission-mode','default'], { cwd, env, stdio: ['pipe','pipe','ignore'] })
  closed = new Promise(resolve => child.once('close', resolve))
  child.stdin.on('error', () => child.kill())
  timer = setTimeout(() => child.kill('SIGKILL'), 25000)
  const lines = createInterface({ input: child.stdout })
  const ask = subtype => child.stdin.write(JSON.stringify({
    type: 'control_request', request_id: subtype, request: { subtype }
  }) + '\n')
  ask('initialize')
  let connected = false
  for await (const line of lines) {
    const event = JSON.parse(line)
    if (event.type !== 'control_response') continue
    const { request_id: request, response } = event.response
    if (request === 'initialize') {
      const commands = response.commands.map(c => c.name).filter(n => n.startsWith('salable:'))
      assert.ok(commands.includes('salable:pricing'))
      console.log('Registered commands', commands.map(n => '/' + n).join(' '))
      ask('mcp_status')
    } else if (request === 'mcp_status') {
      const servers = response.mcpServers
      assert.ok(servers.length <= 1, 'Expected only the plugin server')
      const [server] = servers
      if (server?.status === 'connected') {
        assert.equal(server.name, 'plugin:salable:salable')
        const names = server.tools.map(t => t.name).sort()
        assert.ok(names.includes('products_list'))
        console.log(server.name, names.length, 'tools')
        console.log(names.join(' '))
        connected = true
        break
      }
      if (server && server.status !== 'pending') { refused = true; throw Error('Server unavailable') }
      await new Promise(resolve => setTimeout(resolve, 500))
      if (!child.stdin.destroyed) ask('mcp_status')
    }
  }
  assert.ok(connected, 'No connection observed')
} catch {
  if (refused) {
    console.error('The Salable server did not accept the connection. Check the Test Mode key and network privately.')
    process.exitCode = 2
  } else {
    console.error('Discovery failed. Check Claude Code version, isolation, network and Test Mode configuration privately.')
    process.exitCode = 1
  }
} finally {
  clearTimeout(timer)
  if (closed) {
    // Let Claude flush its profile after stdin closes before removing it.
    child.stdin.end()
    child.stdout.resume()
    const terminate = setTimeout(() => child.kill(), 3000)
    const force = setTimeout(() => child.kill('SIGKILL'), 5000)
    await closed
    clearTimeout(terminate)
    clearTimeout(force)
  }
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 })
  } catch {
    console.warn('Could not remove the temporary discovery profile. Check local storage.')
  }
}

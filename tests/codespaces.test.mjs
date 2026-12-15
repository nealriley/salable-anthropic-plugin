import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

test('Codespaces separates image installation, workspace setup and interactive login', () => {
  const config = JSON.parse(readFileSync('.devcontainer/devcontainer.json'))
  assert.deepEqual(Object.keys(config.secrets), ['SALABLE_TEST_API_KEY'])
  assert.equal(config.postCreateCommand, 'sh scripts/install-workspace.sh')
  assert.equal(config.waitFor, 'postCreateCommand')
  assert.deepEqual(Object.keys(config.features), ['ghcr.io/devcontainers/features/github-cli:1'])
  assert.doesNotMatch(readFileSync('.devcontainer/Dockerfile','utf8'), /API_KEY|auth login/)
  const task = JSON.parse(readFileSync('.vscode/tasks.json')).tasks[0]
  assert.equal(task.runOptions.runOn, 'folderOpen')
  assert.match(task.args[1], /CODESPACES.*setup\.sh/)
})

test('a second install reuses the profile and a separate server stops setup', t => {
  if (!process.env.TEST_CLAUDE_INSTALL) return t.skip('Run through scripts/check.sh with Claude Code')
  const HOME = mkdtempSync(join(tmpdir(),'salable-profile-'))
  t.after(() => rmSync(HOME,{recursive:true,force:true}))
  const run = () => spawnSync('sh',['scripts/install-workspace.sh'], {
    encoding:'utf8', env:{HOME,PATH:process.env.PATH,DISABLE_AUTOUPDATER:'1'}
  })
  assert.equal(run().status,0)
  const again = run()
  assert.equal(again.status,0)
  assert.equal(again.stdout.trim(),'Local Salable plugin ready.')
  writeFileSync(join(HOME,'.claude.json'),JSON.stringify({mcpServers:{salable:{}}}))
  assert.match(run().stderr,/separately configured/)
})

test('discovery lets the CLI finish writing before deleting its profile', t => {
  const dir = mkdtempSync(join(tmpdir(),'salable-shutdown-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'claude'), `#!/usr/bin/env node
const fs = require('node:fs')
if (process.argv[2] === 'plugin') console.log('[{"id":"salable@salable-lessons","enabled":true}]')
if (process.argv[2] === '-p') {
  const lines = require('node:readline').createInterface({input: process.stdin})
  lines.on('line', line => {
    const request_id = JSON.parse(line).request_id
    const response = request_id === 'initialize'
      ? { commands: [{name:'salable:pricing'}] }
      : { mcpServers: [{name:'plugin:salable:salable',status:'connected',tools:[{name:'products_list'}]}] }
    console.log(JSON.stringify({type:'control_response', response:{request_id, response}}))
  })
  lines.on('close', () => setTimeout(() => {
    fs.writeFileSync(process.env.HOME+'/final-write','')
    fs.writeFileSync(__dirname+'/finished',process.env.HOME)
  },100))
}
`, {mode:0o755})
  const result = spawnSync(process.execPath,['scripts/discover.mjs'],{
    env:{PATH:dir+':'+process.env.PATH,SALABLE_API_KEY:'sk_test_fake'},timeout:10000
  })
  assert.equal(result.status,0,result.stdout.toString()+result.stderr.toString())
  const profile = readFileSync(join(dir,'finished'),'utf8').trim()
  assert.throws(() => readFileSync(join(profile,'final-write')), {code:'ENOENT'})
})

test('each Codespaces build and CI run take the latest Claude Code release', () => {
  const docker = readFileSync('.devcontainer/Dockerfile','utf8')
  assert.match(docker, /ARG CLAUDE_CHANNEL=latest/)
  assert.match(docker, /DISABLE_AUTOUPDATER=1/)
  assert.doesNotMatch(docker, /\d+\.\d+\.\d+/)
  assert.match(readFileSync('.github/workflows/checks.yml','utf8'), /claude-code@latest/)
})

// Stands in for discovery: accepts sk_test_good, cannot finish for sk_test_unchecked, refuses the rest.
function fakeDiscovery(t) {
  const dir = mkdtempSync(join(tmpdir(),'salable-keys-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  const log = join(dir,'tried')
  writeFileSync(join(dir,'node'), `#!/bin/sh
printf '%s\\n' "$SALABLE_API_KEY" >> "${log}"
echo discovery output
[ "$SALABLE_API_KEY" = sk_test_good ] && exit 0
[ "$SALABLE_API_KEY" = sk_test_unchecked ] && exit 1
exit 2
`, {mode:0o755})
  const tried = () => {
    let lines = []
    try { lines = readFileSync(log,'utf8').split('\n').filter(Boolean) } catch {}
    rmSync(log,{force:true})
    return lines
  }
  return { path: dir+':'+process.env.PATH, tried }
}

test('without a terminal setup uses only a working SALABLE_TEST_API_KEY', t => {
  const fake = fakeDiscovery(t)
  const select = env => {
    const result = spawnSync('sh',['scripts/select-key.sh'],{encoding:'utf8', input:'', env:{PATH:fake.path, ...env}})
    assert.equal(result.status,0,result.stderr)
    for (const key of Object.values(env)) assert.ok(!result.stderr.includes(key),'a key reached the terminal')
    return { key: result.stdout, tried: fake.tried(), messages: result.stderr }
  }
  let run = select({SALABLE_TEST_API_KEY:'sk_test_good'})
  assert.equal(run.key,'sk_test_good\n')
  assert.deepEqual(run.tried,['sk_test_good'])
  run = select({SALABLE_TEST_API_KEY:'sk_test_stale', SALABLE_API_KEY:'sk_test_good'})
  assert.equal(run.key,'')
  assert.deepEqual(run.tried,['sk_test_stale'])
  assert.match(run.messages,/did not accept SALABLE_TEST_API_KEY/)
  run = select({SALABLE_TEST_API_KEY:'sk_live_secret'})
  assert.deepEqual([run.key, run.tried],['',[]])
  assert.match(run.messages,/SALABLE_TEST_API_KEY is not a Salable Test Mode key/)
  run = select({SALABLE_TEST_API_KEY:'sk_test_unchecked'})
  assert.deepEqual([run.key, run.tried],['',['sk_test_unchecked']])
  assert.match(run.messages,/could not check/i)
  assert.deepEqual(select({}), {key:'', tried:[], messages:''})
})

test('on a terminal SALABLE_API_KEY and unchecked keys need confirmation', t => {
  if (spawnSync('script',['--version']).error) return t.skip('script(1) is not installed')
  const fake = fakeDiscovery(t)
  const select = (env, answers) => {
    const result = spawnSync('script',['-qec','echo "SELECTED:$(sh scripts/select-key.sh)"','/dev/null'],{
      encoding:'utf8', input:answers, env:{PATH:fake.path, ...env}
    })
    assert.equal(result.status,0,result.stdout)
    const output = result.stdout.replace(/\r/g,'')
    for (const key of Object.values(env)) {
      assert.ok(!output.replace('SELECTED:'+key,'').includes(key),'a key reached the terminal')
    }
    return { key: output.match(/SELECTED:(.*)/)[1], tried: fake.tried(), output }
  }
  let run = select({SALABLE_API_KEY:'sk_test_good'}, '\n')
  assert.deepEqual([run.key, run.tried],['sk_test_good',['sk_test_good']])
  run = select({SALABLE_API_KEY:'sk_test_good'}, 'n\n\n')
  assert.deepEqual([run.key, run.tried],['',[]])
  assert.match(run.output,/Test Mode key \(hidden/)
  run = select({SALABLE_API_KEY:'sk_live_secret'}, 'y\n\n')
  assert.deepEqual([run.key, run.tried],['',[]])
  run = select({SALABLE_TEST_API_KEY:'sk_test_unchecked'}, 'y\n')
  assert.deepEqual([run.key, run.tried],['sk_test_unchecked',['sk_test_unchecked']])
  run = select({SALABLE_TEST_API_KEY:'sk_test_unchecked'}, '\n\n')
  assert.equal(run.key,'')
  run = select({}, 'sk_test_typo\nsk_test_good\n')
  assert.deepEqual([run.key, run.tried],['sk_test_good',['sk_test_typo','sk_test_good']])
})

test('discovery distinguishes a refused key from an unfinished check', t => {
  const dir = mkdtempSync(join(tmpdir(),'salable-refused-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'claude'), `#!/usr/bin/env node
if (process.argv[2] === 'plugin') console.log('[{"id":"salable@salable-lessons","enabled":true}]')
if (process.argv[2] === '-p') require('node:readline').createInterface({input: process.stdin}).on('line', line => {
  const request_id = JSON.parse(line).request_id
  const response = request_id === 'initialize'
    ? { commands: [{name:'salable:pricing'}] }
    : { mcpServers: [{name:'plugin:salable:salable',status:'failed',tools:[]}] }
  console.log(JSON.stringify({type:'control_response', response:{request_id, response}}))
})
`, {mode:0o755})
  const result = spawnSync(process.execPath,['scripts/discover.mjs'],{
    env:{PATH:dir+':'+process.env.PATH,SALABLE_API_KEY:'sk_test_fake'},timeout:10000
  })
  assert.equal(result.status,2)
  assert.equal(spawnSync(process.execPath,['scripts/discover.mjs'],{env:{PATH:process.env.PATH}}).status,1)
})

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

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'

const read = path => readFileSync(path,'utf8')
const json = path => JSON.parse(read(path))
const root = 'plugins/salable'

test('marketplace distributes the plugin once with one environment-backed server', () => {
  const catalog = json('.claude-plugin/marketplace.json')
  const manifest = json(root + '/.claude-plugin/plugin.json')
  assert.equal(catalog.name,'salable-lessons')
  assert.equal(catalog.plugins.length,1)
  assert.equal(catalog.plugins[0].source,'./' + root)
  assert.equal(catalog.plugins[0].name,manifest.name)
  assert.equal(catalog.plugins[0].version,undefined)
  assert.equal(manifest.mcpServers,undefined)
  assert.deepEqual(json(root+'/.mcp.json'),{salable:{
    type:'http',url:'https://salable.app/api/mcp',headers:{Authorization:'Bearer ${SALABLE_API_KEY}'}
  }})
})

test('Skill names, references and permission boundaries survive packaging', () => {
  const skills = readdirSync(root+'/skills').sort()
  assert.deepEqual(skills,['access','catalogue','checkout','pricing','subscriptions','tokens','usage','webhooks'])
  const used = new Set()
  for (const skill of skills) {
    const source = read(root+'/skills/'+skill+'/SKILL.md')
    assert.equal(source.match(/^---\nname: (\S+)\ndescription: .+\n---/u)?.[1],skill)
    assert.doesNotMatch(source,/^allowed-tools:/m)
    for(const [,path] of source.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/(references\/[\w.-]+)/g)) {
      assert.ok(statSync(join(root,path)).isFile())
      used.add(path)
    }
  }
  for(const file of readdirSync(root+'/references')) assert.ok(used.has('references/'+file),file)
})

test('local Markdown links resolve and the lesson index has no gaps', () => {
  const files = ['README.md']
  for(const dir of ['docs','examples','plugins','evals']) {
    for(const rel of readdirSync(dir,{recursive:true})) {
      if (rel.endsWith('.md') && !rel.startsWith('results/')) files.push(join(dir,rel))
    }
  }
  for(const file of files) {
    for(const [,url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (url.startsWith('https://') || url.startsWith('#')) continue
      const dest = resolve(dirname(file),url.split('#')[0])
      assert.ok(dest.startsWith(process.cwd()+sep) && statSync(dest).isFile(),file+' -> '+url)
    }
  }
  for(const [i,name] of readdirSync('docs/lessons').sort().entries()) {
    assert.equal(Number(name.slice(0,2)),i+1)
    assert.ok(read('README.md').includes('(docs/lessons/'+name+')'))
  }
})

test('API map has one entry per operation and checks for known tool gaps', () => {
  const lines = read(root+'/references/api.csv').trim().split('\n').slice(1)
  const methods = lines.map(l=>l.split(',').slice(2,4).join(' '))
  assert.equal(lines.length,119)
  assert.equal(new Set(methods).size,119)
  const tools = lines.map(l=>l.split(',').at(-1)).filter(Boolean)
  assert.equal(new Set(tools).size,43)
  assert.ok(tools.includes('plans_get'))
  assert.ok(!tools.includes('prices_get'))
})

test('29 developer cases have prompts and outcome rubrics', () => {
  for(let i=1;i<=29;i++){
    const path = 'evals/D'+String(i).padStart(2,'0')
    assert.ok(read(path+'/prompt.md').includes('allowed_tools: [Skill, Read]'))
    assert.ok(read(path+'/graders/outcome.md').length > 50)
  }
})

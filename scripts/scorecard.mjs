// Emit only case names, invocation counts and aggregate scores. Keep raw transcripts private.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const result = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const { cases, partial } = result
assert.ok(!partial && cases.length, 'Incomplete comparison')
console.log('| Case | Discovery check | With plugin | Without plugin |')
console.log('| --- | --- | ---: | ---: |')
const format = score => typeof score === 'number' ? score.toFixed(2) : 'unknown'
for (const c of cases) {
  assert.match(c.name,/^[A-Za-z0-9_-]+$/)
  const arms = c.arms
  const samples = arms.with.flatMap(r => r.graders.filter(g => g.name === 'discovery'))
  const discovery = samples.length ? samples.filter(g => g.passed).length + '/' + samples.length : '—'
  const score = arm => !arms[arm]?.length || arms[arm].some(r => r.error || r.skippedPaidGraders)
    ? 'incomplete' : format(arm === 'with' ? c.aggregates.score : c.aggregates.scoreWithout)
  console.log('| ' + c.name + ' | ' + discovery + ' | ' + score('with') + ' | ' + score('without') + ' |')
}

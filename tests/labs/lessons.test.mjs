import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { PassThrough } from 'node:stream'
import { quizzes } from '../../scripts/labs/quizzes.mjs'
import { runQuiz } from '../../scripts/labs/quiz.mjs'

const dir = 'docs/labs/'
const lessons = readdirSync(dir).filter(f => /^\d\d-.+\.md$/.test(f)).sort()
const meta = source => Object.fromEntries((source.match(/^<!-- lesson ?(.*) -->\n/)?.[1] ?? '').split(' ').filter(Boolean).map(p => p.split('=')))

test('lessons are numbered without gaps, declare valid metadata and appear in the index', () => {
  assert.ok(lessons.length >= 6)
  const index = readFileSync(dir + 'README.md', 'utf8')
  for (const [i, file] of lessons.entries()) {
    const n = String(i + 1).padStart(2, '0')
    assert.equal(file.slice(0, 2), n)
    const source = readFileSync(dir + file, 'utf8')
    assert.match(source, /^<!-- lesson [^\n]*-->\n# Lesson \d\d — /, file)
    assert.match(source.split('\n')[1], new RegExp(`^# Lesson ${n} — `), file)
    assert.ok(index.includes(`](${file})`), file + ' is linked from the index')
    const m = meta(source)
    for (const key of Object.keys(m)) assert.ok(['needs', 'check', 'live', 'quiz', 'feature'].includes(key), `${file}: unknown ${key}`)
    for (const need of (m.needs ?? '').split(',').filter(Boolean)) assert.match(need, /^(key|app|billing|receiver|state:[a-z_]+)$/, file)
    for (const path of [m.check, m.live].filter(Boolean)) assert.ok(existsSync(path), `${file}: ${path} exists`)
    if (m.quiz) assert.ok(quizzes[n], `${file} has a quiz`)
    assert.match(source, /^## Check\n/m, file)
    assert.match(source, /^## What you learned\n/m, file)
  }
})

test('lessons never show a real key, ID or address', () => {
  for (const file of [...lessons, 'README.md', 'samples/pro-plan.json']) {
    const source = readFileSync(dir + file, 'utf8')
    assert.doesNotMatch(source, /sk_(test|live)_[A-Za-z0-9]{6,}|whsec_[A-Za-z0-9]|cs_test_[A-Za-z0-9]/, file)
    assert.doesNotMatch(source, /\b(prod|plan|ent|li|price|co|grp|owner)_01[A-Z0-9]{20,}/, file)
    assert.doesNotMatch(source, /test_org_[A-Za-z0-9]{10,}|app\.github\.dev\/[^\s)]*|[a-z]+-[a-z]+-[a-z0-9]{10,}-4318/, file)
  }
})

test('the sample plan is £10 a month and grants csv_export', () => {
  const plan = JSON.parse(readFileSync(dir + 'samples/pro-plan.json', 'utf8')).data
  assert.deepEqual(plan.entitlements.data.map(e => e.name), ['csv_export'])
  const price = plan.lineItems.data[0].prices.data[0]
  assert.deepEqual([price.interval, price.intervalCount], ['month', 1])
  assert.deepEqual(price.currencyOptions.data.map(c => [c.currency, c.unitAmount]), [['GBP', 1000]])
})

test('every quiz question has one right answer and an explanation', () => {
  for (const [lesson, questions] of Object.entries(quizzes)) {
    for (const q of questions) {
      assert.ok(q.options.length >= 2 && q.options.length <= 4, lesson)
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, lesson)
      assert.ok(q.why.length > 20, lesson)
      for (const index of Object.keys(q.wrong ?? {})) assert.notEqual(Number(index), q.answer, lesson)
    }
  }
})

async function answer(lesson, lines) {
  const input = new PassThrough(), output = new PassThrough()
  let text = ''
  output.on('data', chunk => { text += chunk })
  const done = runQuiz(lesson, input, output)
  input.end(lines.join('\n') + '\n')
  return { ok: await done, text }
}

test('the quiz explains wrong answers, accepts the right one and reports the score', async () => {
  const right = quizzes['01'].map(q => String.fromCharCode(97 + q.answer))
  const first = quizzes['01'][0]
  const wrong = String.fromCharCode(97 + (first.answer === 0 ? 1 : 0))
  const result = await answer('01', ['z', wrong, ...right])
  assert.equal(result.ok, true)
  assert.match(result.text, /Type a letter/)
  assert.match(result.text, /Not quite\. .+ Try again\./)
  assert.match(result.text, new RegExp(`Done: ${right.length - 1} of ${right.length} right first time`))
  assert.equal((await answer('01', ['a'])).ok, false, 'stopping early is not a pass')
})

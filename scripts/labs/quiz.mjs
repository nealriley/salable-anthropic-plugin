// Short self-checks for the Use Salable lessons: node scripts/labs/quiz.mjs NN
// Each question is asked until it is answered correctly, and every answer is explained.
import { createInterface } from 'node:readline/promises'
import { pathToFileURL } from 'node:url'
import { quizzes } from './quizzes.mjs'

export async function runQuiz(lesson, input = process.stdin, output = process.stdout) {
  const questions = quizzes[lesson]
  if (!questions) throw Error(`Lesson ${lesson} has no quiz`)
  const rl = createInterface({ input, output, terminal: false })
  const lines = rl[Symbol.asyncIterator]()
  let firstTime = 0
  try {
    for (const [i, q] of questions.entries()) {
      output.write(`\n${i + 1}. ${q.question}\n`)
      q.options.forEach((option, j) => output.write(`   ${String.fromCharCode(97 + j)}) ${option}\n`))
      for (let attempt = 1; ; attempt++) {
        output.write('Your answer: ')
        const { value, done } = await lines.next()
        if (done) { output.write('\nQuiz stopped.\n'); return false }
        const choice = value.trim().toLowerCase().charCodeAt(0) - 97
        if (!(choice >= 0 && choice < q.options.length)) { output.write(`Type a letter from a to ${String.fromCharCode(96 + q.options.length)}.\n`); attempt--; continue }
        if (choice === q.answer) {
          if (attempt === 1) firstTime++
          output.write(`Right. ${q.why}\n`)
          break
        }
        output.write(`Not quite. ${q.wrong?.[choice] ?? 'Look again at the lesson.'} Try again.\n`)
      }
    }
    output.write(`\nDone: ${firstTime} of ${questions.length} right first time.\n`)
    return true
  } finally {
    rl.close()
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const lesson = String(process.argv[2] ?? '').padStart(2, '0')
  runQuiz(lesson).then(ok => process.exit(ok ? 0 : 1), error => { console.error(error.message); process.exit(2) })
}

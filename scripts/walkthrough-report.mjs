// Summarise a lesson walkthrough from the lesson progress log and the local Claude session transcript.
//   node scripts/walkthrough-report.mjs --start   mark the start of a walkthrough
//   node scripts/walkthrough-report.mjs           report on everything since the last start
// Prints counts, tool names and short prompt openings with keys, links and emails removed.
// The transcript itself stays on this machine. Never commit it.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export function redact(text) {
  return String(text)
    .replace(/sk_(test|live)_[A-Za-z0-9]+/g, 'sk_$1_***')
    .replace(/whsec_[A-Za-z0-9+/=]+/g, 'whsec_***')
    .replace(/https?:\/\/\S+/g, '[link]')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\s+/g, ' ')
    .trim()
}

const readLines = file => readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap(line => {
  try { return [JSON.parse(line)] } catch { return [] }
})

const promptText = entry => {
  const content = entry.message?.content
  if (typeof content === 'string') return content
  if (Array.isArray(content) && content.every(part => part.type === 'text')) return content.map(part => part.text).join(' ')
}

// progress: lesson events; transcript: Claude Code JSONL entries. Both may span several sessions.
export function summarise(progress, transcript, since) {
  const after = item => !since || Date.parse(item.at ?? item.timestamp) >= since
  const events = progress.filter(after)
  const starts = events.filter(e => e.event === 'start').map(e => ({ lesson: e.lesson, at: Date.parse(e.at) }))
  const lessonAt = time => {
    let current = 'before any lesson'
    for (const start of starts) if (start.at <= time) current = start.lesson
    return current
  }
  const lessons = new Map()
  const bucket = name => {
    if (!lessons.has(name)) lessons.set(name, { first: Infinity, last: -Infinity, prompts: [], tools: {}, toolErrors: 0, asked: 0, refused: 0, checks: { passed: 0, failed: 0 }, done: false })
    return lessons.get(name)
  }
  for (const entry of transcript.filter(after)) {
    if (!entry.timestamp || entry.isSidechain) continue
    const time = Date.parse(entry.timestamp)
    const b = bucket(lessonAt(time))
    b.first = Math.min(b.first, time)
    b.last = Math.max(b.last, time)
    if (entry.type === 'user') {
      const text = promptText(entry)
      if (text && !text.startsWith('<')) b.prompts.push(redact(text).slice(0, 100))
      for (const part of Array.isArray(entry.message?.content) ? entry.message.content : []) {
        if (part.type === 'tool_result' && part.is_error) b.toolErrors++
      }
      const decision = entry.permissionDecision
      if (decision?.source?.startsWith('user')) b.asked++
      if (decision?.decision === 'reject') b.refused++
    }
    if (entry.type === 'assistant') {
      for (const part of entry.message?.content ?? []) {
        if (part.type === 'tool_use') b.tools[part.name] = (b.tools[part.name] ?? 0) + 1
      }
    }
  }
  for (const e of events) {
    const b = bucket(e.lesson)
    const time = Date.parse(e.at)
    b.first = Math.min(b.first, time)
    b.last = Math.max(b.last, time)
    if (e.event === 'check') b.checks[e.ok ? 'passed' : 'failed']++
    if (e.event === 'done') b.done = true
  }
  return [...lessons].sort(([a], [b]) => a.localeCompare(b))
}

export function render(rows, header = {}) {
  const minutes = b => Number.isFinite(b.first) ? Math.max(0, Math.round((b.last - b.first) / 60000)) : 0
  const out = ['# Walkthrough report', '']
  if (header.started) out.push(`Started ${header.started}${header.version ? ` · Claude Code ${header.version}` : ''}`, '')
  out.push('| Lesson | Minutes | Prompts | Tool calls | Tool errors | Permission prompts | Refused | Checks passed / failed | Done |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
  for (const [name, b] of rows) {
    const calls = Object.values(b.tools).reduce((a, c) => a + c, 0)
    out.push(`| ${name} | ${minutes(b)} | ${b.prompts.length} | ${calls} | ${b.toolErrors} | ${b.asked} | ${b.refused} | ${b.checks.passed} / ${b.checks.failed} | ${b.done ? 'yes' : ''} |`)
  }
  for (const [name, b] of rows) {
    out.push('', `## ${name}`, '')
    const tools = Object.entries(b.tools).sort((x, y) => y[1] - x[1]).map(([t, c]) => `${t} ×${c}`).join(', ')
    out.push(`Tools: ${tools || 'none'}`)
    if (b.prompts.length) out.push('', 'Prompts:', ...b.prompts.map(p => `- ${p}`))
  }
  return out.join('\n') + '\n'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const config = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude-salable-lessons')
  const progressFile = join(config, 'lessons', 'progress.jsonl')
  const progress = existsSync(progressFile) ? readLines(progressFile) : []
  if (process.argv[2] === '--start') {
    let version = ''
    try { version = execFileSync('claude', ['--version'], { encoding: 'utf8' }).split(' ')[0] } catch {}
    mkdirSync(join(config, 'lessons'), { recursive: true })
    appendFileSync(progressFile, JSON.stringify({ at: new Date().toISOString(), lesson: 'walkthrough', event: 'walkthrough-start', detail: version }) + '\n')
    console.log('Walkthrough started. Run this script without --start for the report.')
  } else {
    const start = progress.filter(e => e.event === 'walkthrough-start').at(-1)
    const since = start ? Date.parse(start.at) : undefined
    const projects = join(config, 'projects', realpathSync(process.cwd()).replace(/[^A-Za-z0-9]/g, '-'))
    const transcript = existsSync(projects)
      ? readdirSync(projects).filter(f => f.endsWith('.jsonl')).map(f => join(projects, f))
          .filter(f => !since || statSync(f).mtimeMs >= since).flatMap(readLines)
      : []
    process.stdout.write(render(summarise(progress.filter(e => e.event !== 'walkthrough-start'), transcript, since), { started: start?.at, version: start?.detail }))
  }
}

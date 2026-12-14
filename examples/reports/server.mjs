import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const csv = 'month,orders\nJanuary,12\nFebruary,19\n'
const report = '<h1>Monthly orders</h1><p>January 12 · February 19</p><a href="/export.csv">Export CSV</a>'

function authenticate(header, accounts) {
  if (!header?.startsWith('Basic ')) return
  const value = Buffer.from(header.slice(6), 'base64')
  for (const [user, password] of accounts) {
    const expected = Buffer.from(user + ':' + password)
    if (expected.length === value.length && timingSafeEqual(value, expected)) return user
  }
}

export function reports({ REPORT_A_PASSWORD: a, REPORT_B_PASSWORD: b } = {}) {
  if (!a || !b || a === b) throw Error('Set two distinct disposable passwords')
  const accounts = [['alex_demo', a], ['sam_demo', b]]
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const user = authenticate(req.headers.authorization, accounts)
    if (!user) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Local reporting demo"' })
      return res.end()
    }
    const path = req.url.split('?')[0]
    if (req.method === 'GET' && path === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(report)
    }
    if (req.method === 'GET' && path === '/export.csv') {
      res.writeHead(200, { 'Content-Type': 'text/csv' })
      return res.end(csv)
    }
    res.writeHead(404).end()
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  reports(process.env).listen(4318, '127.0.0.1', () => console.log('Local demo at http://127.0.0.1:4318'))
}

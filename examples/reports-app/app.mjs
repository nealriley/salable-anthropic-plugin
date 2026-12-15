// The Reports app: a free monthly report behind sign-up and login.
// Later lessons pass Salable features in through `billing`. Without it, the CSV export is free.
import { normaliseEmail, sessionStore, userStore, MIN_PASSWORD } from './auth.mjs'

export const report = { title: 'Monthly orders', rows: [['January', 12], ['February', 19], ['March', 23]] }
const csv = () => 'month,orders\n' + report.rows.map(r => r.join(',')).join('\n') + '\n'

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const style = `body{font:16px/1.5 system-ui,sans-serif;max-width:42rem;margin:2rem auto;padding:0 1rem;color:#1f2328}
header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #d0d7de;margin-bottom:1rem}
table{border-collapse:collapse}td,th{padding:.25rem 1rem;border-bottom:1px solid #d0d7de;text-align:left}
form.stack{display:grid;gap:.5rem;max-width:20rem}input{padding:.4rem;font:inherit}button{padding:.4rem .8rem;font:inherit;cursor:pointer}
.error{color:#cf222e}.note{color:#57606a;font-size:.9rem}form.inline{display:inline}`

// The address people use in the browser. Stripe returns here, so it must be reachable from their browser.
export function appOrigin(env = process.env, port = 4318) {
  if (env.APP_ORIGIN) return new URL(env.APP_ORIGIN).origin
  if (env.CODESPACE_NAME && env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) {
    return `https://${env.CODESPACE_NAME}-${port}.${env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`
  }
  return `http://127.0.0.1:${port}`
}

function page(title, body, user) {
  const nav = user
    ? `<span>${escape(user.name)}</span> <form class="inline" method="post" action="/logout"><button>Log out</button></form>`
    : '<a href="/login">Log in</a> · <a href="/signup">Sign up</a>'
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${escape(title)} · Reports</title><link rel="stylesheet" href="/style.css"></head>
<body><header><h2><a href="/">Reports</a></h2><nav>${nav}</nav></header>${body}</body></html>`
}

function form(kind, { error = '', email = '', name = '' } = {}) {
  const signup = kind === 'signup'
  return `<h1>${signup ? 'Create an account' : 'Log in'}</h1>${error ? `<p class="error" role="alert">${escape(error)}</p>` : ''}
<form class="stack" method="post" action="/${kind}">
${signup ? `<label>Name <input name="name" autocomplete="name" required value="${escape(name)}"></label>` : ''}
<label>Email <input name="email" type="email" autocomplete="email" required value="${escape(email)}"></label>
<label>Password <input name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required${signup ? ` minlength="${MIN_PASSWORD}"` : ''}></label>
<button>${signup ? 'Sign up' : 'Log in'}</button></form>
<p class="note">${signup ? 'Already have an account? <a href="/login">Log in</a>' : 'New here? <a href="/signup">Create an account</a>'}</p>`
}

function readForm(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', chunk => {
      size += chunk.length
      if (size > limit) { reject(Object.assign(Error('Form too large'), { status: 413 })); req.destroy() } else chunks.push(chunk)
    })
    req.on('end', () => resolve(new URLSearchParams(Buffer.concat(chunks).toString('utf8'))))
    req.on('error', reject)
  })
}

const cookies = header => Object.fromEntries((header ?? '').split(';').map(part => {
  const at = part.indexOf('=')
  return at < 0 ? [] : [part.slice(0, at).trim(), decodeURIComponent(part.slice(at + 1).trim())]
}).filter(pair => pair.length))

// options.billing, when present, decides who may export. Later lessons supply it.
// alsoAccept: origins a trusted proxy substitutes for ours. The Codespaces proxy rewrites the
// app's own origin to http://localhost:PORT but passes any other site's origin through unchanged.
export function proxyOrigins(env = process.env, port = 4318) {
  return env.CODESPACES === 'true' && !env.APP_ORIGIN ? [`http://localhost:${port}`] : []
}

export function createApp({ origin = appOrigin(), alsoAccept = [], users = userStore(), sessions = sessionStore(), billing } = {}) {
  const accepted = new Set([origin, ...alsoAccept])
  const secure = origin.startsWith('https://')
  const cookieName = secure ? '__Host-session' : 'session'
  const sessionCookie = (value, maxAge) =>
    `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`

  return async function handle(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'same-origin')
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; form-action 'self' https://checkout.stripe.com https://billing.stripe.com; frame-ancestors 'none'; base-uri 'none'")
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers })
      res.end(body)
    }
    const redirect = (to, headers = {}) => { res.writeHead(303, { Location: to, ...headers }); res.end() }
    const path = new URL(req.url, origin).pathname

    const sid = cookies(req.headers.cookie)[cookieName]
    const userId = sessions.userId(sid)
    const user = userId && users.byId(userId)

    if (req.method === 'POST') {
      // Forms may only be posted from this app. Browsers always send Origin on a cross-site POST.
      if (!accepted.has(req.headers.origin) || req.headers['sec-fetch-site'] === 'cross-site') return send(403, page('Refused', '<h1>Refused</h1><p>This form must be sent from the Reports app.</p>'))
    }

    try {
      if (req.method === 'GET' && path === '/style.css') {
        res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' })
        return res.end(style)
      }
      if (req.method === 'GET' && path === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: true, origin, billing: Boolean(billing) }))
      }
      if (req.method === 'GET' && (path === '/signup' || path === '/login')) {
        if (user) return redirect('/')
        return send(200, page(path === '/signup' ? 'Sign up' : 'Log in', form(path.slice(1))))
      }
      if (req.method === 'POST' && path === '/signup') {
        const fields = await readForm(req)
        const result = await users.create({ name: fields.get('name'), email: fields.get('email'), password: fields.get('password') })
        if (result.error) return send(400, page('Sign up', form('signup', { error: result.error, email: fields.get('email') ?? '', name: fields.get('name') ?? '' })))
        if (sid) sessions.destroy(sid)
        return redirect('/', { 'Set-Cookie': sessionCookie(sessions.create(result.user.id), 28800) })
      }
      if (req.method === 'POST' && path === '/login') {
        const fields = await readForm(req)
        const result = await users.verify(fields.get('email'), fields.get('password'))
        if (result.error) return send(401, page('Log in', form('login', { error: result.error, email: normaliseEmail(fields.get('email')) ?? '' })))
        if (sid) sessions.destroy(sid)
        return redirect('/', { 'Set-Cookie': sessionCookie(sessions.create(result.user.id), 28800) })
      }
      if (req.method === 'POST' && path === '/logout') {
        if (sid) sessions.destroy(sid)
        return redirect('/login', { 'Set-Cookie': sessionCookie('', 0) })
      }

      // Everything below needs a signed-in user.
      if (!user) {
        if (req.method === 'GET' && path === '/') {
          return send(200, page('Welcome', '<h1>Monthly reports</h1><p>Sign up to read the monthly report.</p><p><a href="/signup">Create an account</a> or <a href="/login">log in</a>.</p>'))
        }
        return redirect('/login')
      }
      if (req.method === 'GET' && path === '/') {
        const rows = report.rows.map(([month, orders]) => `<tr><td>${month}</td><td>${orders}</td></tr>`).join('')
        const extra = billing?.home ? await billing.home(user) : ''
        return send(200, page(report.title, `<h1>${report.title}</h1><table><tr><th>Month</th><th>Orders</th></tr>${rows}</table>
<p><a href="/export.csv">Export CSV</a></p>${extra}`, user))
      }
      if (req.method === 'GET' && path === '/export.csv') {
        // The decision is made here, on the server, for the signed-in user. Hiding the link is not enough.
        let allowed
        if (billing) {
          try { allowed = await billing.canExport(user) } catch { return send(503, page('Unavailable', '<h1>Access could not be confirmed</h1><p>Try again shortly.</p>', user)) }
          if (!allowed) return send(403, page('Pro required', '<h1>CSV export needs Pro</h1><p>You can still read the report.</p>', user))
        }
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="monthly-orders.csv"' })
        res.end(csv())
        // Lesson 13: count the export after it has been delivered. Billing never holds up the download.
        try { await billing?.exported?.(user, allowed) } catch (error) { console.error('Usage:', error.message) }
        return
      }
      if (billing?.route) {
        const handled = await billing.route({ req, res, path, user, readForm, send, redirect, page: (t, b) => page(t, b, user) })
        if (handled !== false) return
      }
      return send(404, page('Not found', '<h1>Not found</h1>', user))
    } catch (error) {
      if (error.status === 413) return send(413, page('Too large', '<h1>That form was too large</h1>'))
      console.error('Request failed:', error.message)
      return send(500, page('Error', '<h1>Something went wrong</h1>'))
    }
  }
}

// A small client for the Salable REST API, used only on the server.
// The secret key never reaches the browser, logs or error messages.

export class SalableUnavailable extends Error {}

export function salableClient({ key, send = fetch, base = 'https://salable.app', timeout = 10000 }) {
  if (!/^sk_test_./.test(key ?? '')) throw Error('The Reports course uses a Salable Test Mode secret key (sk_test_)')
  async function request(method, path, { query, body, idempotencyKey } = {}) {
    const url = new URL(path, base)
    for (const [name, value] of Object.entries(query ?? {})) if (value !== undefined && value !== null) url.searchParams.set(name, value)
    const headers = { Authorization: 'Bearer ' + key, Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    // The same key on a retry tells Salable it is the same request, so it happens once.
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
    let response
    try {
      response = await send(url, { method, headers, redirect: 'error', signal: AbortSignal.timeout(timeout), body: body === undefined ? undefined : JSON.stringify(body) })
    } catch {
      throw new SalableUnavailable(`${method} ${url.pathname} did not answer`)
    }
    const text = await response.text()
    let parsed = null
    if (text) { try { parsed = JSON.parse(text) } catch { parsed = text } }
    // replayed: Salable recognised the Idempotency-Key and did not do the work again.
    return { status: response.status, body: parsed, ...(response.headers.get('idempotent-replayed') === 'true' && { replayed: true }) }
  }
  return {
    request,
    get: (path, query) => request('GET', path, { query }),
    post: (path, body, options) => request('POST', path, { body, ...options }),
    put: (path, body, options) => request('PUT', path, { body, ...options })
  }
}

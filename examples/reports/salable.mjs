const home = 'http://127.0.0.1:4318/'
export function billing({ SALABLE_API_KEY: key, SALABLE_PLAN_ID: planId }, send = fetch) {
  if (!key?.startsWith('sk_test_') || !planId?.startsWith('plan_')) throw Error('Test Mode configuration required')
  const request = (path, init = {}) => send('https://salable.app/api/' + path, {
    ...init, redirect: 'error', signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, ...init.headers }
  })
  return {
    async canExport(user, owner = user) {
      const query = new URLSearchParams({ granteeId: user, owner })
      const result = await request('entitlements/check?' + query)
      if (result.status === 404) return false
      if (!result.ok) throw Error('Access check unavailable')
      const { data } = await result.json()
      if (!Array.isArray(data?.entitlements)) throw Error('Invalid access check')
      // Use a fresh server response on every request, including the provider's grace policy.
      return data.entitlements.some(grant =>
        grant.type === 'entitlement' && grant.value === 'csv_export' &&
        (grant.expiryDate === null || (typeof grant.expiryDate === 'string' && Number.isFinite(Date.parse(grant.expiryDate)))))
    },
    async checkout(user) {
      const response = await request('checkout', {
        method: 'POST',
        body: JSON.stringify({
          planId, owner: user, grantee: user, currency: 'GBP', interval: 'month', intervalCount: 1,
          successUrl: home + '?return=success', cancelUrl: home + '?return=cancel'
        })
      })
      if (!response.ok) throw Error('Checkout unavailable')
      const location = new URL((await response.json()).data.url)
      if (location.origin !== 'https://checkout.stripe.com' || location.username || location.password ||
          !/^\/[cg]\/pay\/cs_test_[A-Za-z0-9]+\/?$/.test(location.pathname)) {
        throw Error('Expected a Stripe test checkout')
      }
      return location.href
    }
  }
}

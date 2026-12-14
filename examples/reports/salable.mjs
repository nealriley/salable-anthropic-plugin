const home = 'http://127.0.0.1:4318/'
export function billing({ SALABLE_API_KEY: key, SALABLE_PLAN_ID: planId }, send = fetch) {
  if (!key?.startsWith('sk_test_') || !planId?.startsWith('plan_')) throw Error('Test Mode configuration required')
  const request = (path, init = {}) => send('https://salable.app/api/' + path, {
    ...init, redirect: 'error', signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, ...init.headers }
  })
  return {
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
      if (location.origin !== 'https://checkout.stripe.com' || !location.pathname.startsWith('/c/pay/cs_test_')) {
        throw Error('Expected a Stripe test checkout')
      }
      return location.href
    }
  }
}

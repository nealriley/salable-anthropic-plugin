// Prepare requests for a reviewed paid subscription. IDs come from the server's own lookup.
export function subscriptionAction({ id, owner, planId }, payer, action) {
  if (!payer || payer !== owner || !id || !planId) throw Error('Check subscription ownership')
  const path = '/api/subscriptions/' + encodeURIComponent(id)
  switch (action.type) {
    case 'replace': {
      const { newPlanId, proration } = action
      if (!newPlanId || newPlanId === planId) throw Error('Choose a different plan')
      if (!['none','create_prorations','always_invoice'].includes(proration)) throw Error('Choose proration')
      return { method:'PUT', path:path+'/items', body:{items:[{action:'replace',planId,newPlanId}],proration} }
    }
    case 'portal':
      return { method:'POST', path:path+'/portal', body:{features:{paymentMethodUpdate:{enabled:true}}} }
    case 'end-at-renewal':
      return { method:'PUT', path:path+'/auto-renew?status=disable' }
    case 'cancel-now':
      if (typeof action.prorate !== 'boolean') throw Error('Review refund policy')
      return { method:'POST', path:path+'/cancel', body:{prorate:action.prorate} }
    default:
      throw Error('Clarify the requested change')
  }
}

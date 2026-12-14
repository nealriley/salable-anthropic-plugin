import { eventRequest } from './usage.mjs'

// Call with a server-owned job after authorising the feature and choosing a hard cap.
export async function debitExport({ owner, jobId, amount }, send) {
  if (!Number.isSafeInteger(amount) || amount < 1) throw Error('Invalid cost')
  const payload = eventRequest('/api/tokens/consume',jobId,{owner,token:'export_credits',amount})
  const result = await send(payload)
  if (result.status === 422) return 'insufficient'
  if (result.status === 409) return 'reconcile'
  if (result.status !== 204) throw Error('Debit unconfirmed')
  return result.headers.get('Idempotent-Replayed') === 'true' ? 'check-fulfilment' : 'debited'
}

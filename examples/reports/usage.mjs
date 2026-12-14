import { createHash } from 'node:crypto'

// jobId must be stable and unique within the owner, allocated by the application.
export function eventRequest(path, jobId, body) {
  if (!jobId || !body.owner) throw Error('Missing durable identity')
  const key = createHash('sha256').update(JSON.stringify([path,body.owner,jobId])).digest('hex')
  return { path, method:'POST', headers:{'Idempotency-Key':key}, body }
}

export function completedExports({ owner, jobId, count }) {
  if (!Number.isSafeInteger(count) || count < 1) throw Error('Check export count')
  return eventRequest('/api/usage/record',jobId,{owner,meterSlug:'exports',increment:count})
}

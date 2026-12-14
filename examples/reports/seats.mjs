// Illustrative server-side preparation only. The API is authoritative at apply time.
export function membershipChange({ groupId, owner, adminOf, roster, complete, limit }, change) {
  if (!owner || !adminOf.includes(owner) || !groupId?.startsWith('grp_')) throw Error('Wrong workspace')
  if (!complete || !Number.isInteger(limit) || limit < 1) throw Error('Refresh roster and seat limit')
  const members = new Set(roster)
  if (members.size !== roster.length || members.size > limit) throw Error('Check roster')
  const {type,granteeId,newGranteeId} = change
  if (!['add','remove','replace'].includes(type)) throw Error('Unsupported action')
  if (!granteeId || granteeId.includes('@')) throw Error('Use an external ID')
  if (type !== 'add' && !members.delete(granteeId)) throw Error('Missing member')
  if (type !== 'remove') {
    const incoming = type === 'replace' ? newGranteeId : granteeId
    if (!incoming || incoming.includes('@') || members.has(incoming) || roster.includes(incoming)) {
      throw Error('Invalid incoming member')
    }
    if (members.size >= limit) throw Error('No spare seats')
    members.add(incoming)
  }
  return {
    method:'POST', path:'/api/groups/' + encodeURIComponent(groupId) + '/grantees',
    body:[{type,granteeId,...(type === 'replace' ? {newGranteeId} : {})}],
    expectedMembers:[...members]
  }
}

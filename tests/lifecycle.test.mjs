import test from 'node:test'
import assert from 'node:assert/strict'
import { membershipChange } from '../examples/reports/seats.mjs'

test('a replacement at capacity never needs a sixth seat', () => {
  const group = {groupId:'grp_demo',owner:'team',adminOf:['team'],complete:true,
    roster:['a','b','c','d','e'],limit:5}
  const add = {type:'add',granteeId:'f'}
  assert.throws(() => membershipChange(group,add), /No spare/)
  assert.throws(() => membershipChange({...group,owner:'other'},add), /Wrong workspace/)
  assert.throws(() => membershipChange({...group,complete:false},add), /Refresh/)
  const replace = {type:'replace',granteeId:'e',newGranteeId:'f'}
  const edit = membershipChange(group,replace)
  assert.deepEqual(edit.body,[replace])
  assert.deepEqual(edit.expectedMembers,['a','b','c','d','f'])
  const fewer = membershipChange(group,{type:'remove',granteeId:'e'}).expectedMembers
  assert.deepEqual(membershipChange({...group,roster:fewer},add).expectedMembers,edit.expectedMembers)
})

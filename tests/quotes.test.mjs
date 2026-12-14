import test from 'node:test'
import assert from 'node:assert/strict'

// Illustrative quotes in pence. These do not simulate Stripe, tax or proration.
test('five named editors can mean two very different invoices', () => {
  const perSeat = (people, rate) => people * rate
  const pack = people => {
    if (people > 5) throw new RangeError('capacity')
    return 4900
  }
  assert.equal(pack(1), 4900)
  assert.equal(pack(5), 4900)
  assert.throws(() => pack(6), RangeError)
  assert.equal(perSeat(5, 4900), 24500)
})

test('only completed exports above the allowance incur charges', () => {
  const graduated = count => Math.max(0, count - 1000) * 2
  assert.deepEqual([999,1000,1001,1250].map(graduated), [0,0,2,500])
})

test('purchased packs and allowance per pack have independent quantities', () => {
  const topUp = (balance, packs, units) => balance + packs * units
  assert.equal(topUp(37, 2, 500), 1037)
  assert.equal(topUp(0, 2, 500), 1000)
})

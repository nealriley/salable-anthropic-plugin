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

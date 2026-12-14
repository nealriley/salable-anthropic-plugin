import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const guide = readFileSync('plugins/salable/references/provision.md','utf8')
const offer = JSON.parse(guide.split('```json')[1].split('```')[0])

test('provision example expresses the reviewed commercial promise', () => {
  assert.equal(offer.productId, '<product ID>')
  assert.deepEqual(offer.entitlements,['<csv_export ID>'])
  assert.equal(offer.name,'Pro')
  assert.equal(offer.lineItems.length,1)
  const [item] = offer.lineItems
  assert.deepEqual([item.priceType,item.billingScheme,item.minQuantity,item.maxQuantity],['flat_rate','per_unit',1,1])
  assert.deepEqual(item.prices,[{defaultCurrency:'GBP',interval:'month',intervalCount:1,
    currencyOptions:[{currency:'GBP',unitAmount:10}]}])
  assert.equal(offer.trialPeriodDays,null)
  assert.equal(offer.isPerpetual,false)
})

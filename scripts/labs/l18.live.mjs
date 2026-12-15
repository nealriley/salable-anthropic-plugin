// Lesson 18: the example's product was imported, and its price reads back as written in the YAML.
import { fail, finish, pass, salable } from './live.mjs'

const products = (await salable('/api/products?search=Music%20Streaming&expand=plans')).body?.data ?? []
if (!products.length) { fail('Music Streaming is not in your workspace', 'Import it, run this check, then remove it'); finish() }
pass('Music Streaming is imported')
const plan = (products[0].plans?.data ?? products[0].plans ?? [])[0]
if (!plan) { fail('It has no plan'); finish() }
const full = (await salable(`/api/plans/${plan.id}?expand=lineItems,entitlements`)).body?.data
const option = full?.lineItems?.data?.[0]?.prices?.data?.[0]?.currencyOptions?.data?.[0]
option?.unitAmount === 2000 ? pass(`${plan.name}: ${option.currency} 2000, that is $20.00, in cents as the YAML wrote it`) : fail(`Unexpected price: ${JSON.stringify(option)}`)
full?.entitlements?.data?.some(e => e.name === 'ad_free_listening') ? pass('It grants ad_free_listening') : fail('ad_free_listening is missing')
pass('When you are done: node scripts/labs/import-example.mjs --remove')
finish()

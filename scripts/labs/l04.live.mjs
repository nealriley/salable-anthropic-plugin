// Lesson 04: the key works, and responses have the shape the lesson describes.
import { fail, finish, pass, salable } from './live.mjs'

const products = await salable('/api/products?limit=1')
if (products.status === 200) pass('Your key reads this Test Mode workspace')
else fail(`Products answered ${products.status}`, products.status === 401 ? 'The key was refused. Check that it is the Test Mode secret key.' : undefined)
const body = products.body
if (body?.type === 'list' && Array.isArray(body.data) && 'hasMore' in body && 'nextCursor' in body) pass('A list has type, data, hasMore and nextCursor')
else if (products.status === 200) fail('The list did not have the expected shape. The API may have changed.')
if (products.headers.get('x-ratelimit-limit')) pass('Rate limit: ' + products.headers.get('x-ratelimit-limit') + ' requests per window')
const total = body?.data?.length ? (body.hasMore ? 'more than one product' : 'one product') : 'no products yet (that is fine)'
pass('This workspace has ' + total)
finish()

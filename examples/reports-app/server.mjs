// Start the Reports app: node examples/reports-app/server.mjs
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { appOrigin, createApp, proxyOrigins } from './app.mjs'
import { userStore } from './auth.mjs'

const port = Number(process.env.PORT ?? 4318)
const origin = appOrigin(process.env, port)
const users = userStore(fileURLToPath(new URL('.data/users.json', import.meta.url)))
const server = createServer(createApp({ origin, alsoAccept: proxyOrigins(process.env, port), users }))
server.listen(port, '127.0.0.1', () => {
  console.log(`Reports is running. Open ${origin}`)
  if (process.env.CODESPACES === 'true') console.log('In Codespaces, keep port ' + port + ' private: only you can open it.')
})

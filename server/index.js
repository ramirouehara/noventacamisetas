// Catalog service: the only place that holds the CRM token. The page calls GET /catalogo.
// Run it with `npm run server` (reads server/.env).
import { createServer } from 'node:http'
import { atenderCatalogo } from './catalogo.handler.js'

const { CRM_URL, CRM_TOKEN, ORIGEN_PERMITIDO, PORT = '8788' } = process.env

for (const [nombre, valor] of Object.entries({ CRM_URL, CRM_TOKEN, ORIGEN_PERMITIDO })) {
  if (!valor) throw new Error(`Missing ${nombre} in server/.env`)
}

const cors = {
  'Access-Control-Allow-Origin': ORIGEN_PERMITIDO,
  'Access-Control-Allow-Methods': 'GET',
  Vary: 'Origin',
}

createServer(async (req, res) => {
  if (req.url !== '/catalogo') {
    res.writeHead(404, cors).end()
    return
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors).end()
    return
  }

  const { status, body } = await atenderCatalogo({ metodo: req.method, fetch, crmUrl: CRM_URL, crmToken: CRM_TOKEN })
  res
    .writeHead(status, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    .end(JSON.stringify(body))
}).listen(Number(PORT), () => console.log(`Catalog service on port ${PORT}`))

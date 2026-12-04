import { createMuseumHttp } from './http.js'

const host = process.env.MCP_HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3001)
const publicOrigin = process.env.MCP_PUBLIC_ORIGIN || ''
const token = process.env.MCP_HTTP_TOKEN?.trim() || ''
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT invalide.')
if (host !== '127.0.0.1' && !publicOrigin) {
  throw new Error('MCP_PUBLIC_ORIGIN et MCP_HTTP_TOKEN sont obligatoires hors de la boucle locale.')
}
const { http, shutdown } = createMuseumHttp({ token, publicOrigin })
http.listen(port, host, () => {
  console.log('MCP Streamable HTTP prêt sur ' + (publicOrigin || 'http://' + host + ':' + port) + '/mcp')
})
process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)

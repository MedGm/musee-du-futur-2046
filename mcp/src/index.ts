#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createMuseumServer } from './museum.js'

const server = createMuseumServer()
await server.connect(new StdioServerTransport())
console.error('[musee-du-futur] serveur MCP prêt sur stdio')

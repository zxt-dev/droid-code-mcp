#!/usr/bin/env node
import { randomUUID } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerTools } from './tools.js';

function build() {
  const server = new McpServer({ name: 'droid-code', version: '0.1.0' });
  registerTools(server);
  return server;
}

const args = process.argv.slice(2);
if (args.includes('--http')) {
  const { default: express } = await import('express');
  const { StreamableHTTPServerTransport } = await import('@modelcontextprotocol/sdk/server/streamableHttp.js');
  const port = Number(process.env.PORT || args[args.indexOf('--http') + 1] || 8787) || 8787;
  const token = process.env.DROID_CODE_TOKEN || randomUUID().replace(/-/g, '');
  const path = '/mcp/' + token;
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.post(path, async (req, res) => {
    const server = build();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => { transport.close(); server.close(); });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });
  app.get(path, (req, res) => res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null }));
  app.get('/health', (req, res) => res.send('ok'));
  app.listen(port, () => {
    console.error('Droid Code MCP is listening on port ' + port);
    console.error('Connector path (keep it secret): ' + path);
  });
} else {
  await build().connect(new StdioServerTransport());
}

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = process.argv[2];
(async () => {
  const c = new Client({ name: 'check', version: '1.0.0' });
  await c.connect(new StreamableHTTPClientTransport(new URL(url)));
  const r = await c.callTool({ name: 'run_code', arguments: { language: 'lua', code: 'print("hosted", 6*7)' } });
  console.log('RUN ' + r.content.map(x => x.text).join(' ').replace(/\s+/g, ' ').slice(0, 100));
  await c.close();
  const bad = await fetch(url.replace(/\/mcp\/.*/, '/mcp/wrong-token'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  console.log('WRONG TOKEN STATUS ' + bad.status);
  const h = await fetch(url.replace(/\/mcp\/.*/, '/health'));
  console.log('HEALTH ' + h.status);
})().catch(e => { console.log('CRASH ' + String((e && e.message) || e).slice(0, 300)); });

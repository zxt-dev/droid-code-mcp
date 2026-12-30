import { spawn } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const cases = [
  ['javascript', 'console.log("js", 6*7)', /js 42/],
  ['typescript', 'const f = (n: number): number => n * 2;\nconsole.log("ts", f(21))', /ts 42/],
  ['javascript', 'const n = prompt("x"); console.log("got", n)', /got Bob/, 'Bob'],
  ['javascript', 'while (true) {}', /timed out|interrupted/, '', 3],
  ['lua', 'print("lua", 6*7)', /lua\s+42/],
  ['lua', 'local n = io.read() print("hi", n)', /hi\s+Cy/, 'Cy'],
  ['sql', 'CREATE TABLE t(n INT);INSERT INTO t VALUES(1),(2),(3);SELECT sum(n) AS total FROM t;', /total[\s\S]*6/],
  ['scheme', '(display "scm ")(display (* 6 7))', /scm 42/],
  ['prolog', 'parent(tom,bob).\nparent(bob,ann).\ngrand(X,Z) :- parent(X,Y), parent(Y,Z).\n?- grand(tom,W).', /W = ann/],
  ['cpp', '#include <iostream>\nusing namespace std;\nint main(){ for(int i=1;i<=3;i++) cout << "cpp " << i << endl; return 0; }', /cpp 3/],
];

async function suite(client, label, subset) {
  const tools = await client.listTools();
  console.log(label + ' TOOLS ' + tools.tools.map(t => t.name).join(','));
  for (const [language, code, re, stdin, secs] of (subset ? cases.slice(0, subset) : cases)) {
    const t0 = Date.now();
    const r = await client.callTool({ name: 'run_code', arguments: { language, code, stdin: stdin || undefined, timeout_seconds: secs || undefined } });
    const txt = r.content.map(c => c.text).join('\n');
    console.log(label + ' ' + (re.test(txt) ? 'PASS ' : 'FAIL ') + language + ' (' + (Date.now() - t0) + 'ms) :: ' + txt.replace(/\s+/g, ' ').slice(0, 110));
  }
  const f = await client.callTool({ name: 'format_code', arguments: { language: 'javascript', code: 'const a=1;function f( ){return   a}' } });
  const ft = f.content.map(c => c.text).join('');
  console.log(label + ' ' + (/const a = 1;/.test(ft) ? 'PASS ' : 'FAIL ') + 'format_code :: ' + ft.replace(/\s+/g, ' ').slice(0, 80));
}

(async () => {
  const stdio = new Client({ name: 'smoke', version: '1.0.0' });
  await stdio.connect(new StdioClientTransport({ command: 'node', args: ['src/index.js'] }));
  await suite(stdio, 'stdio');
  await stdio.close();
  const srv = spawn('node', ['src/index.js', '--http', '8791'], { env: { ...process.env, DROID_CODE_TOKEN: 'testtoken' }, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 3000));
  const http = new Client({ name: 'smoke-http', version: '1.0.0' });
  await http.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:8791/mcp/testtoken')));
  await suite(http, 'http', 3);
  await http.close();
  srv.kill();
})().catch(e => { console.log('CRASH ' + String((e && e.stack) || e).slice(0, 400)); });

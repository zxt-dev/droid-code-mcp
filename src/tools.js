import { z } from 'zod';
import { runCode } from './runner.js';
import { LANGS, FORMATS, resolve } from './langs.js';
import { formatCode } from './format.js';

const MAX = 20000;
const clip = s => (s && s.length > MAX ? s.slice(0, MAX) + '\n...(output cut)' : s);
const text = (t, isError = false) => ({ content: [{ type: 'text', text: t }], isError });

export function registerTools(server) {
  server.registerTool('list_languages', {
    title: 'List supported languages',
    description: 'Lists the programming languages run_code can execute and how each one runs.',
    inputSchema: {},
  }, async () => {
    const rows = LANGS.map(l => '- ' + l.name + ' (' + l.aliases.join(', ') + '): ' + l.how);
    return text('Languages:\n' + rows.join('\n') + '\n\nPrograms run in sandboxed interpreters or WebAssembly engines. They cannot reach the network or your files.\nFormatting (format_code) supports: ' + FORMATS.join(', ') + '.');
  });

  server.registerTool('run_code', {
    title: 'Run code',
    description: 'Runs a program in a sandboxed engine and returns its output. Use list_languages to see what is available.',
    inputSchema: {
      language: z.string().describe('Language name, for example javascript, typescript, lua, sql, scheme, prolog, c, cpp'),
      code: z.string().describe('The full source code to run'),
      stdin: z.string().optional().describe('Text the program can read, one line per answer'),
      timeout_seconds: z.number().min(1).max(60).optional().describe('Time limit in seconds (default 15)'),
    },
  }, async ({ language, code, stdin, timeout_seconds }) => {
    const lang = resolve(language);
    if (!lang) return text('Unsupported language "' + language + '". Call list_languages to see the supported ones.', true);
    const res = await runCode({ language: lang.id, code, stdin: stdin || '', timeoutMs: (timeout_seconds || 15) * 1000 });
    const parts = ['status: ' + (res.timedOut ? 'timed out' : res.ok ? 'ok' : 'error')];
    if (res.stdout) parts.push('--- stdout ---\n' + clip(res.stdout));
    if (res.value !== undefined && res.value !== '') parts.push('--- value ---\n' + clip(String(res.value)));
    if (res.stderr) parts.push('--- stderr ---\n' + clip(res.stderr));
    return text(parts.join('\n'));
  });

  server.registerTool('format_code', {
    title: 'Format code',
    description: 'Formats code with Prettier. Supports: ' + FORMATS.join(', ') + '.',
    inputSchema: {
      language: z.string().describe('One of: ' + FORMATS.join(', ')),
      code: z.string().describe('The code to format'),
    },
  }, async ({ language, code }) => {
    try {
      return text(await formatCode(language, code));
    } catch (e) {
      return text('Could not format: ' + String((e && e.message) || e).split('\n')[0], true);
    }
  });
}

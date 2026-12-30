import { require } from './util.js';

export async function run({ code, stdin }) {
  const JSCPP = require('JSCPP');
  let out = '';
  let rc;
  try {
    rc = JSCPP.run(code, stdin || '', { stdio: { write: s => { out += s; } } });
  } catch (e) {
    return { stdout: out, stderr: String((e && e.message) || e) };
  }
  return { stdout: out, stderr: rc ? '(exit code ' + rc + ')' : '' };
}

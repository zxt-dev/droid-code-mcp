import { getQuickJS, shouldInterruptAfterDeadline } from 'quickjs-emscripten';

export async function run({ code, stdin, timeoutMs, language }) {
  if (language === 'ts') {
    const { transform } = await import('sucrase');
    code = transform(code, { transforms: ['typescript'] }).code;
  }
  const QuickJS = await getQuickJS();
  const rt = QuickJS.newRuntime();
  rt.setMemoryLimit(256 * 1024 * 1024);
  rt.setMaxStackSize(1024 * 1024);
  rt.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + timeoutMs));
  const vm = rt.newContext();
  const out = [];
  const err = [];
  const fmt = args => args.map(h => { const v = vm.dump(h); return typeof v === 'string' ? v : JSON.stringify(v); }).join(' ');
  const logf = vm.newFunction('log', (...args) => { out.push(fmt(args)); });
  const errf = vm.newFunction('error', (...args) => { err.push(fmt(args)); });
  const con = vm.newObject();
  vm.setProp(con, 'log', logf);
  vm.setProp(con, 'info', logf);
  vm.setProp(con, 'warn', errf);
  vm.setProp(con, 'error', errf);
  vm.setProp(vm.global, 'console', con);
  const lines = (stdin || '').split('\n');
  let li = 0;
  const pf = vm.newFunction('prompt', () => (li < lines.length && stdin ? vm.newString(lines[li++]) : vm.null));
  vm.setProp(vm.global, 'prompt', pf);
  logf.dispose(); errf.dispose(); con.dispose(); pf.dispose();
  const result = vm.evalCode(code, 'main.js');
  let value;
  if (result.error) {
    const e = vm.dump(result.error);
    result.error.dispose();
    err.push(e && typeof e === 'object' ? e.name + ': ' + e.message : String(e));
  } else {
    const v = vm.dump(result.value);
    result.value.dispose();
    if (v !== undefined) value = typeof v === 'string' ? v : JSON.stringify(v);
  }
  try { rt.executePendingJobs(); } catch (e) { /* ignore */ }
  vm.dispose();
  rt.dispose();
  return { stdout: out.join('\n'), stderr: err.join('\n'), value };
}

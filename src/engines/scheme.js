import { pkgFile, require } from './util.js';

export async function run({ code }) {
  const B = require(pkgFile('biwascheme', 'release/node_biwascheme.js'));
  let out = '';
  B.Port.current_output = new B.Port.CustomOutput(s => { out += s; });
  return new Promise(resolve => {
    let fired = false;
    const fin = (r, e) => {
      if (fired) return;
      fired = true;
      const val = r !== undefined && r !== B.undef ? B.to_write(r) : undefined;
      resolve({ stdout: out.replace(/\n+$/, ''), stderr: e || '', value: val });
    };
    const it = new B.Interpreter(e => fin(undefined, 'Error: ' + e.message));
    it.evaluate(code, r => fin(r));
  });
}

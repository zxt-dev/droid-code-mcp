import { pkgFile, require } from './util.js';

export async function run({ code }) {
  const pl = require(pkgFile('tau-prolog', 'modules/core.js'));
  require(pkgFile('tau-prolog', 'modules/lists.js'))(pl);
  return new Promise(resolve => {
    let out = '';
    const qs = [];
    const prog = [];
    code.split('\n').forEach(x => { const m = /^\s*\?-\s*(.+)$/.exec(x); if (m) qs.push(m[1]); else prog.push(x); });
    const s = pl.create(100000);
    const st = new pl.type.Stream({ put: t => { out += t; return true; }, flush: () => true }, 'append', 'user_output', 'text', false, 'eof_code');
    s.streams['user_output'] = st;
    s.standard_output = st;
    s.current_output = st;
    if (!qs.length && /^\s*main\s*(:-|\.)/m.test(code)) qs.push('main.');
    const fin = () => resolve({ stdout: out.replace(/\n+$/, '') || '(add queries like  ?- parent(X,Y).  or a main predicate)', stderr: '' });
    const more = n => s.answer({
      success: a => { out += pl.format_answer(a) + '\n'; if (n < 9) more(n + 1); else next(); },
      fail: () => { out += (n ? '' : 'false.') + '\n'; next(); },
      error: e => { out += 'error: ' + e + '\n'; next(); },
      limit: () => { out += '(limit reached)\n'; next(); },
    });
    const next = () => {
      if (!qs.length) return fin();
      const q = qs.shift().trim();
      out += '?- ' + q + '\n';
      s.query(q, { success: () => more(0), error: e => { out += 'error: ' + e + '\n'; next(); } });
    };
    s.consult(':- use_module(library(lists)). ' + prog.join('\n'), { success: next, error: e => { out += 'error: ' + e + '\n'; fin(); } });
  });
}

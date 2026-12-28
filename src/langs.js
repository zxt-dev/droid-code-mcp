export const LANGS = [
  { id: 'js', name: 'JavaScript', aliases: ['javascript', 'js', 'node', 'mjs'], how: 'QuickJS sandbox (ES2023). console.log, prompt() for input. No timers, modules or network.' },
  { id: 'ts', name: 'TypeScript', aliases: ['typescript', 'ts'], how: 'Transpiled with Sucrase, then run in the QuickJS sandbox.' },
  { id: 'lua', name: 'Lua', aliases: ['lua'], how: 'Fengari (Lua 5.3 written in JavaScript). print and io.read work.' },
  { id: 'sql', name: 'SQL', aliases: ['sql', 'sqlite'], how: 'SQLite (sql.js). A fresh in-memory database for every run; returns result tables.' },
  { id: 'scheme', name: 'Scheme', aliases: ['scheme', 'scm', 'ss'], how: 'BiwaScheme interpreter.' },
  { id: 'prolog', name: 'Prolog', aliases: ['prolog', 'pro'], how: 'Tau Prolog. Add queries as lines starting with ?- or define main.' },
  { id: 'cpp', name: 'C and C++', aliases: ['c', 'cpp', 'c++', 'cc'], how: 'JSCPP interpreter (learner subset: iostream, cstdio, cmath, cstring).' },
];
export const FORMATS = ['javascript', 'typescript', 'json', 'html', 'css', 'scss', 'markdown', 'yaml'];
export function resolve(name) {
  const n = String(name || '').toLowerCase().trim();
  return LANGS.find(l => l.aliases.includes(n));
}

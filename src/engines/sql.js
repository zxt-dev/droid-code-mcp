import initSqlJs from 'sql.js';

export async function run({ code }) {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  let res;
  try {
    res = db.exec(code);
  } catch (e) {
    return { stdout: '', stderr: String((e && e.message) || e) };
  }
  const md = res.map(r => '| ' + r.columns.join(' | ') + ' |\n|' + r.columns.map(() => ' --- |').join('') + '\n' +
    r.values.map(v => '| ' + v.map(x => (x === null ? 'NULL' : String(x))).join(' | ') + ' |').join('\n')).join('\n\n');
  return { stdout: md || '(statements ran; no rows returned)', stderr: '' };
}

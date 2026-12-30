import { parentPort, workerData } from 'node:worker_threads';

const ENGINES = { js: 'js', ts: 'js', lua: 'lua', sql: 'sql', scheme: 'scheme', prolog: 'prolog', cpp: 'cpp' };

(async () => {
  try {
    const file = ENGINES[workerData.language];
    const mod = await import('./engines/' + file + '.js');
    const r = await mod.run(workerData);
    parentPort.postMessage({ ok: !r.stderr, stdout: r.stdout || '', stderr: r.stderr || '', value: r.value });
  } catch (e) {
    parentPort.postMessage({ ok: false, stdout: '', stderr: String((e && e.message) || e).slice(0, 2000) });
  }
})();

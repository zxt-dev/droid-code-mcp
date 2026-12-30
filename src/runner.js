import { Worker } from 'node:worker_threads';

export function runCode(opts) {
  return new Promise(resolve => {
    const startup = opts.startupMs || 20000;
    const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: opts, resourceLimits: { maxOldGenerationSizeMb: 768 } });
    let done = false;
    const timer = setTimeout(() => finish({ ok: false, timedOut: true, stdout: '', stderr: 'Stopped: the program ran longer than ' + opts.timeoutMs / 1000 + ' seconds' }), opts.timeoutMs + startup);
    function finish(r) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      w.terminate();
      resolve(r);
    }
    w.on('message', finish);
    w.on('error', e => finish({ ok: false, stdout: '', stderr: String((e && e.message) || e) }));
    w.on('exit', c => finish({ ok: false, stdout: '', stderr: 'The engine stopped unexpectedly (code ' + c + ')' }));
  });
}

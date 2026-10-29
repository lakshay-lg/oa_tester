// SQL judge worker (classic worker: sql.js ships as a classic script). Each test gets a fresh
// in-memory SQLite database with the problem's tables and that test's rows.
// In:  {type: 'init'} | {type: 'run', jobId, tables, data, query}
// Out: {type: 'ready'} | {type: 'result', jobId, result: {status, columns, rows, ms, error}}
/* global initSqlJs */
importScripts('../../vendor/sqljs/sql-wasm-browser.js');

let SQL = null;

// The time budget starts at onStart, after the test data is loaded, so only the query itself is timed.
function runQuery({ tables, data, query }, onStart) {
  const db = new SQL.Database();
  try {
    db.run('BEGIN');
    for (const [name, cols] of Object.entries(tables)) {
      db.run(`CREATE TABLE ${name} (${cols.map(([c, t]) => `${c} ${t}`).join(', ')})`);
      const rows = data[name] || [];
      if (rows.length) {
        const stmt = db.prepare(`INSERT INTO ${name} VALUES (${cols.map(() => '?').join(', ')})`);
        for (const r of rows) stmt.run(r);
        stmt.free();
      }
    }
    db.run('COMMIT');
    onStart();
    const t0 = performance.now();
    const res = db.exec(query);
    const ms = performance.now() - t0;
    const last = res.length ? res[res.length - 1] : { columns: [], values: [] };
    return { status: 'ok', columns: last.columns, rows: last.values, ms };
  } catch (e) {
    return { status: 'error', error: String(e && e.message || e) };
  } finally {
    db.close();
  }
}

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') {
      if (!SQL) SQL = await initSqlJs({ locateFile: (f) => `../../vendor/sqljs/${f}` });
      self.postMessage({ type: 'ready', ms: 0, version: SQL.Database ? 'sqlite (sql.js 1.15)' : '' });
    } else if (msg.type === 'run') {
      let started = false;
      const start = () => { if (!started) { started = true; self.postMessage({ type: 'start', jobId: msg.jobId }); } };
      const result = runQuery(msg, start);
      start();
      self.postMessage({ type: 'result', jobId: msg.jobId, result });
    }
  } catch (err) {
    self.postMessage({ type: 'result', jobId: msg.jobId, result: { status: 'error', error: String(err && err.message || err) } });
  }
};

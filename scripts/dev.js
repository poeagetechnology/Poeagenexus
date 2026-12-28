// Starts the local database, the API and the website together. Ctrl+C stops all three.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { connect } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inUse = (port) => new Promise((resolve) => {
  const socket = connect(port, 'localhost');
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', () => resolve(false));
});
const children = [];
let stopping = false;
const start = (dir, ...args) => {
  const child = spawn(process.execPath, args, { cwd: path.join(root, dir), stdio: 'inherit' });
  children.push(child);
  child.on('exit', (code) => code && !stopping && console.error(`\n${args[0]} stopped (see the message above). Press Ctrl+C, fix it and start again.\n`));
  return child;
};

// Starting twice would fail halfway, so check first and say what to do.
const envFile = path.join(root, 'backend', '.env');
const apiPort = Number((existsSync(envFile) && readFileSync(envFile, 'utf8').match(/^PORT=(\d+)/m)?.[1]) || 4000);
const [siteBusy, apiBusy] = await Promise.all([inUse(5173), inUse(apiPort)]);
if (siteBusy && apiBusy) {
  console.log('\nAlready running: http://localhost:5173\nTo restart it, press Ctrl+C in the terminal where it runs, then run this again.\n');
  process.exit(0);
}
if (siteBusy || apiBusy) {
  const port = siteBusy ? 5173 : apiPort;
  console.error(`\nPort ${port} is used by another program, or by a previous run that did not close.\nFind it:  netstat -ano | findstr :${port}     (the last number is its process ID)\nStop it:  taskkill /PID <process ID> /T /F\n`);
  process.exit(1);
}

if (!(await inUse(54329))) {
  start('backend', 'scripts/local-db.js');
  for (let i = 0; i < 60 && !(await inUse(54329)); i += 1) await new Promise((r) => setTimeout(r, 500));
}
start('backend', '--watch', 'server.js');
start('frontend', 'scripts/snapshot-content.js').once('exit', () => start('frontend', 'node_modules/vite/bin/vite.js'));
// The terminal sends Ctrl+C to every process itself, so each one can close cleanly.
process.on('SIGINT', () => { stopping = true; });
process.on('SIGTERM', () => {
  stopping = true;
  children.forEach((c) => c.kill());
});

import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const server = spawn('node', ['server/index.js'], { stdio: 'inherit' });
const client = spawn(npmCmd, ['run', 'client'], { stdio: 'inherit', shell: isWin });

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('exit', (code) => {
  if (code !== null && code !== 0) {
    client.kill();
    process.exit(code);
  }
});

client.on('exit', (code) => {
  if (code !== null && code !== 0) {
    server.kill();
    process.exit(code);
  }
});

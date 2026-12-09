import { spawn } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

const rootDir = process.cwd();
const backendDir = join(rootDir, 'backend');
const frontendDir = join(rootDir, 'frontend');
const envPath = join(backendDir, '.env');
const envExamplePath = join(backendDir, '.env.example');

if (!existsSync(envPath) && existsSync(envExamplePath)) {
  copyFileSync(envExamplePath, envPath);
  console.log('[SETUP] Created backend/.env from backend/.env.example');
}

const seedDemo = process.argv.includes('--seed-demo');
const isWin = process.platform === 'win32';

const backendArgs = seedDemo ? ['run', '--', '--seed-demo'] : ['run'];
const backendProc = spawn('cargo', backendArgs, {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWin,
});

const frontendProc = spawn(isWin ? 'npm.cmd' : 'npm', ['run', 'dev'], {
  cwd: frontendDir,
  stdio: 'inherit',
  shell: isWin,
});

function shutdown(signal) {
  console.log(`\n[STOP] Received ${signal}, stopping backend and frontend...`);
  if (!backendProc.killed) backendProc.kill();
  if (!frontendProc.killed) frontendProc.kill();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

backendProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`[BACKEND] Exited with code ${code}`);
  }
});

frontendProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`[FRONTEND] Exited with code ${code}`);
  }
});

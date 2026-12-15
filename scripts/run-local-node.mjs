import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const action = process.argv[2];
const commands = {
  build: {
    args: [fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url)), 'build'],
    env: { ASTRO_ADAPTER: 'node' },
  },
  start: {
    args: [fileURLToPath(new URL('../dist/server/entry.mjs', import.meta.url))],
    env: { HOST: process.env.HOST || '0.0.0.0', PORT: process.env.PORT || '4321' },
  },
};

if (!(action in commands)) {
  console.error('Usage: node scripts/run-local-node.mjs <build|start>');
  process.exit(2);
}

const command = commands[action];
const child = spawn(process.execPath, command.args, {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  env: { ...process.env, ...command.env },
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error(error);
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});

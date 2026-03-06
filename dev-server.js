const { execSync, spawn } = require('child_process');
const path = require('path');

process.chdir(__dirname);

const child = spawn(process.execPath, [
  path.join(__dirname, 'node_modules', 'next', 'dist', 'bin', 'next'),
  'dev',
  '--port',
  process.env.PORT || '3002'
], {
  stdio: 'inherit',
  cwd: __dirname,
  env: { ...process.env }
});

child.on('error', (err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code || 0);
});

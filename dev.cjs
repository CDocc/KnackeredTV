#!/usr/bin/env node

const { spawn, spawnSync } = require('child_process');
const path = require('path');

const cwd = path.resolve(__dirname);
// Run the CLIs directly so this also works on Windows, where spawn cannot find the .cmd shims
const webpackCli = [process.execPath, require.resolve('webpack-cli/bin/cli.js')];
// Production mode keeps the main process from looking for a dev server on :3000 (none is configured),
// so the window loads the files webpack writes to dist/renderer
const webpackArgs = ['--mode', 'production'];

const first = spawnSync(webpackCli[0], [webpackCli[1], ...webpackArgs], { cwd, stdio: 'inherit' });
if (first.status !== 0) {
  console.error('Initial webpack build failed');
  process.exit(1);
}

const webpack = spawn(webpackCli[0], [webpackCli[1], ...webpackArgs, '--watch'], {
  cwd,
  stdio: 'inherit',
});

const electron = spawn(require('electron'), ['.'], {
  cwd,
  stdio: 'inherit',
});

electron.on('exit', () => {
  webpack.kill();
  process.exit(0);
});

webpack.on('error', (err) => {
  console.error('Webpack error:', err);
  process.exit(1);
});

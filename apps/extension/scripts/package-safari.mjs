/** Generate Apple's app wrapper when a full Xcode installation is available. */
import './build.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tools = ['safari-web-extension-packager', 'safari-web-extension-converter'];
const tool = tools.find(name => spawnSync('xcrun', ['--find', name], { encoding: 'utf8' }).status === 0);
if (!tool) {
  console.error('Safari bundle built in dist/safari. App packaging needs full Xcode: select its Developer directory with DEVELOPER_DIR and rerun this command.');
  process.exitCode = 1;
} else {
  const result = spawnSync('xcrun', [tool,
    fileURLToPath(new URL('../dist/safari/', import.meta.url)),
    '--project-location', fileURLToPath(new URL('../dist/safari-project/', import.meta.url)),
    '--app-name', 'Directly', '--bundle-identifier', 'com.directly.Directly', '--swift', '--copy-resources', '--no-open',
  ], { stdio: 'inherit' });
  process.exitCode = result.status ?? 1;
}

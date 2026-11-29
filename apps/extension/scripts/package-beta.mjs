/** Local, unsigned beta artifacts. No store upload or signing. Requires zip. */
import './build.mjs';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
await mkdir(`${dist}/beta`, { recursive: true });
for (const [target, label] of [['chrome', 'chromium'], ['firefox', 'firefox'], ['safari', 'safari']]) {
  const archive = `${dist}/beta/directly-${label}-beta.zip`;
  await rm(archive, { force: true });
  execFileSync('zip', ['-qr', archive, '.'], { cwd: `${dist}/${target}`, stdio: 'inherit' });
  console.log(archive);
}
await copyFile(fileURLToPath(new URL('../README.md', import.meta.url)), `${dist}/beta/INSTALL.md`);

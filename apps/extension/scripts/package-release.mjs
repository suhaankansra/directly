/** Reproducible resource packages; browser signing is a separate step. */
import './build.mjs';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const out = path.join(root, 'dist/release');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const hashes = [];
for (const [target, label] of [['chrome', 'chromium'], ['firefox', 'firefox-unsigned'], ['safari', 'safari-resources']]) {
  const name = `directly-${label}-${version}.zip`;
  execFileSync('zip', ['-qr', path.join(out, name), '.'], { cwd: path.join(root, 'dist', target), stdio: 'inherit' });
  hashes.push(`${createHash('sha256').update(await readFile(path.join(out, name))).digest('hex')}  ${name}`);
}
await copyFile(path.join(root, 'README.md'), path.join(out, 'INSTALL.md'));
await copyFile(path.join(root, '../../LICENSE'), path.join(out, 'LICENSE'));
await writeFile(path.join(out, 'SHA256SUMS.txt'), hashes.join('\n') + '\n');
console.log(`Release packages: ${out}`);

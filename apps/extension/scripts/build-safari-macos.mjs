/** Build an unsigned universal macOS Safari host app using Apple's converter. */
import { execFileSync, spawnSync } from 'node:child_process';
import { readdir, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const projectDir = path.join(dist, 'safari-macos-project');
const tool = ['safari-web-extension-packager', 'safari-web-extension-converter'].find(
  name => spawnSync('xcrun', ['--find', name]).status === 0);
if (!tool) throw new Error('Full Xcode is required to build the Safari Mac app.');
execFileSync('xcrun', [tool, path.join(dist, 'safari'), '--project-location', projectDir,
  '--app-name', 'Directly', '--bundle-identifier', 'com.directly.Directly',
  '--macos-only', '--swift', '--copy-resources', '--no-open', '--no-prompt', '--force'], { stdio: 'inherit' });
async function findProject(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.endsWith('.xcodeproj')) return full;
    const found = await findProject(full);
    if (found) return found;
  }
}
const project = await findProject(projectDir);
if (!project) throw new Error('Converter produced no Xcode project.');
const info = JSON.parse(execFileSync('xcodebuild', ['-list', '-json', '-project', project], { encoding: 'utf8' }));
const scheme = info.project.schemes.find(name => name === 'Directly') ?? info.project.schemes.find(name => !name.includes('Extension'));
if (!scheme) throw new Error('No Safari host app scheme found.');
const derived = path.join(dist, 'safari-derived');
execFileSync('xcodebuild', ['-project', project, '-scheme', scheme, '-configuration', 'Release',
  '-destination', 'generic/platform=macOS', '-derivedDataPath', derived,
  'ARCHS=arm64 x86_64', 'ONLY_ACTIVE_ARCH=NO', 'CODE_SIGNING_ALLOWED=NO', 'CODE_SIGNING_REQUIRED=NO', 'build'], { stdio: 'inherit' });
const products = path.join(derived, 'Build/Products/Release');
const app = (await readdir(products)).find(name => name.endsWith('.app'));
if (!app) throw new Error('Safari app was not built.');
const extensions = await readdir(path.join(products, app, 'Contents/PlugIns'));
if (!extensions.some(name => name.endsWith('.appex'))) throw new Error('Safari extension missing from app.');
await mkdir(path.join(dist, 'release'), { recursive: true });
execFileSync('ditto', ['-c', '-k', '--sequesterRsrc', '--keepParent', path.join(products, app),
  path.join(dist, 'release/directly-safari-macos-unsigned.zip')], { stdio: 'inherit' });
execFileSync('ditto', ['-c', '-k', '--keepParent', projectDir,
  path.join(dist, 'release/directly-safari-macos-xcode.zip')], { stdio: 'inherit' });

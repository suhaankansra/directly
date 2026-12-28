/** Build a separately identified Firefox alpha for temporary installation. */
import './build.mjs';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const stage = path.join(dist, 'firefox-alpha');
const out = path.join(dist, 'alpha');
const archive = path.join(out, 'directly-firefox-alpha.zip');

await rm(stage, { recursive: true, force: true });
await rm(archive, { force: true });
await mkdir(out, { recursive: true });
await cp(path.join(dist, 'firefox'), stage, { recursive: true });

const manifestPath = path.join(stage, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
manifest.name = 'Directly Firefox Alpha';
manifest.short_name = 'Directly Alpha';
manifest.description = 'Alpha preview of Directly for Firefox. Temporary install for testing Instagram DM focus controls.';
manifest.action.default_title = 'Directly Firefox Alpha';
manifest.browser_specific_settings.gecko.id = 'directly-alpha@suhaankansra.github.io';
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const htmlPath = path.join(stage, 'popup.html');
const html = await readFile(htmlPath, 'utf8');
await writeFile(htmlPath, html
  .replace('<title>Directly — settings</title>', '<title>Directly Alpha — settings</title>')
  .replace('<h1>Directly</h1>', '<h1>Directly Alpha</h1>'));

await writeFile(path.join(stage, 'INSTALL.md'), `# Directly Firefox Alpha

An unsigned preview for temporary testing in Firefox 121 or newer on desktop.

1. Disable any other Directly build in \`about:addons\`.
2. Open \`about:debugging#/runtime/this-firefox\`.
3. Choose **Load Temporary Add-on** and select the downloaded ZIP.
4. Open Directly from the Extensions menu and choose **Open chats**. Reload any Instagram tabs that were already open.

Firefox removes the alpha when it restarts. Test opening the inbox, opening a thread, sending a message, and returning to the inbox. Directly should redirect Feed, Explore, and standalone Reels to the inbox. Disable the alpha if the inbox becomes unusable. Leave private messages, passwords, and session data out of bug reports.
`);
execFileSync('zip', ['-qr', archive, '.'], { cwd: stage, stdio: 'inherit' });
console.log(`Firefox alpha package: ${archive}`);

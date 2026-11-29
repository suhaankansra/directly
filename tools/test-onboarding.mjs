/** Native welcome persistence, exercised without loading React Native. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../apps/ios/src/lib/onboarding.ts', import.meta.url));
const result = await build({ entryPoints: [entry], bundle: true, write: false, platform: 'node', format: 'esm' });
const source = result.outputFiles[0].text;
const { needsOnboarding, completeOnboarding } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const key = 'directly.onboarding.v1';
function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    async getItem(name) { return values.get(name) ?? null; },
    async setItem(name, value) { values.set(name, value); },
  };
}

const fresh = storage();
assert.equal(await needsOnboarding(fresh), true, 'fresh install sees the welcome');
assert.equal(await completeOnboarding(fresh), true);
assert.equal(await needsOnboarding(fresh), false, 'completion survives the next startup');
assert.deepEqual([...fresh.values.keys()], [key], 'completion only writes Directly welcome state');

for (const [name, value] of [['directly.settings.v1', '{}'], ['directly.account.v1', 'example'], ['directly.alerts.v1', '0']]) {
  const existing = storage({ [name]: value });
  assert.equal(await needsOnboarding(existing), false, `upgrade preserves direct inbox access with ${name}`);
  await completeOnboarding(existing);
  assert.equal(existing.values.get(name), value, 'replay never overwrites existing account or preference data');
}
for (const value of ['0', 'true', '', '{broken']) {
  assert.equal(await needsOnboarding(storage({ [key]: value })), true, 'unknown completion values do not count as completed');
}
assert.equal(await needsOnboarding({ async getItem() { throw new Error('Storage unavailable'); } }), false,
  'read failure keeps the inbox accessible');
assert.equal(await completeOnboarding({ async setItem() { throw new Error('Disk full'); } }), false,
  'save failure is visible to the host');

console.log('PASS: fresh launch, completion, upgrade migration, malformed state, replay preservation and storage failures.');

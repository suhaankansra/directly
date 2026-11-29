/** Native-only welcome state; never touches the Instagram session. */
type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<unknown>;
};

const KEY = 'directly.onboarding.v1';
const LEGACY_KEYS = ['directly.settings.v1', 'directly.account.v1', 'directly.alerts.v1'];

export async function needsOnboarding(storage: Storage): Promise<boolean> {
  try {
    const values = new Map(await Promise.all([KEY, ...LEGACY_KEYS].map(async (key) => [key, await storage.getItem(key)] as const)));
    if (values.get(KEY) === '1') return false;
    // Existing installations go straight back to their inbox, even on upgrade.
    return !LEGACY_KEYS.some((key) => values.get(key) != null);
  } catch {
    // An unavailable preferences store must never lock someone out of DMs.
    return false;
  }
}

export async function completeOnboarding(storage: Storage): Promise<boolean> {
  try {
    await storage.setItem(KEY, '1');
    return true;
  } catch {
    return false;
  }
}

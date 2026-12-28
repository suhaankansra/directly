# Directly

Instagram, DMs only. The app opens straight into your messages and removes the feed, Reels and
Explore — you can still watch the one reel a friend sent you, and then you stop.

**Free, open-source beta (MIT).** Directly currently has no subscription or paywall. Signed-in DM
flows and story-viewer boundaries still need device acceptance testing; see
[the current verification status](docs/38-v2-spec.md) before relying on the beta.

Two surfaces, one shared core:

- **Native app** (`apps/ios`) — an Expo/React Native shell for iOS and Android. Each platform shows
  Instagram's own mobile web in one embedded WebView, with native five-destination navigation.
- **Browser extension** (`apps/extension`) — MV3, runs on `instagram.com` only, same blocking logic,
  plus a five-item nav that replaces Instagram's.
- **Website** (`apps/web`) — static landing, help and privacy pages. It never shows Instagram; it
  points you at the app or the extension.

Nothing here reads, stores or transmits your password, cookies or message contents, and nothing
automates anything on Instagram. The native apps store settings and a signed-in username locally;
the extension stores settings locally. There is no service backend.

## Requirements

Node 20+ and pnpm 10+ (`packageManager` in the root manifest is pnpm 12).

## Commands

```bash
pnpm install
pnpm build          # core → extension → web
pnpm test           # 211 unit tests (routes, guard, stories, reel lock, cleanup, protocol)
pnpm typecheck      # core, extension, web
```

### The app (iOS + Android)

The Expo app lives in `apps/ios` and targets both platforms from one codebase.

```bash
cd apps/ios
pnpm typecheck
pnpm ios            # expo run:ios      — needs Xcode
pnpm android        # expo run:android  — needs JDK 17 + Android SDK
```

For a first run, `npx expo prebuild --platform android --clean` generates
`android/`, and `android/local.properties` must point at your SDK
(`sdk.dir=/Users/you/Library/Android/sdk`). The generated `android/` and `ios/`
folders are gitignored — they are build output, not source.

#### Release builds

A release build compiles the JS bundle into the APK (`assets/index.android.bundle`, Hermes
bytecode), so the app starts on the device with no Metro and no `adb reverse`:

```bash
cd apps/ios/android

./gradlew assembleRelease                                        # all four ABIs — sideload anywhere
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a   # arm64 only — emulator, modern phones
```

The output is `app/build/outputs/apk/release/app-release.apk`; `adb install -r` it and it keeps
working after every Metro process is gone. The ABI list comes from `reactNativeArchitectures` in
`android/gradle.properties`, and overriding it on the command line is the whole difference: the
arm64-only build compiles one set of native libraries instead of four, so it pays back on every
clean build and produces a 23 MB APK rather than a 75 MB one. Build universal when you want one
file for any device; build arm64-only while iterating.

Signing uses the debug keystore the Expo template wires into `signingConfigs.debug`. That is fine
for sideloading on your own devices, but it is not a Play Store key — replace it with your own
keystore before publishing.

### Try the browser surfaces without an account

```bash
node packages/core/test/fixtures/serve.mjs     # http://127.0.0.1:4319
```

A local page shaped like Instagram mobile web (bottom nav, "Use the app" banner, an inbox, a
three-slide reel overlay) running the **real built** in-page script. Open `/`, `/explore/`,
`/direct/inbox/` or `/reel/Cabc/` and watch the guard work. This is not Instagram and needs no login.

### Extension

```bash
pnpm build:extension
# Chrome/Edge/Brave/Arc: chrome://extensions → Developer mode → Load unpacked → apps/extension/dist/chrome
# Firefox: about:debugging → Load Temporary Add-on → apps/extension/dist/firefox/manifest.json
```

Build a separately identified Firefox alpha ZIP for temporary testing with
`pnpm --filter @directly/extension package:firefox:alpha`.

### Website

```bash
cd apps/web && pnpm build && pnpm serve    # http://127.0.0.1:4320
```

### iOS app

```bash
cd apps/ios
npm install
npx expo run:ios          # needs Xcode; Expo Go is not enough (native cookie module + Safari extension)
```

Regenerate the injected script after changing the core:

```bash
pnpm build:core && node apps/ios/scripts/gen-injection.mjs
```

### Icons

```bash
node tools/make-icons.mjs     # extension, web and iOS icons, generated from code
```

### Sideloading the release IPA

```bash
tools/resign-ipa.sh ~/Downloads/directly-main-unsigned.ipa \
  --profile ~/Downloads/Directly.mobileprovision   # --device <udid> to install it too
```

The release IPA is unsigned, so iOS refuses it until it carries a signature from your own team. The
script also accepts a local `.app` from an unsigned Xcode build, checks the bundle id and the profile's
`application-identifier` agree (and that the certificate's team matches), and refuses an expired
profile or an unlisted UDID.
`docs/11-ship-prep.md` §4 covers the other routes (Sideloadly, AltStore, EAS).

## How it works in one paragraph

Instagram is single-page, so navigation never triggers a document load; that is why the guard has two
layers. The in-page layer patches `history.pushState`/`replaceState`, listens for `popstate` and
intercepts clicks before Instagram's router runs. The host layer (WKWebView's
`onShouldStartLoadWithRequest`, the extension's `webNavigation.onBeforeNavigate`) catches real loads,
including the redirect after login. Every URL is reduced to a path and checked against one ordered
table: blocked → the inbox; a reel or post is allowed only when it is the single id that was opened
from a DM or a profile, and then its sibling slides are hidden, vertical gestures cancelled and the
video looped. Blocking fails closed; cosmetic hiding fails open.

## Docs

| File | What it holds |
|---|---|
| [01-teardown.md](docs/01-teardown.md) | Directly identity, destinations, route protections, privacy and acceptance requirements |
| [02-architecture.md](docs/02-architecture.md) | original architecture snapshot; current destinations and decisions are linked from the document |
| [03-findings.md](docs/03-findings.md) | verified headers and routes, what the fixture proved, the things only you can check |
| [04-plan.md](docs/04-plan.md) | the build order actually used, and where it deviates from the original plan |
| [09-test-plan.md](docs/09-test-plan.md) | allowed/blocked acceptance tables with honest pass/device status |
| [10-review.md](docs/10-review.md) | security and performance review, remote-config design, risk register |
| [11-ship-prep.md](docs/11-ship-prep.md) | store copy, privacy answers, EAS/TestFlight, Safari conversion, listings, deploy |
| [DECISIONS.md](docs/DECISIONS.md) | append-only decision log, with reasons and dates (D001–D036) |

## Status, honestly

Built, unit-tested and exercised in a browser against a fixture: the blocking layer, the reel lock,
the cleanup, the injected nav, the settings, the extension builds, and the website at 375px and
1440px. Both mobile builds have also been run: the iOS app in an iPhone simulator, and the Android
app on an emulator in both debug and release form. Not verified at all: anything that needs a
logged-in Instagram session (see
`09-test-plan.md` §5), and the single biggest unknown, whether Instagram permits login inside a
WKWebView (risk R1).

Directly is an independent project, not affiliated with Instagram or Meta.

## Phase 1 continuation (21 November 2026)

Chats, Stories, Activity, Profile and More now share five destinations. More holds
Focus controls; Feed, Explore and endless Reels remain permanently blocked.
Stories and cross-person continuation default off. Only story links already
rendered by Instagram populate the list; missing data produces an empty state.
Continuation, when enabled, is limited to the captured list of people.

The native UI follows device light/dark appearance, uses iOS glass where supported
and opaque fallbacks elsewhere, and gives Android a tonal bar/large-window rail.
A native rebuild is required after adding `expo-glass-effect`.

**Device acceptance is still open:** real tray availability, same-URL story
transitions, glass rendering, platform sheet/switch fidelity, accessibility and
signed-in DM/reel regressions have not been verified in this working tree.
See [the Phase 1 report](docs/38-v2-spec.md) for evidence and exact checks.

## License

Directly is licensed under the [MIT License](LICENSE). Third-party dependencies,
trademarks, and Instagram content retain their respective rights and licenses.

## Browser beta builds

Run `pnpm --filter @directly/extension package:beta` to build and zip Chromium,
Firefox, and Safari bundles. See [extension installation instructions](apps/extension/README.md)
for temporary installation, Safari packaging, and the remaining verification limits.

# Phase 1 — five destinations, Stories and Focus controls

Date: 21 November 2026. **Implementation complete; device acceptance BLOCKED.**
This report covers Directly’s five-destination navigation and platform-native focus controls.
It does not claim that the native UI has been verified on physical hardware.

## Verdicts

| Feature | Verdict | Evidence and remaining limits |
|---|---|---|
| Chats, Stories, Activity, Profile, More | 🟡 Implemented | Native host and extension share the five tab identifiers; one WebView remains mounted. Native visual checks remain open. |
| Story discovery | 🟡 Limited to rendered links | At most 30 deduplicated handles from `/stories/` links, with no story media, captions, or message previews. Missing links produce an empty state. Real inbox/tray availability is unverified. |
| One-person stories | 🟡 URL boundary verified locally | Selected handle is enforced in shared routes, in-page history/click checks, and both hosts. Selection survives full loads. A viewer changing people without changing its URL is **not proven safe** and must be tested with Instagram before release. |
| Optional continuation | 🟡 Restricted to listed people | Off by default. When enabled, only handles from the story list captured at selection are permitted. Unknown people and aggregate/highlight paths remain blocked. This list does not independently prove follow status or that Instagram has no suggestions. |
| iOS glass | 🟡 Integrated, no device verdict | `expo-glass-effect ~58.0.5`, both runtime availability checks, live Reduce Transparency/Increase Contrast handling. Requires a native rebuild. |
| Older iOS / Android materials | 🟡 Implemented | Readable opaque fallback follows the newer native UI spec. Android gets a tonal navigation bar and a large-window rail. Native screenshots and Material fidelity remain unverified. |
| More / Focus controls | 🟡 Implemented | Fixed protections, shared-media/Stories switches, existing local alerts, account actions, diagnostics, help and privacy. Native-backed iOS page sheet; Android modal sheet with scrim, handle, system Back and Done. No draggable Android detents or predictive Back support are claimed. |
| Appearance and accessibility | 🟡 Implemented, needs device QA | Native-owned screens follow system light/dark appearance. Motion preferences, scalable text, labels, safe-area spacing and keyboard handling are wired. Instagram content retains its dark web theme. VoiceOver/TalkBack and very large text need device checks. |
| Optional ad/comment filters | Not added | No unverified filters, favorites, master protection switch, following feed, or multi-service hub. |

## What changed

- Completed story publication, explicit selection, selection clearing and full-load restoration. Native carries context in injection options; extension uses per-tab session storage, with an in-memory fallback. Worker suspension is covered by an offline integration check.
- Added native Stories and Focus screens and moved the previous Lock surface into More. Focus settings apply immediately; settings persistence failures are visible. The WebView stays mounted below native screens and is removed from accessibility navigation while covered.
- Added the iOS floating capsule with a sliding selection, Android tonal navigation/rail, and extension capsule/desktop rail with a matching selection. Native navigation disappears while the keyboard is shown, and conversation/story viewers reserve navigation space for their composer.
- Hardened blocked `replaceState` transitions to unload the blocked viewer; rewriting its address alone would leave the old viewer rendered. Removed the old bootstrap cookie-presence check. Session detection now uses page structure and a fail-closed fallback.
- Updated the extension popup with working settings only, dependent continuation state and save-error feedback. No new services, release, push or credential handling.

## Files changed

Shared core: `bridge.ts`, `index.ts`, `routes.ts`, `settings.ts`, and
`inpage/{index,guard,cleanup,navBar,stories,styles}.ts`.
Tests: `test/{routes,host,guard,stories}.test.ts` and `tools/test-phase1-extension.mjs`.
Extension: `src/{content,background}.ts`, `src/popup/{index.html,popup.ts}`.
Native: `App.tsx`, `app.json`, manifest/lockfile, theme, settings storage,
`components/{TabBar,Glass,IgWebView,LoadingSurface}.tsx`,
`screens/{MoreScreen,FocusControls,StoriesScreen}.tsx`, and regenerated injection.
Documentation: this report, README and DECISIONS.

Private migration and source materials are outside the public release scope. They are not inputs to the application build.

## Validation

| Check | Result |
|---|---|
| Core tests | PASS: 205 tests across 12 files. Includes 18 new story tests. Existing jsdom navigation-not-implemented warnings remain in passing legacy tests. |
| Workspace TypeScript / web syntax | PASS |
| Native TypeScript against rebuilt core declarations | PASS |
| Core build and native injection regeneration | PASS |
| Chrome + Firefox extension builds | PASS |
| Website build | PASS |
| Built extension offline integration | PASS: worker restart, selection, continuation allowlist, SPA blocking, malformed data, exit clearing and concealed document-start handshake |
| iOS + Android Metro/Hermes production bundle export | PASS; JavaScript bundles only, not signed native binaries |
| Browser visual fixture | NOT RUN: computer-use browser host reported unavailable |
| Physical iPhone / Android, signed-in Instagram | NOT RUN |

**Blocking-layer regression: PASS locally.** Feed, Explore, endless Reels, unpinned
media and unselected stories remain blocked across settings combinations. The
existing reel-lock gesture/slide tests and message-surface cleanup tests pass.
This is not a claim about real Instagram markup or gestures on a phone.

## Reproduce locally

```sh
pnpm build:core
node apps/ios/scripts/gen-injection.mjs
pnpm --filter @directly/core test
pnpm typecheck
node node_modules/typescript/bin/tsc -p apps/ios/tsconfig.json
pnpm build:extension
node tools/test-phase1-extension.mjs
pnpm build:web
```

The `node` generation command is the same script as `pnpm --dir apps/ios prebuild`.
Direct invocation avoids the local pnpm package-store relink issue encountered
when running native scripts under the filesystem sandbox.

Native bundle checks, from `apps/ios`:

```sh
node node_modules/expo/bin/cli export --platform ios --output-dir /private/tmp/directly-phase1-ios --max-workers 2
node node_modules/expo/bin/cli export --platform android --output-dir /private/tmp/directly-phase1-android --max-workers 2
```

## Required device checks before calling the phase accepted

1. Rebuild the native app to include the glass module. On a signed-in device, verify inbox → thread → send → back, Activity, Profile, unread badge and a shared reel. Confirm that swiping to the next reel does nothing.
2. Open More → Focus controls. Confirm fixed Blocked rows, native switch appearance, immediate changes, Done, iOS swipe dismissal, Android Back and relaunch persistence. Return to the same conversation and composer.
3. Enable Stories. If no links are available, verify the empty state and try a profile that exposes a story link. Choose one person, traverse their story frames, then test automatic progression, next-person gestures, taps, browser history and full reloads. **Watch for a different person appearing while the URL stays unchanged.**
4. Turn continuation on: listed people may open; an unlisted person, highlights, Feed, Explore and the Reels tab must remain blocked. Turn Stories off during a viewer via More and verify return to the inbox.
5. Compare eligible iOS 26 glass, unavailable/older iOS fallback, Reduce Transparency, Increase Contrast and Reduce Motion. Check Android compact/large windows and large font sizes, light/dark/system appearance, VoiceOver and TalkBack. Confirm no last row or composer is covered.
6. Load `apps/extension/dist/chrome` or `dist/firefox`, inspect five destinations, settings, rings/empty state, selection after a full load and browser Back. Verify at phone width and desktop width. These are browser checks, separate from the offline integration test.

## Decisions and remaining questions

The newer native spec takes precedence on opaque fallback and on hiding unfinished
controls. No `expo-blur` was installed; only the previously approved glass package
was added. The Android sheet uses existing native-backed React Native primitives;
no new UI dependency was added or represented as a fully verified Material 3 sheet.

The signed-in tray and same-URL viewer boundary remain the release blockers. If
Instagram changes people without a detectable URL change, the URL guard is
insufficient; keep Stories off until a reliable boundary is implemented and tested.
Native sheet detents, predictive Back and exact platform visual fidelity remain
follow-up acceptance work, not demonstrated successes.

Next phase: onboarding only after the Phase 1 device checks and an explicit `next`.

## Platform source checked for this implementation

Expo's [GlassEffect documentation](https://docs.expo.dev/versions/v58.0.0/sdk/glass-effect/)
documents the iOS 26 component, availability checks and the separate Reduce
Transparency check. Package version was matched to this app's Expo SDK 58.
The native module's actual rendering still needs a device test.

## Stories and Focus follow-up — 21 November 2026

Story settings now opens the shared Focus controls sheet directly above Stories.
Done, platform dismissal and Android Back use the existing sheet close action;
the originating Stories or More screen and the single WebView stay mounted.
Changes still apply immediately through the existing settings/persistence path.

Extension story selection now waits for per-tab persistence before committing
the selected handle and captured continuation list. Disabling Stories cancels
pending intent, including when Stories is re-enabled before persistence returns.
Navigation away and bootstrap disposal also cancel it. Repeated taps do not
start concurrent persistence requests, and a failed save permits a retry.

Validation: 211 core tests pass, including six new delayed-selection regression
cases. Workspace and native type checks pass after rebuilding core; native
injection was regenerated and checked against the exact built script. Chrome
and Firefox builds and the offline extension integration check pass.
Both iOS and Android production JavaScript/Hermes bundles export successfully;
these are local bundle checks, not installed native binaries.

The pnpm native prebuild wrapper attempted dependency relinking and failed on
network access. It was stopped; the equivalent injection script ran directly,
and native dependencies were restored offline from the existing cache without
changing manifests or lockfiles.

No native screenshots or authenticated-device tests were performed for this
follow-up: simulator tooling is unavailable in this environment. Sheet dismissal,
return to Stories, persisted switches after relaunch and the existing same-URL
story boundary remain device acceptance checks. No commit or publication was
performed.

## Liquid Glass controls — 22 November 2026

The iOS tab capsule now contains its controls inside the native GlassView, with
interactive material enabled, rather than using an isolated glass background.
Focus controls in More, Story settings and the Focus sheet’s Done action also
use interactive glass on eligible iOS builds. Content cards remain ordinary
surfaces; Android retains its tonal controls and navigation.

The shared Glass component forwards native view properties, follows system
appearance and keeps Reduce Transparency/Increase Contrast fallbacks live.
Failed accessibility reads leave the opaque fallback in place. The unused
intensity prop was removed from navigation and loading: native glass uses the
supported regular material, not a numeric blur-strength control.
The fallback background and border remain opaque even when callers request a
transparent control style.

The implementation uses the already-installed expo-glass-effect 58.0.5 and its
[SDK 58 API](https://docs.expo.dev/versions/v58.0.0/sdk/glass-effect/), including
both availability checks and isInteractive. No package or native configuration
changes were needed. An app binary built without the glass module needs a native
rebuild; unsupported OS/builds keep the fallback.

Validation: all 211 core tests and workspace/native type checks pass. Both iOS
and Android production JavaScript/Hermes exports pass. These checks do not verify native
rendering, touch feedback, screen-reader focus or live accessibility changes;
those still need supported iOS hardware and fallback-device acceptance. No new
native binary, commit or release was produced for this change.

## Platform presentation follow-up — 24 November 2026

The native hosts now use distinct platform presentation while sharing the same
features and settings:

- iOS: 34-point large screen titles, inset grouped settings, restrained separators,
  accent selection and the existing Liquid Glass navigation/actions. Switches keep
  their native thumb and off-state appearance instead of custom thumb colors.
- Android: separate light/dark tonal palettes, title-case section labels, rounded
  actions with ripple feedback, and a compact indicator behind the selected tab
  icon. The large-window rail keeps its indicator within each item. Navigation
  fills the bottom system inset rather than leaving an unpainted gap.
- Focus: Android retains a bounded-width bottom sheet with scrim and handle on
  ordinary windows. Short windows or large text use a full-width/full-screen
  treatment without the handle or scrim action; iOS similarly uses a full-screen
  modal when a page sheet would be cramped. Done and system dismissal still close
  the sheet; changes apply immediately.
- Accessibility/layout: larger text stacks switch rows; custom actions have at
  least 44-point iOS / 48-dp Android target heights. More and Stories reserve the
  measured navigation height, and the WebView stops reserving bottom navigation
  space when the Android rail or keyboard is active. Status bar style follows
  system appearance independently of palette color values.

Source changes are limited to the native App shell, theme, TabBar, More, Stories,
FocusControls and the shared SettingsSwitch wrapper, on top of the preceding
Liquid Glass work. Shared routes, injected page code, account actions, settings
persistence and the single mounted WebView remain in place. No dependency was
added. These React Native controls are not represented as stock Material 3
components or verified SF Symbols.

Validation: 211 core tests, workspace/native type checks and diff checks pass.
Static body/secondary/accent text against settings surfaces and white text on
filled buttons meet at least 4.5:1 in all four platform/appearance palettes.
This calculation does not verify contrast over live glass content.
Both iOS and Android production JavaScript/Hermes exports pass. Native device
acceptance remains separate: device screenshots, screen readers, system gestures and native glass
rendering still need on-device checks. No native binary, commit, push or release
was produced for this follow-up.

Platform references: [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials),
[Android navigation](https://developer.android.com/develop/ui/compose/components/navigation-bar),
[React Native Switch](https://reactnative.dev/docs/switch) and
[Modal](https://reactnative.dev/docs/modal).

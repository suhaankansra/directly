Directly browser extensions 0.1.0 — free and open source under MIT.

### Downloads

| File | What to install |
| --- | --- |
| `directly-chromium-0.1.0.zip` | Extract and Load unpacked in Chrome, Edge, Brave, or Arc with Developer mode enabled. |
| `directly-firefox-unsigned-0.1.0.zip` | Extract and load manifest.json through about:debugging → This Firefox. Temporary until Firefox restarts; permanent installation requires Mozilla signing. |
| `directly-safari-macos-unsigned.zip` | Actual universal Intel/Apple Silicon Mac app with its Safari extension embedded. Unsigned and not notarized; developer installation only. |
| `directly-safari-macos-xcode.zip` | Generated Safari Mac Xcode project for building/signing with your own Apple team. |
| `directly-safari-resources-0.1.0.zip` | Safari WebExtension source bundle, not an app. |
| `INSTALL.md` | Installation steps and remaining limitations. |
| `SHA256SUMS.txt` | Checksums for the downloadable packages and instructions. |

### Features

DM-focused Instagram browsing with feed, Reels, and Explore restrictions; optional Stories access; shared Focus controls; local settings; no Directly backend. Browser packages include the MIT license.

### Installation limits

These are GitHub distribution builds, **not Chrome Web Store, Mozilla-signed, or App Store releases**. Safari's Mac app requires developer setup (Allow Unsigned Extensions); macOS may block the downloaded unsigned app. Build/sign the included Xcode project if needed. This release does not contain an iPhone Safari app; generating and signing that app requires Xcode and your own Apple team.

The automated release checks shared core tests, TypeScript, and extension integration behavior and compiles Safari's Mac app. Live signed-in inbox/send/back and Stories behavior across all browsers still need device acceptance testing. This release does not claim those tests have passed.

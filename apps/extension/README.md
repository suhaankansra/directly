# Directly browser beta

Free, open-source software under the repository's MIT license. These are rough,
unsigned developer builds, not published store releases. They share the route
protection, Stories controls, and Focus settings in `packages/core`.

## Build all three

From the repository root:

```sh
pnpm --filter @directly/extension package:beta
```

Bundles: `apps/extension/dist/chrome`, `dist/firefox`, and `dist/safari`.
Shareable ZIPs and these instructions: `apps/extension/dist/beta`.
Each ZIP contains its manifest at the root and includes the MIT license.

## Chromium (Chrome, Edge, Brave, Arc)

Extract `directly-chromium-beta.zip`. Open your browser's extensions page
(`chrome://extensions` or `edge://extensions`), enable Developer mode, and choose
**Load unpacked**. Select the extracted folder containing `manifest.json`.
Reload existing Instagram tabs after installing.

## Firefox

Extract `directly-firefox-beta.zip`. Open `about:debugging`, choose **This Firefox**,
then **Load Temporary Add-on**, and select the extracted `manifest.json`.
This temporary installation is removed when Firefox restarts. The ZIP is unsigned;
permanent normal-browser installation requires Mozilla signing. The beta now uses
`directly@suhaankansra.github.io` as its add-on ID, replacing the old placeholder;
settings from the old temporary add-on may not carry over.

## Safari

`directly-safari-beta.zip` is a WebExtension resource bundle, not a signed Mac app
or iPhone installation file. On Safari versions supporting temporary WebExtension
folder installation, use Safari's extension developer controls to load the
extracted folder. Otherwise generate Apple's app wrapper with full Xcode:

```sh
pnpm --filter @directly/extension package:safari
```

This uses Apple's packager/converter and puts the generated Xcode project under
`apps/extension/dist/safari-project`. Open that project, choose your team and the
Mac or iOS app scheme, and build/run it. Enable Directly in Safari's Extensions
settings and grant access only to Instagram. Local unsigned Mac builds may need
**Allow Unsigned Extensions** in Safari's developer settings. An iPhone build
needs device signing. This repository does not supply a signing identity.

Apple instructions: https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension

## Beta acceptance checks

Verify in each browser with your own Instagram session: inbox, opening a thread,
sending a message, returning to the inbox, blocking feed/Reels/Explore, changing
Focus settings, and opening/exiting an allowed Story. Never share credentials or
message contents in bug reports. Passing automated tests does not verify live
Instagram markup or Safari's native wrapper. Disable the extension if the inbox
becomes unusable. Do not install multiple copies in the same browser profile.

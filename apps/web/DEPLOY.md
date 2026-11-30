# Deploy Directly's website

This is a static site: no secrets, backend, framework, analytics, or external fonts.
Application downloads are served by GitHub Releases.

## Recommended: Netlify

For the quickest manual deploy, unzip `directly-website.zip` and drag the extracted
folder containing `index.html` onto https://app.netlify.com/drop.

For automatic deploys, import the GitHub repository. Leave the base directory at
repository root. The root `netlify.toml` supplies the build command
`node apps/web/scripts/build.mjs` and publish directory `apps/web/dist`.

## Vercel

Import the GitHub repository and set **Root Directory** to `apps/web` and
**Framework Preset** to **Other**. Its `vercel.json` configures a dependency-free
build and the `dist` output directory. No environment variables are needed.

## Local build / preview

From the repository root:

```sh
node apps/web/scripts/build.mjs
node apps/web/scripts/serve.mjs
```

Open http://127.0.0.1:4320. To package for manual upload, ZIP the contents of
`apps/web/dist`, with `index.html` at the archive root.

The existing GitHub Pages workflow remains available. This task does not deploy,
change your domain, or create a hosting account. After choosing a domain, add its
absolute URL to social-preview metadata if desired.

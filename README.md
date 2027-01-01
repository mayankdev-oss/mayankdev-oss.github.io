# Kibi at meownk.me

The static product site for Kibi on Windows. This repository contains the website, illustrated hero and app screenshots. The application source is private. For source access or collaboration, email mayankjoshi283@outlook.com.

[Windows installer and SHA-256 checksum](https://github.com/mayankdev-oss/mayankdev-oss.github.io/releases/latest)

## Preview

Open `index.html` directly or run `python -m http.server 8080` from this directory. The HTML, CSS, JavaScript, images and fonts are local. No framework or build step is needed for the page.

## Hosting

Cloudflare Workers Static Assets serves `meownk.me`. A Worker passes unmatched paths through to the original GitHub Pages host. GitHub Pages also publishes the site from the root of `main`, via the existing CNAME.

To release a change, push the tested website to `main` and run `npx wrangler deploy` from this directory with access to the Cloudflare zone. Wrangler runs `node build.mjs` to copy only the website files into `dist/`. Pushing to GitHub alone updates the fallback.

When updating the app release, verify the installer and checksum first. Publish only those two files as release assets here, then update the version, sizes and the file picker’s data-bytes and data-sha256 attributes in index.html. The download links follow the latest public GitHub release.

## Credits

The [Bloom Landscape](https://github.com/poyrazavsever/copy-any-ui/tree/main/blocks/bloom-landscape) hero informed the composition. The campus illustration was generated for Kibi using its in-app artwork as a reference. Icons by Lucide, typography by Fraunces and DM Sans. Font and icon licenses are in `assets`.

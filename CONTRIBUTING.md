# Contributing to subgrab

Thanks for your interest! subgrab is intentionally tiny — the entire app is a
single `index.html` with no build step, no framework, and no bundler.

## Getting set up

1. Fork and clone the repo.
2. Serve it locally (ES module workers need an http origin, so `file://` won't work):
   ```bash
   python3 -m http.server 8787   # or: npx serve .
   ```
3. Open the printed URL and test with a video that has subtitle tracks.

## Project layout

- `index.html` — UI, logic, styles. This is where almost all changes go.
- `sw.js` — service worker (offline caching). Bump `CACHE_VERSION` if you change
  anything it precaches under `vendor/`.
- `lib/subparse.js` — the pure FFmpeg-log parser, split out so it can be unit-tested
  without a browser. (`lib/package.json` just marks it as an ES module for Node.)
- `test/` — Node's built-in test runner, no dependencies. Run it with:
  ```bash
  node --test
  ```
- `vendor/` — bundled FFmpeg engine, helpers, and fonts. Don't hand-edit these;
  update them from upstream and keep `THIRD-PARTY-NOTICES.md` in sync.
- `_headers` — Cloudflare caching + security headers (read automatically on deploy).

## Guidelines

- **Keep it dependency-free in the browser.** No frameworks or runtime packages —
  part of the point is that it's one auditable file.
- **Match the existing style.** Plain modern JS, small focused functions, the
  existing CSS-variable theming.
- **Preserve the privacy guarantee.** No analytics, no third-party network calls,
  nothing that uploads user files.
- **Test the real path** — load a video with multiple subtitle tracks (and ideally
  a bitmap track) and confirm extraction, preview, download, and the zip all work.
- **Accessibility & motion** — keep keyboard focus states and the
  `prefers-reduced-motion` handling intact.

## Pull requests

Keep PRs focused and describe what you changed and how you tested it. If you touch
anything under `vendor/`, note the upstream version and update the notices file.

By contributing, you agree your contributions are licensed under the project's
[MIT License](LICENSE).

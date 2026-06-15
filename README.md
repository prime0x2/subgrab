# subgrab

**Pull subtitles out of a video — entirely in your browser.**

subgrab extracts embedded subtitle tracks from video files and hands them back as
clean `.srt` / `.vtt`. The video never leaves your tab: everything runs locally on
[FFmpeg compiled to WebAssembly](https://github.com/ffmpegwasm/ffmpeg.wasm). No
upload, no server, no account. After your first visit it works fully offline.

> Drop a `.mkv` / `.mp4` / `.mov` / `.webm` that has subtitle tracks baked into the
> container, and download the text tracks as subtitle files. One file or many.

- 🔒 **Private by design** — files are processed in-memory in the browser; nothing is sent anywhere.
- 📴 **Works offline** — installable PWA; the engine is cached on first load.
- 🧰 **No build step** — it's a single static `index.html`. Host it anywhere.
- 🎬 **Batch** — drop multiple videos, download all results as a `.zip`.
- 🌗 **Light/dark theme**, keyboard accessible, respects reduced-motion.

---

## How it works

| Piece | Role |
| --- | --- |
| `index.html` | The entire app — UI, logic, and styles in one file. |
| `vendor/core/` | FFmpeg compiled to WebAssembly (`ffmpeg-core.wasm`, ~31 MB raw / ~9 MB over the wire after compression). |
| `vendor/ffmpeg/`, `vendor/util/` | The `@ffmpeg/ffmpeg` wrapper + worker and `@ffmpeg/util` helpers (MIT). |
| `vendor/fonts/` | Self-hosted Space Grotesk + JetBrains Mono. |
| `sw.js` | Service worker — precaches the app shell + engine for offline use. |
| `manifest.json` | PWA manifest. |

When you add a file, subgrab runs `ffmpeg -i` to probe its subtitle streams, then
demuxes each text track (no video re-encode — it's fast). Text codecs
(SubRip, ASS/SSA, mov_text, WebVTT, …) are converted to `.srt` and offered as
`.srt`, `.vtt`, copy-to-clipboard, and an inline caption preview. Bitmap subtitles
(Blu-ray PGS, DVD VobSub) are images, so they can only be pulled out in raw form —
turning those into text needs OCR, which is out of scope here.

### A note on the engine build

subgrab ships the **single-threaded** FFmpeg core. That's a deliberate choice: the
multi-threaded core needs `SharedArrayBuffer`, which forces cross-origin isolation
(`COOP`/`COEP`) headers and complicates hosting. The single-threaded core needs
**none of that** — subgrab runs on any plain static host with no special headers.
Subtitle demux isn't CPU-bound, so the single thread is plenty.

---

## Run it locally

It's a static site, so any local server works. Pick one:

```bash
# Python (already on macOS/Linux, nothing to install)
python3 -m http.server 8787

# or Node, if you prefer
npx serve .
```

Then open the printed URL. Opening `index.html` directly via `file://` will **not**
work — ES module workers require an `http(s)` origin.

---

## Hosting

It's static files — host them on anything (Cloudflare Pages, Netlify, GitHub Pages,
any web server). No build step. The included `_headers` file sets sensible caching
and security headers on hosts that read it (Cloudflare/Netlify); it's optional.

**Updating a deployed copy:** the HTML is served always-revalidate, so content
changes show up on the next online visit automatically. If you change anything
under `vendor/` (the engine or fonts), bump `CACHE_VERSION` in `sw.js` so the
service worker re-primes its cache.

---

## Supported input

**Containers:** `.mkv`, `.mp4`, `.mov`, `.webm`, `.avi`, `.ts`, `.m4v` and anything
else FFmpeg can demux that holds subtitle streams.

**Text subtitles → `.srt` / `.vtt`:** SubRip, ASS/SSA, mov_text, WebVTT, and other
text codecs.

**Bitmap subtitles → raw only:** Blu-ray PGS (`.sup`), DVD VobSub (`.sub`), DVB.
These are images; converting them to text requires OCR (not included).

### Limitations

- The whole video is held in memory while FFmpeg reads it, so input is capped at
  **500 MB per file** (over-limit files are skipped with a message). Demux itself is
  fast — it does not re-encode video.
- **Mobile is tighter.** Mobile Safari/Chrome have far less memory headroom than
  desktop, so a file well under 500 MB can still exhaust the tab on a phone. Desktop
  is the reliable target for larger files.
- VobSub extraction emits a single `.sub` stream without its companion `.idx`, so
  the raw output may not be directly usable by all players.

---

## Privacy

There are no analytics, no third-party requests, and no network calls beyond
loading the app's own files from the host you deploy to. The engine and fonts are
self-hosted; once cached, subgrab runs with the network fully off.

---

## Contributing

Issues and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). The whole app
is `index.html`; there's no build, no framework, and no toolchain to learn.

## License

subgrab's own source is [MIT](LICENSE). Bundled third-party components (FFmpeg, the
`@ffmpeg/*` packages, and the fonts) keep their own licenses — **FFmpeg in
particular is (L)GPL** — see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

---

Built by [prime0x2](https://prime0x2.dev/)

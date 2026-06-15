# Third-party notices

subgrab bundles the following third-party components under `vendor/`. They are
**not** covered by subgrab's MIT license — each keeps its own terms, reproduced
or referenced below. If you redistribute subgrab (including by deploying it),
you are redistributing these too and must honor their licenses.

---

## FFmpeg — `vendor/core/ffmpeg-core.{js,wasm}`

A WebAssembly build of [FFmpeg](https://ffmpeg.org/), produced by the
[ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) project.

- **License:** FFmpeg is licensed under the **GNU LGPL v2.1+**, with portions
  under the **GNU GPL v2+** when the build enables GPL components. The exact
  license of this binary depends on the flags it was compiled with. The
  prebuilt `@ffmpeg/core` packages published by ffmpeg.wasm are typically
  **GPL** builds — treat this binary as **GPL-licensed** unless you rebuilt it
  yourself from known LGPL flags.
- **Source:** https://github.com/ffmpegwasm/ffmpeg.wasm and https://github.com/FFmpeg/FFmpeg
- **What this means for you:** You may use and redistribute the binary, but you
  must keep its license intact and make the corresponding source available (a
  pointer to the upstream repos above satisfies this). You may **not**
  relicense the binary under MIT.

> Action item for the maintainer: confirm which core build you vendored
> (LGPL vs GPL) and, if you want to keep subgrab's own code permissive, ensure
> you are comfortable distributing a GPL binary alongside it. Bundling a GPL
> binary with MIT app code is fine as long as the binary is kept as a separate,
> independently-licensed file — which it is here.

## @ffmpeg/ffmpeg — `vendor/ffmpeg/*`

The JavaScript wrapper / worker that drives the core.

- **License:** MIT
- **Source:** https://github.com/ffmpegwasm/ffmpeg.wasm (packages/ffmpeg)

## @ffmpeg/util — `vendor/util/*`

Helper utilities (`fetchFile`, `toBlobURL`).

- **License:** MIT
- **Source:** https://github.com/ffmpegwasm/ffmpeg.wasm (packages/util)

## Space Grotesk — `vendor/fonts/space-grotesk-*.woff2`

- **License:** SIL Open Font License 1.1
- **Source:** https://github.com/floriankarsten/space-grotesk

## JetBrains Mono — `vendor/fonts/jetbrains-mono-*.woff2`

- **License:** SIL Open Font License 1.1
- **Source:** https://github.com/JetBrains/JetBrainsMono

---

If you add or update any vendored asset, please keep this file in sync.

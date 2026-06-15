// Pure parsing of ffmpeg's `-i` log into a list of subtitle streams.
// Kept in its own module so it can be unit-tested without a browser or the engine
// (see test/subparse.test.mjs). No DOM, no ffmpeg — just string in, objects out.

const STREAM_RE = /Stream #0:(\d+)(?:\[[^\]]*\])?(?:\(([^)]*)\))?: Subtitle:\s*([^\s,(]+)/;
const TITLE_RE = /^\s*title\s*:\s*(.+)$/i;

/**
 * @param {string[]} lines - ffmpeg log lines (one entry per line)
 * @returns {Array<{lang:string, codec:string, title:string, sIndex:number}>}
 *   sIndex is the 0-based position among subtitle streams, which is what
 *   `ffmpeg -map 0:s:N` expects.
 */
export function parseSubStreams(lines) {
  const subs = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(STREAM_RE);
    if (!m) continue;

    // ffmpeg prints the stream's title on a *following* metadata line, not on the
    // Stream line itself. Scan forward until the next stream entry to find it.
    let title = "";
    for (let j = i + 1; j < lines.length; j++) {
      if (/Stream #\d+:/.test(lines[j])) break;
      const tm = lines[j].match(TITLE_RE);
      if (tm) { title = tm[1].trim(); break; }
    }

    subs.push({ lang: (m[2] || "und").trim(), codec: m[3].toLowerCase(), title });
  }
  subs.forEach((s, idx) => (s.sIndex = idx));
  return subs;
}

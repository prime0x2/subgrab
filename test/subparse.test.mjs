// Unit tests for the subtitle-stream parser. Zero dependencies — run with:
//   node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSubStreams } from "../lib/subparse.js";

// A realistic chunk of `ffmpeg -i` stderr, with the quirks that matter:
// language in parens, title on a *following* metadata line, a stream-index prefix
// like [0x2], a bitmap codec, and an untagged stream that should default to "und".
const SAMPLE = `
Input #0, matroska,webm, from 'input.mkv':
  Stream #0:0: Video: h264 (High), yuv420p, 1920x1080
  Stream #0:1(eng): Audio: aac, 48000 Hz, stereo
  Stream #0:2(eng): Subtitle: subrip (default)
    Metadata:
      title           : English (SDH)
  Stream #0:3(spa): Subtitle: ass
    Metadata:
      title           : Español
  Stream #0:4: Subtitle: subrip
  Stream #0:5[0x5](jpn): Subtitle: hdmv_pgs_subtitle
`.split("\n");

test("finds every subtitle stream, ignoring video/audio", () => {
  const subs = parseSubStreams(SAMPLE);
  assert.equal(subs.length, 4);
});

test("sIndex is sequential among subtitle streams (what 0:s:N needs)", () => {
  const subs = parseSubStreams(SAMPLE);
  assert.deepEqual(subs.map((s) => s.sIndex), [0, 1, 2, 3]);
});

test("parses language, lowercased codec, and the title on the next line", () => {
  const [first] = parseSubStreams(SAMPLE);
  assert.equal(first.lang, "eng");
  assert.equal(first.codec, "subrip");
  assert.equal(first.title, "English (SDH)"); // regression guard for the title bug
});

test("non-ascii titles survive", () => {
  const subs = parseSubStreams(SAMPLE);
  assert.equal(subs[1].title, "Español");
});

test("untagged stream defaults lang to 'und' and has no title", () => {
  const subs = parseSubStreams(SAMPLE);
  assert.equal(subs[2].lang, "und");
  assert.equal(subs[2].title, "");
});

test("bitmap codec is captured for downstream raw handling", () => {
  const subs = parseSubStreams(SAMPLE);
  assert.equal(subs[3].codec, "hdmv_pgs_subtitle");
  assert.equal(subs[3].lang, "jpn");
});

test("a title from a later stream does not leak into an earlier one", () => {
  const lines = [
    "  Stream #0:2(eng): Subtitle: subrip",
    "  Stream #0:3(fre): Subtitle: ass",
    "    Metadata:",
    "      title           : French",
  ];
  const subs = parseSubStreams(lines);
  assert.equal(subs[0].title, ""); // eng has no title block of its own
  assert.equal(subs[1].title, "French");
});

test("empty input yields no streams", () => {
  assert.deepEqual(parseSubStreams([]), []);
});

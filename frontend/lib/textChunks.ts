// ── Spoken chapter title ─────────────────────────────────────────────────────
//
// The player reads the chapter title before the chapter text. Every path that
// turns a chapter into SPOKEN chunks must go through buildSpeechText first, so
// chunk indices mean the same thing everywhere (progress, resume, seek, the
// listen page's text highlight, backend-audio prefetch keys):
//   - JS: ListenPageClient (track text, highlight, Java queue, audio prefetch)
//   - Java: SpeechText.build (TtsPlaybackService self-fetch + session restore)
//   - Python: build_speech_text (backend /api/tts/chapter-audio)
// The three MUST stay identical in behaviour — Java's chunk indices are read
// back by JS (see docs/android-player.md, I10). The title folds into chunk 0
// (it is just the first sentence), so chunk counts stay ~20.
//
// The title is NOT added when the text already opens with a heading. Most
// imported books carry "Chương N: …" as their first line, and some carry a
// heading that disagrees with the stored title (title "Chương 2", text
// "Chương 1472: …"); announcing the stored title there would read two headings.

/** Shown when a chapter has no title; never spoken. Compared normalised. */
const TITLE_PLACEHOLDERS = new Set(["truyệnaudio", "đang phát"]);
/** A first line that is itself a chapter heading ("Chương 12", "Chapter 3"). */
const HEADING_LINE =
  /^(chương|chuong|chapter|hồi|hoi|quyển|quyen|tiết|tiet|phần|phan)\s*\d+/;
const TRIM_ENDS = /^[ \t\r\n]+|[ \t\r\n]+$/g;
const ENDS_WITH_PAUSE = /[.!?…:;]$/;
const HAS_WORD = /[\p{L}\p{N}]/u;

/** Lowercase letters and digits only, single-spaced: for comparisons. */
function normalizeForCompare(s: string): string {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * The text the player speaks for a chapter: its title as the first sentence,
 * then the chapter text. Returns `text` unchanged when there is no usable
 * title, when the text has nothing to speak (so empty chapters stay empty),
 * or when the text already opens with a heading.
 */
export function buildSpeechText(
  title: string | null | undefined,
  text: string,
): string {
  const t = (title ?? "").replace(TRIM_ENDS, "");
  const nt = normalizeForCompare(t);
  if (!nt || TITLE_PLACEHOLDERS.has(nt) || !HAS_WORD.test(text)) return text;

  // First line that has any letter or digit in it.
  let first = "";
  for (const line of text.split("\n")) {
    const n = normalizeForCompare(line);
    if (n) {
      first = n;
      break;
    }
  }
  if (
    first.startsWith(nt) ||
    (first.length >= 4 && nt.startsWith(first)) ||
    HEADING_LINE.test(first)
  ) {
    return text;
  }
  return `${t}${ENDS_WITH_PAUSE.test(t) ? "" : "."}\n\n${text}`;
}

/**
 * Split text into approximately `targetCount` chunks at sentence boundaries.
 * `hardMaxLen` caps each chunk's character count (TTS engine stability limit).
 *
 * Default: 20 chunks per chapter so each chunk = 5% of progress.
 * Native TTS engines handle long text well; chunking is mainly
 * for progress tracking and seek granularity.
 */
export function splitIntoChunks(
  text: string,
  targetCount = 20,
  hardMaxLen = 4000,
): string[] {
  const sentences = text.match(/[^.!?\n]+[.!?\n]*/g) ?? [text];
  // Target size: evenly divide total length, but never below 50 chars per chunk
  const softMaxLen = Math.max(Math.ceil(text.length / targetCount), 50);
  const maxLen = Math.min(softMaxLen, hardMaxLen);

  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur.length + s.length > maxLen && cur.length > 0) {
      chunks.push(cur.trim());
      cur = s;
    } else {
      cur += s;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.filter(Boolean);
}

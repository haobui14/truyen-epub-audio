"""The text the player speaks for a chapter: its title, then the chapter text.

Python port of ``buildSpeechText`` in frontend/lib/textChunks.ts (and of
``SpeechText.build`` in the Android service). Keep the three identical in
behaviour; frontend/lib/speechTextCases.json is the shared test table, run by
tests/test_speech_text.py.

The title is not added when the text already opens with a heading: most
imported books carry "Chương N: ..." as their first line, and some carry a
heading that disagrees with the stored title, which would read two headings.
"""

from __future__ import annotations

import re
import unicodedata

# Shown when a chapter has no title ("TruyệnAudio", "Đang phát..."); never spoken.
_TITLE_PLACEHOLDERS = {"truyệnaudio", "đang phát"}
# A first line that is itself a chapter heading ("Chương 12", "Chapter 3").
_HEADING_LINE = re.compile(
    r"^(chương|chuong|chapter|hồi|hoi|quyển|quyen|tiết|tiet|phần|phan)\s*[0-9]+"
)
_NOT_WORD = re.compile(r"[\W_]+")  # anything but a letter or digit
_HAS_WORD = re.compile(r"[^\W_]")
_ENDS_WITH_PAUSE = re.compile(r"[.!?…:;]\Z")
_TRIM_ENDS = re.compile(r"^[ \t\r\n]+|[ \t\r\n]+\Z")


def _normalize_for_compare(s: str) -> str:
    """Lowercase letters and digits only, single-spaced."""
    n = unicodedata.normalize("NFC", s).lower()
    return _NOT_WORD.sub(" ", n).strip(" ")


def build_speech_text(title: str | None, text: str) -> str:
    """Title as the first sentence, then ``text``.

    Returns ``text`` unchanged when there is no usable title, when the text has
    nothing to speak, or when the text already opens with a heading.
    """
    t = _TRIM_ENDS.sub("", title or "")
    nt = _normalize_for_compare(t)
    if not nt or nt in _TITLE_PLACEHOLDERS or not _HAS_WORD.search(text or ""):
        return text

    first = ""
    for line in text.split("\n"):
        n = _normalize_for_compare(line)
        if n:
            first = n
            break
    if (
        first.startswith(nt)
        or (len(first) >= 4 and nt.startswith(first))
        or _HEADING_LINE.search(first)
    ):
        return text
    return f"{t}{'' if _ENDS_WITH_PAUSE.search(t) else '.'}\n\n{text}"

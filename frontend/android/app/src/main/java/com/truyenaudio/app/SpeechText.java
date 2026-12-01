package com.truyenaudio.app;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * The text the player speaks for a chapter: its title as the first sentence,
 * then the chapter text.
 *
 * <p>Java port of {@code buildSpeechText} in frontend/lib/textChunks.ts. It MUST
 * stay identical in behaviour: JS pushes chunks it built with the TS version,
 * Java builds chunks itself on self-fetch and session restore, and both sides
 * read the same chunk indices for progress and seek (docs/android-player.md,
 * I10). frontend/lib/speechTextCases.json is the shared test table.
 *
 * <p>Vietnamese literals below are written as unicode escapes so the build's
 * source encoding cannot change them.
 */
final class SpeechText {
    private SpeechText() {}

    /** Shown when a chapter has no title ("TruyệnAudio", "Đang phát..."); never spoken. */
    private static final Set<String> TITLE_PLACEHOLDERS = new HashSet<>(Arrays.asList(
            "truyệnaudio",
            "đang phát"));

    /** A first line that is itself a chapter heading ("Chương 12", "Chapter 3"). */
    private static final Pattern HEADING_LINE = Pattern.compile(
            "^(chương|chuong|chapter|hồi|hoi|quyển|quyen|tiết|tiet|phần|phan)\\s*\\d+");
    private static final Pattern NOT_WORD = Pattern.compile("[^\\p{L}\\p{N}]+");
    private static final Pattern HAS_WORD = Pattern.compile("[\\p{L}\\p{N}]");
    private static final Pattern ENDS_WITH_PAUSE = Pattern.compile("[.!?…:;]$");
    private static final Pattern TRIM_ENDS = Pattern.compile("^[ \\t\\r\\n]+|[ \\t\\r\\n]+$");

    /** Lowercase letters and digits only, single-spaced: for comparisons. */
    static String normalizeForCompare(String s) {
        String n = Normalizer.normalize(s, Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
        return NOT_WORD.matcher(n).replaceAll(" ").trim();
    }

    /**
     * Returns {@code text} unchanged when there is no usable title, when the
     * text has nothing to speak (so empty chapters stay empty and are still
     * skipped), or when the text already opens with a heading.
     */
    static String build(String title, String text) {
        if (text == null) return "";
        String t = TRIM_ENDS.matcher(title == null ? "" : title).replaceAll("");
        String nt = normalizeForCompare(t);
        if (nt.isEmpty() || TITLE_PLACEHOLDERS.contains(nt) || !HAS_WORD.matcher(text).find()) {
            return text;
        }

        // First line that has any letter or digit in it.
        String first = "";
        for (String line : text.split("\n")) {
            String n = normalizeForCompare(line);
            if (!n.isEmpty()) {
                first = n;
                break;
            }
        }
        if (first.startsWith(nt)
                || (first.length() >= 4 && nt.startsWith(first))
                || HEADING_LINE.matcher(first).find()) {
            return text;
        }
        return t + (ENDS_WITH_PAUSE.matcher(t).find() ? "" : ".") + "\n\n" + text;
    }
}

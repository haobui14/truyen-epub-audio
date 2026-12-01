import { describe, expect, it } from "vitest";
import { buildSpeechText, splitIntoChunks } from "./textChunks";
// The same cases run against the Java port (SpeechText.java) and the backend
// (build_speech_text), so the three stay identical in behaviour.
import cases from "./speechTextCases.json";

describe("buildSpeechText", () => {
  for (const c of cases) {
    it(c.name, () => {
      expect(buildSpeechText(c.title, c.text)).toBe(c.expected);
    });
  }

  it("treats a missing title like no title", () => {
    expect(buildSpeechText(undefined, "Một ngày nọ.")).toBe("Một ngày nọ.");
    expect(buildSpeechText(null, "Một ngày nọ.")).toBe("Một ngày nọ.");
  });
});

describe("spoken chunks with a title", () => {
  const body = Array.from(
    { length: 120 },
    (_, i) => `Câu thứ ${i + 1} kể tiếp câu chuyện trong chương này.`,
  ).join(" ");

  it("folds the title into chunk 0 and keeps the chunk count", () => {
    const plain = splitIntoChunks(body);
    const spoken = splitIntoChunks(buildSpeechText("Chương 3: Gặp lại", body));
    expect(spoken[0].startsWith("Chương 3: Gặp lại.")).toBe(true);
    expect(Math.abs(spoken.length - plain.length)).toBeLessThanOrEqual(1);
  });

  it("leaves chunking untouched when the text has its own heading", () => {
    const withHeading = `Chương 3: Gặp lại\n${body}`;
    expect(
      splitIntoChunks(buildSpeechText("Chương 3: Gặp lại", withHeading)),
    ).toEqual(splitIntoChunks(withHeading));
  });
});

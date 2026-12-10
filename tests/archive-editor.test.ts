import { describe, expect, it } from "vitest";
import {
  parseArchive,
  saveEntry,
  serializeArchive,
} from "@/lib/archive-editor";
const original = {
  id: "first",
  title: "첫 기록",
  date: "2026-12-10",
  type: "TECH_TALK",
  summary: "",
  body: "본문",
};
describe("아카이브 파일 편집", () => {
  it("기존 기록을 보존하며 추가·수정하고 다운로드 파일을 재불러온다", () => {
    const initial = parseArchive(JSON.stringify([original]));
    const added = saveEntry(
      initial,
      { ...original, id: "second", type: "EVENT" },
      null,
    );
    const edited = saveEntry(
      added,
      { ...original, title: "수정한 기록" },
      "first",
    );
    expect(initial[0].title).toBe("첫 기록");
    expect(parseArchive(serializeArchive(edited))).toEqual(edited);
    expect(edited).toHaveLength(2);
    expect(edited[1].id).toBe("second");
    expect(
      parseArchive(
        serializeArchive(edited.filter((item) => item.id !== "first")),
      ),
    ).toEqual([edited[1]]);
  });
  it("중복 추가·없는 글 수정·ID 변경·깨진 파일을 거절한다", () => {
    const initial = parseArchive(JSON.stringify([original]));
    expect(() => saveEntry(initial, original, null)).toThrow();
    expect(() => saveEntry([], original, "first")).toThrow();
    expect(() =>
      saveEntry(initial, { ...original, id: "changed" }, "first"),
    ).toThrow();
    expect(() => parseArchive("{")).toThrow();
    expect(() => parseArchive(JSON.stringify([original, original]))).toThrow();
  });
});

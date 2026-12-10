import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { archiveSchema, entrySchema } from "@/lib/content";
import { Markdown, safeMarkdownUrl } from "@/components/markdown";
const entry = {
  id: "test-session",
  title: "검증용 기록",
  date: "2026-12-10",
  type: "EVENT",
  summary: "요약",
  body: "본문",
};
describe("정적 콘텐츠 무결성", () => {
  it("날짜와 ID 중복을 검증한다", () => {
    expect(entrySchema.safeParse(entry).success).toBe(true);
    expect(
      entrySchema.safeParse({ ...entry, date: "2026-02-30" }).success,
    ).toBe(false);
    expect(archiveSchema.safeParse([entry, entry]).success).toBe(false);
    expect(entrySchema.safeParse({ ...entry, id: "../private" }).success).toBe(
      false,
    );
  });
  it("Markdown의 실행 가능한 HTML과 URL을 차단한다", () => {
    for (const url of [
      "javascript:alert(1)",
      "data:text/html,test",
      "//evil.test",
      "/images/../private",
      "https://user:secret@example.com",
    ])
      expect(safeMarkdownUrl(url)).toBe("");
    expect(safeMarkdownUrl("/images/session.png")).toContain(
      "/images/session.png",
    );
    const html = renderToStaticMarkup(
      <Markdown>
        {
          "<script>alert(1)</script>\n\n[링크](javascript:alert%281%29)\n\n![이미지](/images/session.png)"
        }
      </Markdown>,
    );
    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("/images/session.png");
  });
});

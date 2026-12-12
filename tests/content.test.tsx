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

describe("사진 파일명과 경로 보호", () => {
  it("공백·괄호·한글과 인코딩된 경로를 렌더링한다", () => {
    const path = "/images/sessions/aws%20%282%29.png";
    expect(safeMarkdownUrl("/images/sessions/aws (2).png")).toContain(path);
    expect(safeMarkdownUrl(path)).toContain(path);
    expect(safeMarkdownUrl("/images/사진.png")).toContain(
      "%EC%82%AC%EC%A7%84.png",
    );
    const html = renderToStaticMarkup(
      <Markdown>{"![test file](</images/sessions/aws (2).png>)"}</Markdown>,
    );
    expect(html).toContain(path);
    expect(html).toContain("<img");
  });
  it("인코딩 우회와 잘못된 경로를 거부한다", () => {
    for (const path of [
      "/images/%2e%2e/private",
      "/images/%252e%252e/private",
      "/images/a%2fb.png",
      "/images/a%5cb.png",
      "/images/%00.png",
      "/images/%ZZ.png",
      "/images/./a.png",
    ])
      expect(safeMarkdownUrl(path)).toBe("");
  });
});

describe("문서 탐색", () => {
  it("중복 제목에도 고유한 heading ID를 부여하고 코드 복사를 제공한다", () => {
    const html = renderToStaticMarkup(
      <Markdown>
        {"## 같은 제목\n\n## 같은 제목\n\n```js\nconst x = 1;\n```"}
      </Markdown>,
    );
    const ids = [...html.matchAll(/id="(section-\d+)"/g)].map(
      (match) => match[1],
    );
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(html).toContain("코드 복사");
  });
});

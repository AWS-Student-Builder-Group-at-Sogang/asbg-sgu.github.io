import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ArchiveThumbnail } from "@/components/archive-thumbnail";
describe("아카이브 썸네일", () => {
  it("코드 예제와 안전하지 않은 이미지는 건너뛰고 실제 첫 이미지를 사용한다", () => {
    const html = renderToStaticMarkup(
      <ArchiveThumbnail
        body={
          "```md\n![예제](/images/code.png)\n```\n\n![차단](javascript:bad)\n\n![사진](</images/photo (1).png>)"
        }
      />,
    );
    expect(html).not.toContain("code.png");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("/images/photo%20%281%29.png");
  });
  it("참조 이미지와 사진이 없는 본문을 지원한다", () => {
    expect(
      renderToStaticMarkup(
        <ArchiveThumbnail
          body={"![사진][photo]\n\n[photo]: /images/photo.png"}
        />,
      ),
    ).toContain("/images/photo.png");
    expect(
      renderToStaticMarkup(<ArchiveThumbnail body="글만 있는 기록" />),
    ).not.toContain("<img");
  });
});

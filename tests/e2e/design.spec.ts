import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const widths = [1920, 1440, 1024, 768, 390];
test("공개 페이지 다섯 너비의 정렬과 상세 목차", async ({ page }, testInfo) => {
  const records: { id: string }[] = JSON.parse(
    await readFile("content/archive.json", "utf8"),
  );
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, path] of [
      ["home", "/"],
      ["sessions", "/sessions/"],
      ["about", "/about/"],
      ["team", "/core-team/"],
      ["detail", `/sessions/detail/?id=${records[0]?.id || "missing"}`],
    ]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const header = await page.locator(".site-header").boundingBox();
      const main = await page.locator("main").boundingBox();
      expect(header?.x).toBe(main?.x);
      expect(header?.width).toBe(main?.width);
      if (name === "home" || name === "sessions")
        await expect(
          page.getByRole("button", { name: "뒤로가기" }),
        ).toHaveCount(0);
      if (name === "detail" && records.length) {
        const headings = page.locator(
          ".article-body .markdown :is(h1,h2,h3,h4,h5,h6)",
        );
        if (await headings.count()) {
          const toc = page.locator(
            width <= 900 ? ".mobile-toc" : ".desktop-toc",
          );
          await expect(toc).toBeVisible();
          if (width <= 900) await toc.locator("summary").click();
          await toc.getByRole("link").first().click();
          await expect(toc.getByRole("link").first()).toHaveAttribute(
            "aria-current",
            "location",
          );
          expect(await headings.first().getAttribute("id")).toBe(
            new URL(page.url()).hash.slice(1),
          );
        }
      }
      await page.screenshot({
        path: testInfo.outputPath(`${name}-${width}.png`),
        fullPage: true,
      });
    }
  }
});

test("본문 코드 복사와 모바일 긴 표·코드", async ({
  page,
  context,
}, testInfo) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/sessions/manage/");
  await page
    .getByLabel("본문 (Markdown)")
    .fill(
      "## 시작\n\n> 인용문입니다.\n\n```js\nconst message = 'hello';\n```\n\n| 항목 | 설명 | 비고 |\n| --- | --- | --- |\n| 긴 내용 | 반응형 표 확인 | 내용 보존 |\n\n## 끝\n\n마지막 문단입니다.",
    );
  const preview = page.getByRole("region", { name: "미리보기" });
  await preview.getByRole("button", { name: "코드 복사" }).click();
  await expect(preview.getByRole("status")).toHaveText("복사했습니다");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "const message = 'hello';\n",
  );
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error("permission denied");
    };
  });
  await preview.getByRole("button", { name: "코드 복사" }).click();
  await expect(preview.getByRole("status")).toContainText(
    "복사하지 못했습니다",
  );
  await page.setViewportSize({ width: 390, height: 1000 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await preview.screenshot({
    path: testInfo.outputPath("markdown-mobile.png"),
  });
});

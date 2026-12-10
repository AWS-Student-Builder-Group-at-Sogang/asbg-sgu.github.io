import { test, expect } from "@playwright/test";
test("정적 공개 화면, 모바일 탐색, 없는 기록과 이전 회원 경로", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:3200"))
      external.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "클라우드의 경험",
  );
  await page
    .getByRole("navigation", { name: "주 메뉴" })
    .getByRole("link", { name: "세션 및 행사" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "세션 및 행사",
  );
  await page.getByLabel("기록 검색").fill("없는 내용");
  await expect(page.getByRole("status")).toContainText("0개의 기록");
  await page.goto("/sessions/detail/?id=missing");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "기록을 찾을 수 없습니다",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("navigation", { name: "주 메뉴" })
    .getByRole("link", { name: "Core Team" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Core Team");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const response = await page.goto("/login/");
  expect(response?.status()).toBe(404);
  expect(external).toEqual([]);
});

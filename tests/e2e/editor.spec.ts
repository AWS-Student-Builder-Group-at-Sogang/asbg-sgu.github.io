import { test, expect, type Download } from "@playwright/test";
import { readFile } from "node:fs/promises";
async function content(download: Download) {
  const path = await download.path();
  if (!path) throw new Error("다운로드 파일 없음");
  return JSON.parse(await readFile(path, "utf8"));
}
test("작성·미리보기·수정·삭제·파일 재불러오기와 공개 데이터 분리", async ({
  page,
}) => {
  await page.goto("/sessions/manage/");
  await page.getByLabel("기록 ID", { exact: true }).fill("test-record");
  await page.getByLabel("제목", { exact: true }).fill("검증용 행사");
  await page.getByLabel("날짜", { exact: true }).fill("2026-12-10");
  await page.getByLabel("유형", { exact: true }).selectOption("EVENT");
  await page
    .getByLabel("본문 (Markdown)")
    .fill("## 발표 기록\n\n안전한 **본문**");
  await expect(
    page
      .getByRole("region", { name: "미리보기" })
      .getByRole("heading", { name: "발표 기록" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "전체 archive.json 내려받기" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "작업본에 적용" }).click();
  await expect(page.getByRole("status")).toContainText(
    "공개 사이트는 아직 변경되지 않았습니다",
  );
  await page.getByLabel("제목", { exact: true }).fill("수정한 행사");
  await page.getByRole("button", { name: "작업본에 적용" }).click();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "전체 archive.json 내려받기" })
    .click();
  const exported = await content(await pending);
  expect(
    exported.find((entry: { id: string }) => entry.id === "test-record").title,
  ).toBe("수정한 행사");
  await page.reload();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "브라우저 작업본 불러오기" }).click();
  await expect(
    page.getByRole("button", { name: "수정한 행사 수정", exact: true }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("기존 archive.json 업로드").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "기존 입력과 작업본은 유지",
  );
  page.once("dialog", (dialog) => dialog.dismiss());
  await page
    .getByRole("button", { name: "수정한 행사 삭제", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "수정한 행사 수정", exact: true }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "수정한 행사 삭제", exact: true })
    .click();
  const deleted = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "전체 archive.json 내려받기" })
    .click();
  expect(
    (await content(await deleted)).some(
      (entry: { id: string }) => entry.id === "test-record",
    ),
  ).toBe(false);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("기존 archive.json 업로드").setInputFiles({
    name: "archive.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(exported)),
  });
  await expect(
    page.getByRole("button", { name: "수정한 행사 수정", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  page.once("dialog", (dialog) => dialog.accept());
  await page.goto("/sessions/");
  await expect(
    page.getByRole("link", { name: "수정한 행사", exact: true }),
  ).toHaveCount(0);
});

test("브라우저 저장 실패에도 작업본을 내려받을 수 있다", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("blocked", "QuotaExceededError");
    };
  });
  await page.goto("/sessions/manage/");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("기존 archive.json 업로드").setInputFiles({
    name: "archive.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify([
        {
          id: "preserved",
          title: "보존할 기록",
          date: "2026-12-10",
          type: "EVENT",
          summary: "",
          body: "본문",
        },
      ]),
    ),
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "브라우저에 작업본을 보관하지 못했습니다",
  );
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "전체 archive.json 내려받기" })
    .click();
  const saved = await content(await pending);
  expect(saved[0].title).toBe("보존할 기록");
});

test("서식 선택·사진 경로 삽입·날짜 칸 클릭", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLInputElement.prototype.showPicker = function () {
      this.dataset.pickerOpened = "true";
    };
  });
  await page.goto("/sessions/manage/");
  const date = page.getByLabel("날짜", { exact: true });
  await date.click({ position: { x: 30, y: 15 } });
  await expect(date).toHaveAttribute("data-picker-opened", "true");
  await expect(page.getByLabel("Markdown 본문 파일 업로드")).toHaveCount(0);
  const body = page.getByLabel("본문 (Markdown)");
  await body.fill("앞 강조 뒤");
  await body.evaluate((element: HTMLTextAreaElement) => {
    element.focus();
    element.setSelectionRange(2, 4);
    element.dispatchEvent(new Event("select", { bubbles: true }));
  });
  await page.getByRole("button", { name: "굵게", exact: true }).click();
  await expect(body).toHaveValue("앞 **강조** 뒤");
  await expect(
    page.getByRole("region", { name: "미리보기" }).locator("strong"),
  ).toHaveText("강조");
  await page.getByRole("button", { name: "사진", exact: true }).click();
  await page.getByLabel("사진 주소").fill("/images/sessions/aws (2).png");
  await page.getByLabel("사진 설명").fill("테스트 사진");
  await page.getByRole("button", { name: "본문에 넣기" }).click();
  await expect(
    page
      .getByRole("region", { name: "미리보기" })
      .getByRole("img", { name: "테스트 사진" }),
  ).toHaveAttribute("src", "/images/sessions/aws%20%282%29.png");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

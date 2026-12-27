import { expect, test } from "@playwright/test";

test("長いしおりを途中までスクロールしたとき，画面下部から作成・編集・更新できる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/create");
  await page.getByLabel("タイトル").fill("操作バーの確認");
  for (let i = 0; i < 5; i++) {
    if (i > 0) await page.getByRole("button", { name: "予定を追加" }).click();
    await page.getByLabel("予定", { exact: true }).last().fill(`観光地${i}`);
    await page.getByLabel("メモ").last().fill("見どころの紹介".repeat(25));
  }
  for (const name of ["作成する", "編集する", "更新する"]) {
    const action = page.getByRole(name === "編集する" ? "link" : "button", { name });
    await action.waitFor();
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(action).toBeInViewport({ ratio: 1 });
    await action.click();
  }
  await expect(page.getByText("観光地4")).toBeVisible();
});

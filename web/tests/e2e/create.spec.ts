import { expect, test } from "@playwright/test";

test.describe("作成ページ", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/create");
  });

  test("タイトル入力欄が表示される", async ({ page }) => {
    await expect(page.getByLabel("タイトル")).toBeVisible();
  });

  test("ヘッダーの「Tabiji」をクリックしたとき，/ に遷移する", async ({ page }) => {
    await page.locator("header").getByRole("link", { name: "Tabiji" }).click();
    await expect(page).toHaveURL("/");
  });

  test("フッターの「Tabiji」をクリックしたとき，/ に遷移する", async ({ page }) => {
    await page.getByRole("contentinfo").getByRole("link", { name: "Tabiji" }).click();
    await expect(page).toHaveURL("/");
  });

  test("タイトルを入力して「作成する」をクリックしたとき，/i/[id] に遷移する", async ({ page }) => {
    await page.getByLabel("タイトル").fill("沖縄旅行 2025年3月");
    await page.getByRole("button", { name: "作成する" }).click();
    await expect(page).toHaveURL(/\/i\//);
  });

  test("日程を切り替えて作成したとき，全日程の入力内容が保存される", async ({ page }) => {
    await page.getByLabel("タイトル").fill("日程切り替えテスト");
    await page.getByLabel("予定").fill("初日の予定");
    await page.getByRole("button", { name: "日程を追加" }).click();
    await page.getByLabel("日程を選択").getByText("2日目", { exact: true }).click();
    await page.getByLabel("予定").fill("2日目の予定");
    await page.getByRole("button", { name: "作成する" }).click();
    await page.waitForURL(/\/i\//);
    await expect(page.getByText("初日の予定")).toBeVisible();
    await expect(page.getByText("2日目の予定")).toBeVisible();
  });

  test("タイトルを空のまま「作成する」をクリックしたとき，エラートーストが表示される", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "作成する" }).click();
    await expect(page.getByText("タイトルは必須です")).toBeVisible();
  });
});

import { expect, type Locator, test } from "@playwright/test";

async function expectAtBottom(action: Locator) {
  await expect(action).toBeInViewport({ ratio: 1 });
  const gap = await action.evaluate((el) => window.innerHeight - el.getBoundingClientRect().bottom);
  expect(gap).toBeLessThanOrEqual(32);
}

for (const width of [375, 480]) {
  test.describe(`画面幅${width}px`, () => {
    test.use({ viewport: { width, height: 667 } });

    test("長い行程をスクロールしたとき，下部の操作バーから作成・編集・更新できる", async ({
      page,
    }) => {
      await page.goto("/create");
      await page.getByLabel("タイトル").fill("操作バーの確認");
      const add = page.getByRole("button", { name: "予定を追加" });
      const memo = page.getByLabel("メモ").last();
      for (let i = 0; i < 5; i++) {
        if (i > 0) await add.click();
        await page.getByLabel("予定", { exact: true }).last().fill(`観光地${i}`);
        await memo.fill("見どころの紹介".repeat(25));
      }

      const create = page.getByRole("button", { name: "作成する" });
      await page.evaluate(() => window.scrollTo(0, 200));
      await expectAtBottom(create);
      await create.click();
      await page.waitForURL(/\/i\/[^/]+$/);

      const edit = page.getByRole("link", { name: "編集する" });
      await page.evaluate(() => window.scrollTo(0, 200));
      await expectAtBottom(page.getByRole("button", { name: "URLをコピー" }));
      await expectAtBottom(edit);
      await edit.click();
      await page.waitForURL(/\/edit$/);

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.getByRole("contentinfo")).toBeInViewport({ ratio: 1 });
      await memo.click();
      await expect(memo).toBeFocused();
      await add.click();
      await page.getByLabel("予定", { exact: true }).last().fill("最終目的地");
      await page.evaluate(() => window.scrollTo(0, 200));
      const update = page.getByRole("button", { name: "更新する" });
      await expectAtBottom(update);
      await update.click();
      await expect(page.getByText("最終目的地")).toBeVisible();
    });

    test("短い行程でURLをコピーしたとき，通知が下部の編集ボタンに重ならない", async ({ page }) => {
      await page.goto("/create");
      await page.getByLabel("タイトル").fill("日帰り旅行");
      await page.getByRole("button", { name: "作成する" }).click();
      await page.waitForURL(/\/i\/[^/]+$/);

      const edit = page.getByRole("link", { name: "編集する" });
      await expectAtBottom(edit);
      await page.getByRole("button", { name: "URLをコピー" }).click();
      const toast = page.getByText(/^(URLをコピーしました|コピーに失敗しました)$/);
      await expect(toast).toBeVisible();
      const bottom = await toast.evaluate((el) => el.getBoundingClientRect().bottom);
      const top = await edit.evaluate((el) => el.getBoundingClientRect().top);
      expect(bottom).toBeLessThanOrEqual(top);
    });
  });
}

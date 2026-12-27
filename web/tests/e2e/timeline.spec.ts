import { expect, test } from "@playwright/test";

const longText = "a".repeat(140);
const memo = `案内\nhttps://example.com/${longText}`;

test.beforeEach(async ({ page }) => {
  await page.goto("/create");
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await page.getByLabel("項目").fill(longText);
  await page.getByLabel("内容").fill(longText);
  await page.getByLabel("タイトル").fill(longText);

  const titles = page.getByLabel("予定", { exact: true });
  const times = page.getByLabel("時間", { exact: true });
  await titles.fill("空港");
  await times.fill("09:00");
  await page.getByRole("button", { name: "予定を追加" }).click();
  await titles.last().fill(`公園${longText}`);
  await times.last().fill("10:00");
  await page.getByLabel("メモ").last().fill(memo);
  await page.getByRole("button", { name: "作成する" }).click();
  await page.waitForURL(/\/i\/[^/]+$/);
  await expect(page.getByText(memo, { exact: true })).toBeVisible();
});

for (const width of [375, 480]) {
  test(`幅${width}pxで長いURLがあるとき，ドットの中心と本文の左端がそれぞれ揃う`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 667 });
    const timeline = page.getByRole("list", { name: "1日目の行程" });
    const dots = timeline.getByTestId("timeline-dot");
    await expect(dots).toHaveCount(2);
    const centers = await dots.evaluateAll((items) =>
      items.map((item) => {
        const { left, width } = item.getBoundingClientRect();
        return left + width / 2;
      }),
    );
    expect(centers[1]).toBeCloseTo(centers[0]);

    const labels = timeline.locator("time").or(timeline.getByText(/^(空港|公園)/));
    await expect(labels).toHaveCount(4);
    const lefts = await labels.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().left),
    );
    expect(new Set(lefts).size).toBe(1);
  });

  test(`幅${width}pxでしおり名・旅の情報・予定が長いとき，画面から横にはみ出さない`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 667 });
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("複数行のメモがあるとき，改行を保って表示する", async ({ page }) => {
  expect(await page.getByText(memo, { exact: true }).innerText()).toBe(memo);
});

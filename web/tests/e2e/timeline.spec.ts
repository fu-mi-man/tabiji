import { expect, test } from "@playwright/test";

for (const width of [375, 480]) {
  test(`幅${width}pxで長いURLがあるとき，時刻と予定の左端が揃い横にはみ出さない`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 667 });
    await page.goto("/create");
    await page.getByLabel("タイトル").fill("A".repeat(120));
    const titles = page.getByLabel("予定", { exact: true });
    await titles.fill("空港");
    await page.getByLabel("時間", { exact: true }).fill("09:00");
    await page.getByRole("button", { name: "予定を追加" }).click();
    await titles.last().fill("公園");
    await page.getByLabel("時間", { exact: true }).last().fill("10:00");
    await page
      .getByLabel("メモ")
      .last()
      .fill(`案内\nhttps://example.com/${"a".repeat(140)}`);
    await page.getByRole("button", { name: "作成する" }).click();
    await page.getByText("公園", { exact: true }).waitFor();

    const positions = await page
      .getByText(/^(空港|公園|09:00|10:00)$/)
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().left));
    expect(positions).toEqual(Array(4).fill(positions[0]));
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
}

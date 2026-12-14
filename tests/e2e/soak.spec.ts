import { test, expect } from "@playwright/test";
test("thirty consecutive accelerated runs", async ({ page }) => {
  test.skip(!process.env.HTN_SOAK, "Optional booth stress test");
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(() => {
    const before = performance.now.bind(performance);
    let offset = 0;
    performance.now = () => before() + offset;
    window.addEventListener("advance", () => (offset += 15000));
  });
  let max = 0;
  for (let i = 0; i < 30; i++) {
    await page.waitForTimeout(2200);
    const t = performance.now();
    await page.locator("#start").click();
    await expect(page.locator("footer")).toContainText("Sentinel · 8");
    max = Math.max(max, performance.now() - t);
    for (let n = 0; n < 4 && !(await page.locator("#enter").count()); n++)
      await page.evaluate(async () => {
        window.dispatchEvent(new Event("advance"));
        await new Promise<void>((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        );
      });
    await expect(page.locator("#enter")).toBeVisible();
    await page.locator("#home").click();
  }
  console.log("Maximum start click through HUD assertion, ms", Math.round(max));
  expect(errors).toEqual([]);
  expect(await page.locator("canvas").count()).toBe(1);
});

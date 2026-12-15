import { test, expect } from "@playwright/test";
test("Pages subdirectory, static board and disconnected replay", async ({
  page,
  context,
  baseURL,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "leaderboard/index.html",
    "manifest.webmanifest",
    "icon.svg",
    "sw.js",
    "licenses.txt",
  ])
    expect((await request.get(baseURL + path)).ok()).toBe(true);
  await page.goto("./");
  await expect(page.locator("header")).toContainText(
    "Alpha — Work in Progress",
  );
  await expect(page.locator("#start")).toBeVisible();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {
    timeout: 15000,
  });
  expect(
    await page.evaluate(
      async () => (await navigator.serviceWorker.ready).scope,
    ),
  ).toBe(baseURL);
  const board = await context.newPage();
  await board.goto("./leaderboard/");
  await expect(board.locator("article")).toContainText("Local top 10");
  await context.setOffline(true);
  await board.reload();
  await page.reload();
  await page.bringToFront();
  await page.locator("#start").click();
  await expect(page.locator("#reticle")).toBeVisible();
  for (let i = 0; i < 6 && !(await page.locator("#enter").count()); i++) {
    await page.evaluate(() => {
      const before = performance.now.bind(performance);
      performance.now = () => before() + 10000;
    });
    await page.waitForTimeout(350);
  }
  await page.locator("#enter").click({ timeout: 5000 });
  await page.locator("#save").click();
  await expect(board.locator(".rank")).toContainText("AAA");
  await page.reload();
  await expect(page.locator(".rank")).toContainText("AAA");
  expect(errors).toEqual([]);
});

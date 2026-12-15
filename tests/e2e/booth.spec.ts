import { test, expect } from "@playwright/test";
test("cabin and pointer", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByText("Start Sprint").click();
  await expect(page.locator("#alert")).toContainText("WINDOW A", {
    timeout: 15000,
  });
  await expect(page.locator("footer")).toContainText("Sentinel · 8");
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator("footer")).toContainText("Sentinel · 7");
  await page.evaluate(() => document.exitPointerLock());
  await page.getByText("Abandon", { exact: true }).click();
  await expect(page.locator("#start")).toBeVisible();
  expect(errors).toEqual([]);
});

test("offline run, initials, second display and restart", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {
    timeout: 12000,
  });
  const board = await context.newPage();
  await context.setOffline(true);
  await board.goto("/leaderboard");
  await expect(board.getByText("Set the first record")).toBeVisible();
  await page.reload();
  await page.bringToFront();
  await page.getByText("Start Sprint").click();
  await expect(page.locator("#alert")).toContainText("WINDOW A");
  for (let i = 0; i < 10 && !(await page.locator("#enter").count()); i++) {
    await page.evaluate(() => {
      const before = performance.now.bind(performance);
      performance.now = () => before() + 10000;
    });
    await page.waitForTimeout(350);
  }
  await page.locator("#enter").click({ timeout: 5000 });
  await page.locator("#up0").click();
  await page.locator("#save").click();
  await expect(board.locator(".rank")).toContainText("BAA");
  await page.locator("#start").click();
  await expect(page.locator("footer")).toContainText("♥ 100");
  await page.reload();
  await expect(page.locator(".rank")).toContainText("BAA");
  await board.reload();
  await expect(board.locator(".rank")).toContainText("BAA");
  expect(errors).toEqual([]);
});

test("center hit, repair, capture recovery and preferences", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#settings").click();
  await page.locator("#volume").fill("0");
  await page.locator("#home").click();
  await page.reload();
  await page.locator("#settings").click();
  await expect(page.locator("#volume")).toHaveValue("0");
  await page.locator("#home").click();
  await page.locator("#start").click();
  await expect(page.locator("#alert")).toContainText("WINDOW A");
  async function advance(ms: number) {
    await page.evaluate((n) => {
      const before = performance.now.bind(performance);
      performance.now = () => before() + n;
    }, ms);
  }
  await advance(6000);
  await expect(page.locator("footer")).toContainText("A ▮▮▮ !");
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator("header")).toContainText("125 PTS");
  await page.evaluate(() => document.exitPointerLock());
  await page.locator("#exit").click();
  await page.locator("#start").click();
  await expect(page.locator("#alert")).toContainText("WINDOW A");
  await advance(9900);
  await expect(page.locator("footer")).toContainText("A ▮▮·");
  await page.mouse.down({ button: "right" });
  await expect(page.locator("#alert")).toContainText("REPAIR");
  await expect(page.locator("footer")).toContainText("A ▮▮▮");
  await page.mouse.up({ button: "right" });
  await page.evaluate(() => document.exitPointerLock());
  await page.locator("#resume").click();
  await expect(page.locator("#reticle")).toBeVisible();
});

test("operator merge validates and deduplicates records, export stays local", async ({
  page,
}) => {
  await page.goto("/?operator&seconds=170");
  const data = {
    schema: 1,
    balance: "sprint-03",
    eventId: "local",
    endless: false,
    id: crypto.randomUUID(),
    alias: "TST",
    score: 0,
    cleared: 0,
    damage: 100,
    accuracy: 0,
    time: Date.now(),
  };
  async function upload(records: unknown[], type: string) {
    const picker = page.waitForEvent("filechooser");
    await page.locator("#import").click();
    const dialog = page.waitForEvent("dialog");
    const load = (await picker).setFiles({
      name: "DEMO.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(records)),
    });
    const message = await dialog;
    expect(message.type()).toBe(type);
    await message.accept();
    await load;
  }
  await upload([{ ...data, alias: "<X>" }], "alert");
  await expect(page.locator(".rank")).toHaveCount(0);
  await upload([data, data], "confirm");
  await expect(page.locator(".rank")).toHaveCount(1);
  const download = page.waitForEvent("download");
  await page.locator("#export").click();
  const stream = await (await download).createReadStream();
  let json = "";
  for await (const part of stream) json += part.toString();
  expect(JSON.parse(json)).toEqual([data]);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  const fallback = { ...data, id: crypto.randomUUID(), alias: "TMP" };
  await upload([fallback], "confirm");
  await expect(page.locator("aside")).toContainText("session only");
  await expect(page.locator(".rank")).toHaveCount(2);
  const backup = page.waitForEvent("download");
  await page.locator("#export").click();
  let merged = "";
  for await (const part of await (await backup).createReadStream())
    merged += part.toString();
  expect(JSON.parse(merged)).toEqual(expect.arrayContaining([data, fallback]));
  await page.locator("#mode").click();
  await expect(page.locator(".rank")).toHaveCount(0);
});

test("broken window leads to a visible climb, landing and interior attack", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/?seconds=170");
  await page.evaluate(() => {
    performance.now = () => 1000;
  });
  await page.locator("#start").click();
  await expect(page.locator("#alert")).toContainText("WINDOW A");
  async function at(ms: number) {
    await page.evaluate((t) => {
      performance.now = () => 1000 + t;
    }, ms);
  }
  await at(13000);
  await expect(page.locator("footer")).toContainText("A ▮··");
  await expect(page.locator("#warning")).toHaveText("AT WINDOW · A");
  await at(14250);
  await expect(page.locator("footer")).toContainText("A OPEN");
  await expect(page.locator("#warning")).toHaveText("CLIMBING · A / ! B");
  await at(15600);
  await expect(page.locator("#warning")).toContainText("INSIDE · A");
  await at(19300);
  await expect(page.locator("footer")).toContainText("♥ 90");
  expect(errors).toEqual([]);
});

test("free move changes aim, places wood and fires", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator("#roam").click();
  await expect(page.locator("#alert")).toContainText("PLACE WOOD");
  await page.keyboard.down("d");
  await expect(page.locator("#alert")).toBeEmpty();
  await page.keyboard.up("d");
  await page.keyboard.down("a");
  await expect(page.locator("#alert")).toContainText("WINDOW A");
  await page.keyboard.up("a");
  await page.mouse.down({ button: "right" });
  await expect(page.locator("#alert")).toContainText("PLACING WOOD");
  await expect(page.locator("#alert")).toContainText("3/3");
  await page.mouse.up({ button: "right" });
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator("footer")).toContainText("Sentinel · 7");
  await page.evaluate(() => document.exitPointerLock());
  await page.locator("#exit").click();
  await expect(page.locator("aside")).toContainText("Free Move");
  await expect(page.locator("footer a")).toHaveAttribute(
    "href",
    "/leaderboard?roam",
  );
  expect(errors).toEqual([]);
});

test("operator duration, interrupted timeout and timing without a score", async ({
  page,
}) => {
  await page.goto("/?operator");
  await page.locator("#seconds").selectOption("120");
  await expect(page.locator("section")).toContainText("120 seconds");
  await expect(page.locator("footer a")).toHaveAttribute(
    "href",
    "/leaderboard?seconds=120",
  );
  await page.locator("#start").click();
  await expect(page.locator("time")).toHaveText("2:00");
  await page.evaluate(() => document.exitPointerLock());
  await expect(page.locator("#resume")).toBeVisible();
  await page.evaluate(() => {
    const before = performance.now.bind(performance);
    performance.now = () => before() + 22000;
  });
  await expect(page.locator("#start")).toBeVisible();
  await expect(page.locator(".rank")).toHaveCount(0);
  const timing = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("htn:turns:v1")!),
  );
  expect(timing).toHaveLength(1);
  expect(timing[0].totalMs).toBeGreaterThan(timing[0].playMs);
  expect(timing[0].saved).toBe(false);
});
test("result timeout does not generate an entry", async ({ page }) => {
  await page.goto("/");
  await page.locator("#start").click();
  await expect(page.locator("#reticle")).toBeVisible();
  const advance = async (ms: number) =>
    page.evaluate((t) => {
      const before = performance.now.bind(performance);
      performance.now = () => before() + t;
    }, ms);
  for (let i = 0; i < 6 && !(await page.locator("#enter").count()); i++) {
    await advance(10000);
    await page.waitForTimeout(300);
  }
  await expect(page.locator("article")).toContainText("Personal best");
  await advance(26000);
  await expect(page.locator("#start")).toBeVisible();
  await expect(page.locator(".rank")).toHaveCount(0);
});

test("operator can decline a challenge and export a normal turn after reload", async ({
  page,
}) => {
  await page.goto("/?operator");
  await page.locator("#start").click();
  await expect(page.locator("#reticle")).toBeVisible();
  for (let i = 0; i < 6 && !(await page.locator("#enter").count()); i++) {
    await page.evaluate(() => {
      const before = performance.now.bind(performance);
      performance.now = () => before() + 10000;
    });
    await page.waitForTimeout(350);
  }
  await page.locator("#enter").click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator("#challenge").click();
  await expect(page.locator("#save")).toBeVisible();
  await page.locator("#save").click();
  await page.locator("#home").click();
  await page.reload();
  await expect(page.locator(".rank")).toHaveCount(1);
  await expect(page.locator(".target")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page.locator("#times").click();
  let json = "";
  for await (const part of await (await download).createReadStream())
    json += part.toString();
  const turns = JSON.parse(json);
  expect(turns).toHaveLength(1);
  expect(turns[0]).toMatchObject({
    saved: true,
    mode: "sprint-03-135",
    outcome: "lost",
  });
  expect(turns[0]).not.toHaveProperty("alias");
  expect(turns[0].totalMs).toBeGreaterThanOrEqual(turns[0].playMs);
});

test("blur during wood placement discards partial progress on resume", async ({
  page,
}) => {
  await page.goto("/");
  const at = async (ms: number) =>
    page.evaluate((t) => {
      performance.now = () => 1000 + t;
    }, ms);
  await at(0);
  await page.locator("#roam").click();
  await expect(page.locator("#reticle")).toBeVisible();
  await page.mouse.down({ button: "right" });
  await at(500);
  await expect(page.locator("#alert")).toContainText("50%");
  // Hold lock release for one frame so the blur handler must cancel on its own.
  await page.evaluate(() => {
    const exit = document.exitPointerLock.bind(document);
    document.exitPointerLock = () => {};
    window.dispatchEvent(new Event("blur"));
    document.exitPointerLock = exit;
  });
  await at(1000);
  await expect(page.locator("#alert")).toContainText("PLACE WOOD");
  await page.evaluate(() => document.exitPointerLock());
  await expect(page.locator("#resume")).toBeVisible();
  await page.mouse.up({ button: "right" });
  await page.locator("#resume").click();
  await expect(page.locator("#reticle")).toBeVisible();
  await page.mouse.down({ button: "right" });
  await at(1500);
  await expect(page.locator("#alert")).toContainText("50%");
  await at(2000);
  await expect(page.locator("footer")).toContainText("A ▮▮▮");
  await page.mouse.up({ button: "right" });
});

test("audio layers end after a shot and mute prevents new voices", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let starts = 0,
      ends = 0;
    for (const proto of [
      OscillatorNode.prototype,
      AudioBufferSourceNode.prototype,
    ]) {
      const start = proto.start;
      Object.defineProperty(proto, "start", {
        value: function (this: AudioScheduledSourceNode, ...args: number[]) {
          starts++;
          this.addEventListener("ended", () => ends++, { once: true });
          Reflect.apply(start, this, args);
        },
      });
    }
    Object.defineProperty(window, "audioCounts", { get: () => [starts, ends] });
  });
  const voices = () =>
    page.evaluate(() => Reflect.get(window, "audioCounts") as number[]);
  await page.goto("/");
  await page.locator("#start").click();
  await expect(page.locator("#reticle")).toBeVisible();
  await page.mouse.click(150, 150);
  await expect.poll(voices).toEqual([3, 3]);
  await page.evaluate(() => document.exitPointerLock());
  await page.locator("#exit").click();
  await page.locator("#settings").click();
  await page.locator("#volume").fill("0");
  await page.locator("#home").click();
  await page.locator("#start").click();
  await expect(page.locator("#reticle")).toBeVisible();
  await page.mouse.click(150, 150);
  await expect(page.locator("footer")).toContainText("Sentinel · 7");
  expect(await voices()).toEqual([3, 3]);
});

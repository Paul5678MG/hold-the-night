import { chromium } from "playwright";
const peak = process.argv.includes("--peak");
const server = peak ? await (await import("./peak.mjs")).previewPeak() : null;
try {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    await page.addInitScript(() => {
      window.calls = 0;
      for (const key of [
        "drawElements",
        "drawArrays",
        "drawElementsInstanced",
        "drawArraysInstanced",
      ]) {
        const proto = WebGL2RenderingContext.prototype,
          fn = proto[key];
        proto[key] = function (...args) {
          window.calls++;
          return fn.apply(this, args);
        };
      }
    });
    const start = performance.now();
    await page.goto(server ? "http://127.0.0.1:4318" : "http://127.0.0.1:4190");
    await page.waitForSelector("#start");
    console.log(
      browser.version(),
      "start ms",
      Math.round(performance.now() - start),
    );
    await page.click("#start");
    if (peak)
      await page.waitForFunction(() => window.peakCount?.() === 24, undefined, {
        timeout: 5000,
      });
    await page.waitForTimeout(peak ? 600 : 5500);
    console.log(
      await page.evaluate(async () => {
        const gl = document.querySelector("canvas").getContext("webgl2"),
          ext = gl.getExtension("WEBGL_debug_renderer_info"),
          t = performance.now(),
          d = [];
        let last = t;
        window.calls = 0;
        while (last - t < 5000) {
          await new Promise((r) => requestAnimationFrame(r));
          if (window.peakCount && window.peakCount() !== 24)
            throw Error("Lost peak occupancy");
          const n = performance.now();
          d.push(n - last);
          last = n;
        }
        return {
          actors: window.peakCount?.(),
          gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          callbacks: (d.length * 1000) / (last - t),
          p95: d.sort((a, b) => a - b)[Math.floor(0.95 * d.length)],
          draws: window.calls / d.length,
        };
      }),
    );
  } finally {
    await browser.close();
  }
} finally {
  await server?.close();
}

import { defineConfig } from "@playwright/test";
export function previewConfig(pages = false) {
  const port = pages ? 4191 : 4190;
  const baseURL =
    "http://127.0.0.1:" + port + (pages ? "/hold-the-night/" : "/");
  return defineConfig({
    testDir: "tests/e2e",
    testMatch: pages
      ? "**/pages.spec.ts"
      : ["**/booth.spec.ts", "**/soak.spec.ts"],
    timeout: 90000,
    use: {
      baseURL,
      channel:
        process.env.CI || process.env.HTN_CHROMIUM ? "chromium" : "chrome",
      launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    },
    webServer: {
      reuseExistingServer: !process.env.CI,
      command:
        "npm run preview -- --host 127.0.0.1 --port " +
        port +
        " --strictPort" +
        (pages ? " --mode pages" : ""),
      url: baseURL,
    },
  });
}
export default previewConfig();

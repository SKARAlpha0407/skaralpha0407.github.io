import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3100);

/** Runs against the published files: `npm run export` first. */
export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: { args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
  ],
  webServer: { command: `node scripts/serve.mjs ${port}`, port, reuseExistingServer: true, timeout: 60_000 },
});

import { defineConfig, devices } from "@playwright/test";
import { previewOrigin, sitePath } from "./e2e/site-path";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  // Keep motion checks deterministic on desktop hosts and CI.
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: previewOrigin,
    channel: "msedge",
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 5"], channel: "msedge" } }
  ],
  webServer: {
    command: "npm start -- --port 4173",
    url: `${previewOrigin}${sitePath()}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});

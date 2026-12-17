import { defineConfig, devices } from "@playwright/test";

/**
 * Browser QA (RW-03, D14). Runs against the LOCAL stack only: `npx supabase start`,
 * `npm run local:env`, the API on :8000 and the web app on :3000 (the auth emails link to
 * http://localhost:3000). See README "Browser QA". Never point this at a hosted project.
 */
const isCI = Boolean(process.env.CI);
const apiDir = "backend";
// Override when Windows reserves port 8000 (Hyper-V); match NEXT_PUBLIC_API_BASE_URL in .env.local.
const apiPort = process.env.PLAYWRIGHT_API_PORT ?? "8000";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Full Chromium in new headless mode (closer to real Chrome than the headless shell).
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chromium" } }],
  webServer: [
    {
      // CI builds first (`npm run build`), then serves the production bundle.
      command: isCI ? "npm run start" : "npm run dev",
      url: "http://localhost:3000",
      reuseExistingServer: !isCI,
      timeout: 180_000,
    },
    {
      command: `uv run --locked uvicorn app.main:app --port ${apiPort}`,
      cwd: apiDir,
      url: `http://localhost:${apiPort}/api/v1/health`,
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
});

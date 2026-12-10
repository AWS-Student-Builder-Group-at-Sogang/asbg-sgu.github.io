import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:3200", headless: true },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3200",
    reuseExistingServer: false,
  },
});

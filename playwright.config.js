import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173/weather-forecast/";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --strictPort",
    url: baseURL,
  },
});

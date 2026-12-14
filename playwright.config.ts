import { defineConfig } from "@playwright/test";

const port = Number(process.env.TENTH_TEST_PORT ?? 4173);

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  globalSetup: "./tests/preview-setup.ts",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  },
});

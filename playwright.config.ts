import { defineConfig, devices } from "@playwright/test";

// Свой порт: тесты не заденут запущенный на 3000 сервер разработки и его данные.
const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  // Данные мок-бэкенда общие и хранятся в памяти сервера, поэтому тесты идут по одному.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ru-RU",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: `npm run build && npm start -- --port ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 180_000,
  },
});

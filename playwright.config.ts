import { defineConfig, devices } from "@playwright/test";

/**
 * Configuración de Playwright para:
 * - 2.5.3 Pruebas de Usabilidad (accesibilidad WCAG con axe-core + tiempos de tarea)
 * - 2.5.4 Pruebas de Portabilidad (Chromium, Firefox, WebKit + móviles y tablet)
 * - 2.6   Pruebas de Aceptación (historias de usuario extremo a extremo)
 */
export default defineConfig({
  testDir: "./pruebas/e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "pruebas/reportes/e2e-html", open: "never" }],
    ["json", { outputFile: "pruebas/reportes/e2e-resultados.json" }],
  ],
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:5173",
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "aceptacion-chromium",
      testMatch: /aceptacion\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "usabilidad-chromium",
      testMatch: /usabilidad\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "portabilidad-chromium",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "portabilidad-firefox",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "portabilidad-webkit",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "portabilidad-iphone13",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
    {
      name: "portabilidad-pixel7",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "portabilidad-ipad",
      testMatch: /portabilidad\.spec\.ts/,
      use: { ...devices["iPad Mini"], defaultBrowserType: "chromium" },
    },
  ],
});


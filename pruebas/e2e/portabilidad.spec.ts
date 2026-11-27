/**
 * SECCIÓN 2.5.4 — PRUEBAS DE PORTABILIDAD (Multi-navegador y Multi-dispositivo)
 * Se ejecuta automáticamente en:
 * - Desktop Chrome (Chromium)
 * - Desktop Firefox (Gecko)
 * - Desktop Safari (WebKit)
 * - iPhone 13 (iOS WebKit móvil)
 * - Pixel 7 (Android Chromium móvil)
 * - iPad Mini (Tablet)
 */
import { test, expect } from "@playwright/test";

test.describe("2.5.4 Pruebas de Portabilidad — Navegadores y Resoluciones", () => {
  test("POR-01: Renderizado de Home y navegación a Login/Register sin desbordamiento horizontal", async ({ page }) => {
    const erroresConsola: string[] = [];
    page.on("pageerror", (err) => erroresConsola.push(err.message));

    await page.goto("/");
    await expect(page.locator("h1.hero-titulo")).toContainText("StyleUp");
    await expect(page.getByRole("link", { name: /Iniciar sesión/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Crear cuenta/i })).toBeVisible();

    // Verificar ausencia de scroll horizontal involuntario
    const sinOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth <= window.innerWidth + 2;
    });
    expect(sinOverflow).toBe(true);

    await page.getByRole("link", { name: /Iniciar sesión/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("#rol")).toBeVisible();
    expect(erroresConsola).toHaveLength(0);
  });

  test("POR-02: Adaptabilidad responsiva en Dashboard Admin (menú lateral / botón móvil)", async ({ page, viewport }) => {
    await page.goto("/admin");
    await page.getByPlaceholder("admin@correo.com").fill("admin@styleup.com");
    await page.getByPlaceholder("••••••••").fill("Admin12345!");
    await page.getByRole("button", { name: /Ingresar/i }).click();
    await expect(page.getByText("Superadmin")).toBeVisible();

    const esMovil = (viewport?.width ?? 1280) < 992;
    if (esMovil) {
      const btnMovil = page.locator(".btn-menu-movil");
      await expect(btnMovil).toBeVisible();
      await btnMovil.click();
      await expect(page.locator("aside.sidebar")).toHaveClass(/abierto/);
    } else {
      await expect(page.locator("aside.sidebar")).toBeVisible();
    }
  });
});


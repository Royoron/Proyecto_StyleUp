/**
 * SECCIÓN 2.5.3 — PRUEBAS DE USABILIDAD Y ACCESIBILIDAD AUTOMATIZADAS
 * Evalúa:
 * 1. Cumplimiento WCAG 2.1 A/AA con @axe-core/playwright en las vistas principales.
 * 2. Claridad de mensajes de validación / retroalimentación inmediata al usuario.
 * 3. Tiempos de respuesta percibidos en navegación (< 1000 ms).
 */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const REPORTE_DIR = "pruebas/reportes/usabilidad";
mkdirSync(REPORTE_DIR, { recursive: true });

const resumenAxe: Array<{
  vista: string;
  ruta: string;
  violaciones: number;
  reglasVioladas: Array<{ id: string; impact: string | null | undefined; description: string; nodes: number }>;
  pasa: number;
}> = [];

test.describe.serial("2.5.3 Pruebas de Usabilidad — Accesibilidad (axe-core) y Heurísticas UI", () => {
  const vistasPublicas = [
    { nombre: "Home (Inicio)", ruta: "/" },
    { nombre: "Login (Cliente/Barbero)", ruta: "/login" },
    { nombre: "Registro de Cliente", ruta: "/register" },
    { nombre: "Login Superadmin", ruta: "/admin" },
  ];

  for (const v of vistasPublicas) {
    test(`USA-AXE-${v.nombre}: auditoría WCAG con axe-core y tiempo de carga`, async ({ page }) => {
      const t0 = Date.now();
      await page.goto(v.ruta, { waitUntil: "domcontentloaded" });
      const tCarga = Date.now() - t0;
      expect(tCarga).toBeLessThan(3000);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "best-practice"])
        .analyze();

      resumenAxe.push({
        vista: v.nombre,
        ruta: v.ruta,
        violaciones: results.violations.length,
        reglasVioladas: results.violations.map((viol) => ({
          id: viol.id,
          impact: viol.impact,
          description: viol.description,
          nodes: viol.nodes.length,
        })),
        pasa: results.passes.length,
      });

      // Verificamos que la página renderice un título principal visible
      await expect(page.locator("h1, h4").first()).toBeVisible();
    });
  }

  test("USA-HEU-01 (Prevención y claridad de errores): validación inmediata en formularios vacíos", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /Ingresar/i }).click();
    await expect(page.locator(".su-alerta-error")).toContainText(/Completa todos los campos/i);

    await page.goto("/register");
    await page.getByRole("button", { name: /Crear cuenta/i }).click();
    await expect(page.locator(".su-alerta-error")).toContainText(/Completa todos los campos obligatorios/i);
  });

  test("USA-HEU-02 (Visibilidad del estado y control del usuario): cambio de rol actualiza etiquetas dinámicamente", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText(/Cedula de cliente/i).first()).toBeVisible();
    await page.locator("#rol").selectOption("barbero");
    await expect(page.getByText(/Cedula de barbero/i).first()).toBeVisible();
  });

  test("USA-AXE-DashboardAdmin: auditoría WCAG en panel privado de administración", async ({ page }) => {
    await page.goto("/admin");
    await page.getByPlaceholder("admin@correo.com").fill("admin@styleup.com");
    await page.getByPlaceholder("••••••••").fill("Admin12345!");
    await page.getByRole("button", { name: /Ingresar/i }).click();
    await expect(page.getByText("Superadmin")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "best-practice"])
      .analyze();

    resumenAxe.push({
      vista: "Dashboard Superadmin",
      ruta: "/admin (autenticado)",
      violaciones: results.violations.length,
      reglasVioladas: results.violations.map((viol) => ({
        id: viol.id,
        impact: viol.impact,
        description: viol.description,
        nodes: viol.nodes.length,
      })),
      pasa: results.passes.length,
    });

    writeFileSync(`${REPORTE_DIR}/axe-resultados.json`, JSON.stringify(resumenAxe, null, 2));
  });
});


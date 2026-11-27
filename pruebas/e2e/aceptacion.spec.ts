/**
 * SECCIÓN 2.6 — PRUEBAS DE ACEPTACIÓN (E2E Frontend + Backend + Base de Datos)
 * Cada caso verifica una Historia de Usuario con criterios en formato Gherkin
 * (Dado / Cuando / Entonces) y guarda capturas de pantalla como evidencia.
 */
import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";

const API_URL = process.env.VITE_API_URL || "http://localhost:3002";
const EVIDENCIAS_DIR = "pruebas/reportes/aceptacion/evidencias";

mkdirSync(EVIDENCIAS_DIR, { recursive: true });

function fechaFuturaISO(dias = 4): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

test.describe.serial("2.6 Pruebas de Aceptación — Flujos de Usuario (Gherkin)", () => {
  const sufijo = String(Date.now()).slice(-6);
  const cedulaCliente = `91${sufijo}`;
  const cedulaBarbero = `92${sufijo}`;
  const nombreEspecialidad = `Corte E2E ${sufijo}`;
  const fechaCita = fechaFuturaISO(4);

  test.beforeAll(async ({ request }) => {
    // Asegurar que exista al menos una especialidad base para el barbero creado por el admin
    const loginRes = await request.post(`${API_URL}/auth/login/superadmin`, {
      data: { correo: "admin@styleup.com", contrasena: "Admin12345!" },
    });
    const { accessToken } = await loginRes.json();
    await request.post(`${API_URL}/especialidades`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { especialidad: nombreEspecialidad, tiempo_estimado: 30 },
    });
  });

  test("ACE-01 (HU-01): Superadmin inicia sesión, crea un barbero y visualiza métricas", async ({ page }) => {
    // DADO que el superadministrador abre la página de acceso administrativo (/admin)
    await page.goto("/admin");
    await expect(page.getByText("Login superadmin")).toBeVisible();

    // CUANDO ingresa sus credenciales válidas y accede al panel
    await page.getByPlaceholder("admin@correo.com").fill("admin@styleup.com");
    await page.getByPlaceholder("••••••••").fill("Admin12345!");
    await page.getByRole("button", { name: /Ingresar/i }).click();

    // ENTONCES visualiza el panel de Métricas y reportes y puede registrar un nuevo barbero
    await expect(page.getByText("Superadmin")).toBeVisible();
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-01-admin-metricas.png`, fullPage: true });

    await page.locator(".nav-item-dash", { hasText: "Crear barbero" }).click();
    await page.locator('input[name="cedula_barbero"]').fill(cedulaBarbero);
    await page.locator('select[name="id_especialidad"]').selectOption({ label: nombreEspecialidad });
    await page.locator('input[name="nombre"]').fill("Mateo");
    await page.locator('input[name="apellido"]').fill("Barber");
    await page.locator('input[name="correo"]').fill(`mateo${sufijo}@styleup.com`);
    await page.locator('input[name="telefono"]').fill("3151234567");
    await page.locator('input[name="contrasena"]').fill("Barbero123!");
    await page.locator('input[name="confirmar"]').fill("Barbero123!");
    await page.getByRole("button", { name: /Crear barbero/i }).click();

    await expect(page.getByText(/creado correctamente/i)).toBeVisible();
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-01-barbero-creado.png`, fullPage: true });
  });

  test("ACE-02 (HU-02): Barbero inicia sesión y configura su horario semanal de atención", async ({ page }) => {
    // DADO que el barbero recién registrado navega a /login y selecciona rol Barbero
    await page.goto("/login");
    await page.locator("#rol").selectOption("barbero");
    await page.getByPlaceholder(/cedula de barbero/i).fill(cedulaBarbero);
    await page.getByPlaceholder("••••••••").fill("Barbero123!");

    // CUANDO inicia sesión y entra a la sección Horario
    await page.getByRole("button", { name: /Ingresar/i }).click();
    await expect(page.getByText("Mateo Barber")).toBeVisible();

    await page.locator(".nav-item-dash", { hasText: "Horario" }).click();
    const checks = page.locator('.horario-grid input[type="checkbox"]');
    const count = await checks.count();
    for (let i = 0; i < count; i++) {
      if (!(await checks.nth(i).isChecked())) {
        await checks.nth(i).check();
      }
    }
    await page.getByRole("button", { name: /Guardar horario/i }).click();

    // ENTONCES el sistema confirma que el horario fue actualizado correctamente
    await expect(page.getByText(/Horario actualizado correctamente/i)).toBeVisible();
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-02-barbero-horario.png`, fullPage: true });
  });

  test("ACE-03 (HU-03): Cliente nuevo se registra desde el formulario público e ingresa a su panel", async ({ page }) => {
    // DADO que un visitante abre la página de registro (/register)
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Crear cuenta" })).toBeVisible();

    // CUANDO completa sus datos personales y envía el formulario
    await page.locator('input[name="nombre"]').fill("Valentina");
    await page.locator('input[name="apellido"]').fill("Gómez");
    await page.locator('input[name="correo"]').fill(`val${sufijo}@cliente.com`);
    await page.locator('input[name="cedula"]').fill(cedulaCliente);
    await page.locator('input[name="telefono"]').fill("3009876543");
    await page.locator('input[name="password"]').fill("Cliente123!");
    await page.locator('input[name="confirmar"]').fill("Cliente123!");
    await page.getByRole("button", { name: /Crear cuenta/i }).click();

    // ENTONCES ingresa automáticamente al Dashboard del cliente con su nombre en el menú lateral
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText("Valentina Gómez")).toBeVisible();
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-03-cliente-registrado.png`, fullPage: true });
  });

  test("ACE-04 (HU-04): Cliente agenda una cita seleccionando especialidad, fecha, barbero y hora", async ({ page }) => {
    // DADO que el cliente autenticado entra a la vista Nueva reserva
    await page.goto("/login");
    await page.locator("#rol").selectOption("cliente");
    await page.getByPlaceholder(/cedula de cliente/i).fill(cedulaCliente);
    await page.getByPlaceholder("••••••••").fill("Cliente123!");
    await page.getByRole("button", { name: /Ingresar/i }).click();
    await expect(page.getByText("Valentina Gómez")).toBeVisible();

    await page.locator(".nav-item-dash", { hasText: "Nueva reserva" }).click();

    // CUANDO elige especialidad, fecha, barbero disponible y hora, y pulsa Confirmar cita
    await page.locator('select[name="id_especialidad"]').selectOption({ label: `${nombreEspecialidad} (30 min)` });
    await page.locator('input[name="fecha"]').fill(fechaCita);
    await expect(page.locator('select[name="cedula_barbero"] option')).not.toHaveCount(1);
    await page.locator('select[name="cedula_barbero"]').selectOption(cedulaBarbero);
    await page.locator('select[name="hora"]').selectOption("10:00");
    await page.getByRole("button", { name: /Confirmar cita/i }).click();

    // ENTONCES se muestra el mensaje de éxito y la cita aparece en Mis citas con estado Pendiente
    await expect(page.getByText(/Cita reservada con éxito/i)).toBeVisible();
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-04-cita-reservada.png`, fullPage: true });

    await page.locator(".nav-item-dash", { hasText: "Mis citas" }).click();
    await expect(page.locator(".tabla-citas")).toContainText(nombreEspecialidad);
    await expect(page.locator(".tabla-citas")).toContainText("Pendiente");
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-04-mis-citas.png`, fullPage: true });
  });

  test("ACE-05 (HU-05): Barbero gestiona la cita agendada y la marca como Completada", async ({ page }) => {
    // DADO que el barbero inicia sesión y navega a Gestionar citas
    await page.goto("/login");
    await page.locator("#rol").selectOption("barbero");
    await page.getByPlaceholder(/cedula de barbero/i).fill(cedulaBarbero);
    await page.getByPlaceholder("••••••••").fill("Barbero123!");
    await page.getByRole("button", { name: /Ingresar/i }).click();

    await page.locator(".nav-item-dash", { hasText: "Gestionar citas" }).click();
    await expect(page.locator(".tabla-citas")).toContainText(nombreEspecialidad);

    // CUANDO hace clic en el botón Completar de la cita pendiente
    await page.getByRole("button", { name: "Completar" }).first().click();

    // ENTONCES el estado de la cita cambia a Completada en la tabla
    await expect(page.locator(".tabla-citas")).toContainText("Completada");
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-05-cita-completada-barbero.png`, fullPage: true });
  });

  test("ACE-06 (HU-06): Cliente agenda una segunda cita y puede cancelarla desde Mis citas", async ({ page }) => {
    // DADO que el cliente inicia sesión y agenda una cita adicional
    await page.goto("/login");
    await page.locator("#rol").selectOption("cliente");
    await page.getByPlaceholder(/cedula de cliente/i).fill(cedulaCliente);
    await page.getByPlaceholder("••••••••").fill("Cliente123!");
    await page.getByRole("button", { name: /Ingresar/i }).click();

    await page.locator(".nav-item-dash", { hasText: "Nueva reserva" }).click();
    await page.locator('select[name="id_especialidad"]').selectOption({ label: `${nombreEspecialidad} (30 min)` });
    await page.locator('input[name="fecha"]').fill(fechaCita);
    await page.locator('select[name="cedula_barbero"]').selectOption(cedulaBarbero);
    await page.locator('select[name="hora"]').selectOption("11:00");
    await page.getByRole("button", { name: /Confirmar cita/i }).click();
    await expect(page.getByText(/Cita reservada con éxito/i)).toBeVisible();

    // CUANDO va a Mis citas y pulsa Cancelar aceptando el diálogo de confirmación
    await page.locator(".nav-item-dash", { hasText: "Mis citas" }).click();
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Cancelar" }).first().click();

    // ENTONCES la cita pasa a Cancelada (aparece en Historial como Cancelada)
    await page.locator(".nav-item-dash", { hasText: "Historial" }).click();
    await expect(page.locator(".tabla-citas")).toContainText("Cancelada");
    await page.screenshot({ path: `${EVIDENCIAS_DIR}/ACE-06-cita-cancelada-historial.png`, fullPage: true });
  });
});


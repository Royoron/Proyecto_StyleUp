/**
 * PRUEBAS DE FIABILIDAD (2.5.5) — tolerancia a fallos, robustez y concurrencia.
 * Se complementan con la prueba de resistencia (soak) en pruebas/rendimiento/soak.js.
 */
import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { api, bearer, escenarioBase, crearCliente, fechaFutura, ADMIN } from "../helpers.js";
import { errorHandler } from "../../src/middlewares/errorHandler.js";

type Esc = Awaited<ReturnType<typeof escenarioBase>>;

describe("FIA — Manejo de entradas erróneas (robustez)", () => {
  it("FIA-01: JSON malformado responde 4xx sin tumbar el servidor", async () => {
    const r = await api().post("/clientes").set("Content-Type", "application/json").send('{"nombre": "x",');
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
    const h = await api().get("/health");
    expect(h.status).toBe(200);
  });

  it("FIA-02: ruta inexistente responde 404", async () => {
    const r = await api().get("/no-existe");
    expect(r.status).toBe(404);
  });

  it("FIA-03: IDs inexistentes responden 404 controlado (no 500)", async () => {
    const e = await escenarioBase();
    const rutas = [
      api().get("/especialidades/999999"),
      api().get("/barberos/10000003").set(bearer(e.adminToken)),
      api().patch("/citas/inexistente/estado").set(bearer(e.barberoToken)).send({ estado: "Confirmada" }),
    ];
    for (const r of await Promise.all(rutas)) expect(r.status).toBe(404);
  });

  it("FIA-04: cita para un cliente inexistente responde 4xx (no 500)", async () => {
    const e = await escenarioBase();
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({
      cedula_cliente: "10000004", cedula_barbero: e.barbero.cedula_barbero,
      id_especialidad: e.esp.id_especialidad, fecha: fechaFutura(3), hora: "08:30",
    });
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
  });

  it("FIA-05: eliminar especialidad con barberos asociados responde 4xx (no 500)", async () => {
    const e = await escenarioBase();
    const r = await api().delete(`/especialidades/${e.esp.id_especialidad}`).set(bearer(e.adminToken));
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
  });

  it("FIA-06: registrar cliente con cédula duplicada responde 409 (no 500)", async () => {
    const c = await crearCliente();
    const r = await api().post("/clientes").send({ ...c, correo: `otro${Date.now()}@test.com` });
    expect(r.status).toBe(409);
  });
});

describe("FIA — Concurrencia e integridad de datos", () => {
  let e: Esc;
  beforeAll(async () => {
    e = await escenarioBase();
  });

  it("FIA-07: 10 reservas simultáneas del mismo turno → solo 1 se crea", async () => {
    const clientes = await Promise.all(Array.from({ length: 10 }, () => crearCliente()));
    const resp = await Promise.all(
      clientes.map((c) =>
        api().post("/citas").set(bearer(e.clienteToken)).send({
          cedula_cliente: c.cedula_cliente, cedula_barbero: e.barbero.cedula_barbero,
          id_especialidad: e.esp.id_especialidad, fecha: fechaFutura(7), hora: "17:00",
        }),
      ),
    );
    const creadas = resp.filter((r) => r.status === 201).length;
    expect(creadas).toBe(1);
    expect(resp.filter((r) => r.status >= 500)).toHaveLength(0);
  });

  it("FIA-08: dos inicios de sesión simultáneos del mismo usuario funcionan (D-01)", async () => {
    const [a, b] = await Promise.all([
      api().post("/auth/login/superadmin").send(ADMIN),
      api().post("/auth/login/superadmin").send(ADMIN),
    ]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
  });

  it("FIA-09: 50 peticiones concurrentes de lectura sin errores", async () => {
    const resp = await Promise.all(Array.from({ length: 50 }, () => api().get("/especialidades")));
    expect(resp.every((r) => r.status === 200)).toBe(true);
  });
});

describe("FIA — Recuperación ante fallo de dependencias", () => {
  it("FIA-10: si la BD falla, la API responde 500 genérico y sigue atendiendo", async () => {
    const app = express();
    app.get("/falla", async (_req, _res, next) => {
      try {
        throw new Error("SQLITE_CANTOPEN: unable to open database file");
      } catch (err) {
        next(err);
      }
    });
    app.get("/ok", (_req, res) => res.json({ ok: true }));
    app.use(errorHandler);
    const r1 = await request(app).get("/falla");
    expect(r1.status).toBe(500);
    expect(JSON.stringify(r1.body)).not.toContain("SQLITE");
    const r2 = await request(app).get("/ok");
    expect(r2.status).toBe(200);
  });

  it("FIA-11: el endpoint /health está disponible para monitoreo", async () => {
    const r = await api().get("/health");
    expect(r.body).toEqual({ ok: true });
  });
});


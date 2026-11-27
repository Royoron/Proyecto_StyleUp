/**
 * NIVEL 7 — Reportes: módulo de más alto nivel, agrega datos de todos los anteriores.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { api, bearer, escenarioBase, fechaFutura } from "../../helpers.js";

type Esc = Awaited<ReturnType<typeof escenarioBase>>;

describe("Nivel 7 — Reportes", () => {
  let e: Esc;
  let antes: { totales: { citas: number; clientes: number } };

  beforeAll(async () => {
    e = await escenarioBase();
    antes = (await api().get("/reportes/metricas").set(bearer(e.adminToken))).body;
    const base = { cedula_cliente: e.cliente.cedula_cliente, cedula_barbero: e.barbero.cedula_barbero, id_especialidad: e.esp.id_especialidad, fecha: fechaFutura(4) };
    const c1 = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...base, hora: "09:00" });
    await api().post("/citas").set(bearer(e.clienteToken)).send({ ...base, hora: "10:00" });
    await api().patch(`/citas/${c1.body.id_cita}/estado`).set(bearer(e.barberoToken)).send({ estado: "Completada" });
  });

  it("INT-INC-45: métricas reflejan las citas creadas", async () => {
    const r = await api().get("/reportes/metricas").set(bearer(e.adminToken));
    expect(r.status).toBe(200);
    expect(r.body.totales.citas).toBe(antes.totales.citas + 2);
    const delBarbero = r.body.citasPorBarbero.find((b: { cedula_barbero: string }) => b.cedula_barbero === e.barbero.cedula_barbero);
    expect(delBarbero.total).toBe(2);
    expect(delBarbero.barbero).toBe("Carlos Gómez");
  });

  it("INT-INC-46: reporte de barberos cuenta completadas y pendientes", async () => {
    const r = await api().get("/reportes/barberos").set(bearer(e.adminToken));
    const fila = r.body.find((b: { cedula_barbero: string }) => b.cedula_barbero === e.barbero.cedula_barbero);
    expect(fila.citas).toMatchObject({ total: 2, completadas: 1, pendientes: 1, canceladas: 0 });
  });

  it("INT-INC-47: reporte de clientes fieles incluye al cliente con sus datos", async () => {
    const r = await api().get("/reportes/clientes?limite=100").set(bearer(e.adminToken));
    const fila = r.body.find((c: { cedula_cliente: string }) => c.cedula_cliente === e.cliente.cedula_cliente);
    expect(fila.nombre).toBe("Ana");
    expect(fila.citas.total).toBe(2);
  });
});


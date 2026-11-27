/**
 * NIVEL 6 — Citas: integra clientes, barberos, especialidades, horarios e historial.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { api, bearer, escenarioBase, fechaFutura, crearEspecialidad } from "../../helpers.js";

type Esc = Awaited<ReturnType<typeof escenarioBase>>;

describe("Nivel 6 — Citas", () => {
  let e: Esc;
  const cita = () => ({
    cedula_cliente: e.cliente.cedula_cliente,
    cedula_barbero: e.barbero.cedula_barbero,
    id_especialidad: e.esp.id_especialidad,
    fecha: fechaFutura(3),
  });

  beforeAll(async () => {
    e = await escenarioBase();
  });

  it("INT-INC-34: cliente agenda una cita dentro del horario → 201 'Pendiente'", async () => {
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "10:00" });
    expect(r.status).toBe(201);
    expect(r.body.estado).toBe("Pendiente");
    expect(r.body.id_cita).toBeTruthy();
  });

  it("INT-INC-35: mismo barbero, fecha y hora → 409 (no hay doble reserva)", async () => {
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "10:00" });
    expect(r.status).toBe(409);
  });

  it("INT-INC-36: cita fuera del horario del barbero → 400", async () => {
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "20:00" });
    expect(r.status).toBe(400);
    expect(r.body.message).toContain("08:00 a 18:00");
  });

  it("INT-INC-37: especialidad que el barbero no ofrece → 400", async () => {
    const otra = await crearEspecialidad(e.adminToken);
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), id_especialidad: otra.id_especialidad, hora: "11:00" });
    expect(r.status).toBe(400);
  });

  it("INT-INC-38: fecha pasada → 400", async () => {
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), fecha: "2020-01-01", hora: "11:00" });
    expect(r.status).toBe(400);
  });

  it("INT-INC-39: formato de hora inválido → 400 (validación Zod)", async () => {
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "25:99" });
    expect(r.status).toBe(400);
  });

  it("INT-INC-40: la cita aparece al listar por cliente, por barbero y por día", async () => {
    const porCliente = await api().get(`/citas?cedula_cliente=${e.cliente.cedula_cliente}`).set(bearer(e.clienteToken));
    const porBarbero = await api().get(`/citas?cedula_barbero=${e.barbero.cedula_barbero}`).set(bearer(e.barberoToken));
    const porDia = await api().get(`/citas?fecha=${fechaFutura(3)}`).set(bearer(e.barberoToken));
    expect(porCliente.body).toHaveLength(1);
    expect(porBarbero.body).toHaveLength(1);
    expect(porDia.body.some((c: { cedula_barbero: string }) => c.cedula_barbero === e.barbero.cedula_barbero)).toBe(true);
  });

  it("INT-INC-41: el barbero cambia el estado de la cita a 'Completada'", async () => {
    const c = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "12:00" });
    const r = await api().patch(`/citas/${c.body.id_cita}/estado`).set(bearer(e.barberoToken)).send({ estado: "Completada" });
    expect(r.status).toBe(200);
    expect(r.body.estado).toBe("Completada");
  });

  it("INT-INC-42: estado no permitido → 400", async () => {
    const c = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "13:00" });
    const r = await api().patch(`/citas/${c.body.id_cita}/estado`).set(bearer(e.barberoToken)).send({ estado: "Inventado" });
    expect(r.status).toBe(400);
  });

  it("INT-INC-43: cancelar libera el turno para una nueva reserva", async () => {
    const c = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "15:00" });
    const can = await api().post(`/citas/${c.body.id_cita}/cancelar`).set(bearer(e.clienteToken));
    expect(can.status).toBe(200);
    expect(can.body.estado).toBe("Cancelada");
    const nueva = await api().post("/citas").set(bearer(e.clienteToken)).send({ ...cita(), hora: "15:00" });
    expect(nueva.status).toBe(201);
  });

  it("INT-INC-44: cancelar cita inexistente → 404", async () => {
    const r = await api().post(`/citas/no-existe/cancelar`).set(bearer(e.clienteToken));
    expect(r.status).toBe(404);
  });
});


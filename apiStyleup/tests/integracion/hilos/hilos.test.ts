/**
 * PRUEBAS DE INTEGRACIÓN BASADAS EN HILOS
 * Cada hilo es la secuencia completa de módulos que se activa ante un evento
 * de usuario. Los pasos se ejecutan en orden y cada uno depende del anterior.
 */
import { describe, it, expect, beforeAll } from "vitest";
import {
  api, bearer, loginAdmin, crearEspecialidad, crearBarbero, login,
  asignarHorarioCompleto, nuevaCedula, fechaFutura, esperar,
} from "../../helpers.js";

describe("Hilo H1 — Cliente: registro → agenda → cancela", () => {
  const cedula = nuevaCedula();
  const ctx: Record<string, string | number> = {};

  beforeAll(async () => {
    const admin = await loginAdmin();
    const esp = await crearEspecialidad(admin, `Fade-${cedula}`);
    const b = await crearBarbero(admin, esp.id_especialidad);
    const tb = await login("barbero", b.cedula_barbero, b.contrasena);
    await asignarHorarioCompleto(tb.accessToken, b.cedula_barbero);
    ctx.idEsp = esp.id_especialidad;
    ctx.barbero = b.cedula_barbero;
  });

  it("H1-01: el cliente se registra (POST /clientes)", async () => {
    const r = await api().post("/clientes").send({
      cedula_cliente: cedula, nombre: "Sofía", apellido: "Ruiz", telefono: "3014445566",
      correo: `sofia${cedula}@test.com`, contrasena: "Sofia123",
    });
    expect(r.status).toBe(201);
  });

  it("H1-02: inicia sesión (POST /auth/login/cliente)", async () => {
    const r = await api().post("/auth/login/cliente").send({ cedula_cliente: cedula, contrasena: "Sofia123" });
    expect(r.status).toBe(200);
    ctx.token = r.body.accessToken;
  });

  it("H1-03: consulta el catálogo de especialidades (GET /especialidades)", async () => {
    const r = await api().get("/especialidades");
    expect(r.body.map((e: { id_especialidad: number }) => e.id_especialidad)).toContain(ctx.idEsp);
  });

  it("H1-04: consulta barberos disponibles para la fecha (GET /barberos/disponibles)", async () => {
    const r = await api().get(`/barberos/disponibles?id_especialidad=${ctx.idEsp}&fecha=${fechaFutura(5)}`).set(bearer(String(ctx.token)));
    expect(r.status).toBe(200);
    expect(r.body.map((b: { cedula_barbero: string }) => b.cedula_barbero)).toContain(ctx.barbero);
  });

  it("H1-05: agenda la cita (POST /citas)", async () => {
    const r = await api().post("/citas").set(bearer(String(ctx.token))).send({
      cedula_cliente: cedula, cedula_barbero: ctx.barbero, id_especialidad: ctx.idEsp, fecha: fechaFutura(5), hora: "16:30",
    });
    expect(r.status).toBe(201);
    ctx.cita = r.body.id_cita;
  });

  it("H1-06: ve la cita en 'mis citas' (GET /citas?cedula_cliente)", async () => {
    const r = await api().get(`/citas?cedula_cliente=${cedula}`).set(bearer(String(ctx.token)));
    expect(r.body).toHaveLength(1);
    expect(r.body[0].estado).toBe("Pendiente");
  });

  it("H1-07: cancela la cita (POST /citas/:id/cancelar)", async () => {
    const r = await api().post(`/citas/${ctx.cita}/cancelar`).set(bearer(String(ctx.token)));
    expect(r.body.estado).toBe("Cancelada");
  });
});

describe("Hilo H2 — Barbero: horario → agenda del día → completa cita", () => {
  const ctx: Record<string, string | number> = {};

  beforeAll(async () => {
    const admin = await loginAdmin();
    const esp = await crearEspecialidad(admin);
    const b = await crearBarbero(admin, esp.id_especialidad);
    const cedulaC = nuevaCedula();
    await api().post("/clientes").send({
      cedula_cliente: cedulaC, nombre: "Pedro", apellido: "Mora", telefono: "3020001122",
      correo: `pedro${cedulaC}@test.com`, contrasena: "Pedro123",
    });
    Object.assign(ctx, { idEsp: esp.id_especialidad, barbero: b.cedula_barbero, pass: b.contrasena, cliente: cedulaC });
  });

  it("H2-01: el barbero inicia sesión", async () => {
    ctx.token = (await login("barbero", String(ctx.barbero), String(ctx.pass))).accessToken;
    expect(ctx.token).toBeTruthy();
  });

  it("H2-02: define su horario semanal", async () => {
    const r = await asignarHorarioCompleto(String(ctx.token), String(ctx.barbero));
    expect(r).toHaveLength(7);
  });

  it("H2-03: un cliente agenda con él", async () => {
    const tc = (await login("cliente", String(ctx.cliente), "Pedro123")).accessToken;
    const r = await api().post("/citas").set(bearer(tc)).send({
      cedula_cliente: ctx.cliente, cedula_barbero: ctx.barbero, id_especialidad: ctx.idEsp, fecha: fechaFutura(2), hora: "09:00",
    });
    expect(r.status).toBe(201);
  });

  it("H2-04: el barbero consulta su agenda del día", async () => {
    const r = await api().get(`/citas?cedula_barbero=${ctx.barbero}&fecha=${fechaFutura(2)}`).set(bearer(String(ctx.token)));
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(1);
    ctx.cita = r.body[0].id_cita;
  });

  it("H2-05: confirma y luego completa la cita", async () => {
    const c = await api().patch(`/citas/${ctx.cita}/estado`).set(bearer(String(ctx.token))).send({ estado: "Confirmada" });
    expect(c.body.estado).toBe("Confirmada");
    const f = await api().patch(`/citas/${ctx.cita}/estado`).set(bearer(String(ctx.token))).send({ estado: "Completada" });
    expect(f.body.estado).toBe("Completada");
  });
});

describe("Hilo H3 — Administrador: catálogo → personal → reportes", () => {
  const ctx: Record<string, string | number> = {};

  it("H3-01: el superadmin inicia sesión", async () => {
    ctx.token = await loginAdmin();
    expect(ctx.token).toBeTruthy();
  });

  it("H3-02: crea una especialidad", async () => {
    const e = await crearEspecialidad(String(ctx.token), `Tinte-${Date.now()}`, 60);
    ctx.idEsp = e.id_especialidad;
  });

  it("H3-03: registra un barbero en esa especialidad", async () => {
    const b = await crearBarbero(String(ctx.token), Number(ctx.idEsp));
    ctx.barbero = b.cedula_barbero;
  });

  it("H3-04: lista todos los barberos (incluye el nuevo)", async () => {
    const r = await api().get("/barberos").set(bearer(String(ctx.token)));
    expect(r.body.map((b: { cedula_barbero: string }) => b.cedula_barbero)).toContain(ctx.barbero);
  });

  it("H3-05: actualiza los datos del barbero", async () => {
    const r = await api().put(`/barberos/${ctx.barbero}`).set(bearer(String(ctx.token))).send({ telefono: "3115550000" });
    expect(r.status).toBe(200);
    expect(r.body.telefono).toBe("3115550000");
  });

  it("H3-06: consulta los reportes y el barbero aparece con 0 citas", async () => {
    const r = await api().get("/reportes/barberos").set(bearer(String(ctx.token)));
    const fila = r.body.find((b: { cedula_barbero: string }) => b.cedula_barbero === ctx.barbero);
    expect(fila.citas.total).toBe(0);
  });

  it("H3-07: elimina el barbero", async () => {
    const r = await api().delete(`/barberos/${ctx.barbero}`).set(bearer(String(ctx.token)));
    expect(r.status).toBe(200);
    const g = await api().get(`/barberos/${ctx.barbero}`).set(bearer(String(ctx.token)));
    expect(g.status).toBe(404);
  });
});

describe("Hilo H4 — Sesión: login → refresh → logout", () => {
  const ctx: Record<string, string> = {};

  beforeAll(async () => {
    const cedula = nuevaCedula();
    await api().post("/clientes").send({
      cedula_cliente: cedula, nombre: "Eva", apellido: "Lis", telefono: "3030000000",
      correo: `eva${cedula}@test.com`, contrasena: "Eva12345",
    });
    ctx.cedula = cedula;
  });

  it("H4-01: login devuelve access y refresh token", async () => {
    const t = await login("cliente", ctx.cedula!, "Eva12345");
    Object.assign(ctx, t);
    expect(ctx.refreshToken).toBeTruthy();
  });

  it("H4-02: refresh entrega un nuevo par de tokens", async () => {
    await esperar(1100);
    const r = await api().post("/auth/refresh").send({ refreshToken: ctx.refreshToken });
    expect(r.status).toBe(200);
    ctx.refreshToken = r.body.refreshToken;
  });

  it("H4-03: logout revoca el refresh token", async () => {
    const r = await api().post("/auth/logout").send({ refreshToken: ctx.refreshToken });
    expect(r.status).toBe(200);
  });

  it("H4-04: el refresh revocado ya no sirve (401)", async () => {
    const r = await api().post("/auth/refresh").send({ refreshToken: ctx.refreshToken });
    expect(r.status).toBe(401);
  });
});


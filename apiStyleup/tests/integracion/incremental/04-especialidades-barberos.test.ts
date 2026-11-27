/**
 * NIVEL 4 — Especialidades + Barberos (relación FK) con autorización de SUPERADMIN.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { api, bearer, loginAdmin, crearEspecialidad, crearBarbero, login } from "../../helpers.js";

describe("Nivel 4 — Especialidades + Barberos", () => {
  let admin: string;
  beforeAll(async () => {
    admin = await loginAdmin();
  });

  it("INT-INC-22: admin crea especialidad y aparece en el catálogo público", async () => {
    const esp = await crearEspecialidad(admin, `Barba-${Date.now()}`, 20);
    const r = await api().get("/especialidades");
    expect(r.status).toBe(200);
    expect(r.body.some((e: { id_especialidad: number }) => e.id_especialidad === esp.id_especialidad)).toBe(true);
  });

  it("INT-INC-23: especialidad con nombre duplicado es rechazada", async () => {
    const nombre = `Dup-${Date.now()}`;
    await crearEspecialidad(admin, nombre);
    const r = await api().post("/especialidades").set(bearer(admin)).send({ especialidad: nombre, tiempo_estimado: 10 });
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
  });

  it("INT-INC-24: admin crea barbero vinculado a una especialidad existente", async () => {
    const esp = await crearEspecialidad(admin);
    const b = await crearBarbero(admin, esp.id_especialidad);
    const r = await api().get(`/barberos/${b.cedula_barbero}`).set(bearer(admin));
    expect(r.status).toBe(200);
    expect(r.body.id_especialidad).toBe(esp.id_especialidad);
    expect(r.body).not.toHaveProperty("contrasena");
  });

  it("INT-INC-25: barbero con especialidad inexistente es rechazado (no 201)", async () => {
    const r = await api().post("/barberos").set(bearer(admin)).send({
      cedula_barbero: "99887766", nombre: "X", apellido: "Y", id_especialidad: 999999,
      correo: "x99887766@test.com", contrasena: "Barbero123", telefono: "3000000000",
    });
    expect(r.status).not.toBe(201);
  });

  it("INT-INC-26: el barbero creado puede iniciar sesión (rol BARBERO)", async () => {
    const esp = await crearEspecialidad(admin);
    const b = await crearBarbero(admin, esp.id_especialidad);
    const t = await login("barbero", b.cedula_barbero, b.contrasena);
    expect(t.accessToken).toBeTruthy();
  });

  it("INT-INC-27: /barberos/disponibles filtra por especialidad", async () => {
    const e1 = await crearEspecialidad(admin);
    const e2 = await crearEspecialidad(admin);
    const b1 = await crearBarbero(admin, e1.id_especialidad);
    await crearBarbero(admin, e2.id_especialidad);
    const r = await api().get(`/barberos/disponibles?id_especialidad=${e1.id_especialidad}`).set(bearer(admin));
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(1);
    expect(r.body[0].cedula_barbero).toBe(b1.cedula_barbero);
  });
});


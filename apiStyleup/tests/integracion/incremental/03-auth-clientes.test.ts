/**
 * NIVEL 3 — Autenticación integrada con clientes, Prisma (BD) y JWT.
 */
import { describe, it, expect } from "vitest";
import { api, ADMIN, crearCliente, nuevaCedula, bearer, esperar } from "../../helpers.js";
import { verifyAccessToken } from "../../../src/utils/jwt.js";

describe("Nivel 3 — Auth + Clientes + BD", () => {
  it("INT-INC-15: registro de cliente persiste y no devuelve la contraseña", async () => {
    const cedula = nuevaCedula();
    const r = await api().post("/clientes").send({
      cedula_cliente: cedula, nombre: "Luis", apellido: "Rojas",
      telefono: "3001112233", correo: `l${cedula}@test.com`, contrasena: "Clave123",
    });
    expect(r.status).toBe(201);
    expect(r.body.cedula_cliente).toBe(cedula);
    expect(r.body).not.toHaveProperty("contrasena");
  });

  it("INT-INC-16: correo duplicado es rechazado con 409", async () => {
    const c = await crearCliente();
    const r = await api().post("/clientes").send({ ...c, cedula_cliente: nuevaCedula() });
    expect(r.status).toBe(409);
  });

  it("INT-INC-17: login de cliente emite access token con rol CLIENTE", async () => {
    const c = await crearCliente();
    const r = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: c.contrasena });
    expect(r.status).toBe(200);
    const claims = verifyAccessToken(r.body.accessToken);
    expect(claims.role).toBe("CLIENTE");
    expect(claims.sub).toBe(c.cedula_cliente);
    expect(r.body.refreshToken).toBeTruthy();
  });

  it("INT-INC-18: login con contraseña incorrecta responde 401 genérico", async () => {
    const c = await crearCliente();
    const r = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: "mala" });
    expect(r.status).toBe(401);
    expect(r.body.message).toBe("Credenciales inválidas");
  });

  it("INT-INC-19: login de superadmin sembrado en BD funciona", async () => {
    const r = await api().post("/auth/login/superadmin").send(ADMIN);
    expect(r.status).toBe(200);
    expect(verifyAccessToken(r.body.accessToken).role).toBe("SUPERADMIN");
  });

  it("INT-INC-20: refresh rota el token: el viejo queda revocado", async () => {
    const c = await crearCliente();
    const l = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: c.contrasena });
    await esperar(1100); // evita el defecto D-01 (tokens idénticos en el mismo segundo)
    const r1 = await api().post("/auth/refresh").send({ refreshToken: l.body.refreshToken });
    expect(r1.status).toBe(200);
    expect(r1.body.accessToken).toBeTruthy();
    const r2 = await api().post("/auth/refresh").send({ refreshToken: l.body.refreshToken });
    expect(r2.status).toBe(401);
  });

  it("INT-INC-21: el token emitido permite consultar el perfil del cliente", async () => {
    const c = await crearCliente();
    const l = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: c.contrasena });
    const r = await api().get(`/clientes/${c.cedula_cliente}`).set(bearer(l.body.accessToken));
    expect(r.status).toBe(200);
    expect(r.body.correo).toBe(c.correo);
  });
});

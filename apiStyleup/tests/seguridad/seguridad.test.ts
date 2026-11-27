/**
 * PRUEBAS DE SEGURIDAD (2.5.1)
 * Cada caso afirma el comportamiento SEGURO esperado. Si un caso falla,
 * se documenta como vulnerabilidad en el informe (no se "acomoda" la prueba).
 * Referencia: OWASP Top 10 2021 (A01 Control de acceso, A02 Criptografía,
 * A03 Inyección, A04 Diseño inseguro, A05 Configuración, A07 Autenticación).
 */
import { describe, it, expect, beforeAll } from "vitest";
import jwt from "jsonwebtoken";
import { api, bearer, escenarioBase, crearCliente, login, fechaFutura, loginAdmin } from "../helpers.js";

type Esc = Awaited<ReturnType<typeof escenarioBase>>;

describe("SEG — A07 Autenticación / gestión de tokens", () => {
  it("SEG-01: rutas protegidas sin token responden 401", async () => {
    const rutas = ["/citas?fecha=2030-01-01", "/barberos", "/reportes/metricas", "/horarios/barbero/12345678"];
    for (const ruta of rutas) {
      const r = await api().get(ruta);
      expect(r.status, ruta).toBe(401);
    }
  });

  it("SEG-02: token con algoritmo 'none' es rechazado", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ sub: "x", role: "SUPERADMIN" })).toString("base64url");
    const r = await api().get("/reportes/metricas").set(bearer(`${header}.${payload}.`));
    expect(r.status).toBe(401);
  });

  it("SEG-03: token expirado es rechazado", async () => {
    const vencido = jwt.sign({ sub: "x", role: "SUPERADMIN" }, process.env.JWT_ACCESS_SECRET!, { expiresIn: -10 });
    const r = await api().get("/reportes/metricas").set(bearer(vencido));
    expect(r.status).toBe(401);
  });

  it("SEG-04: escalada de rol con token falsificado (otra clave) es rechazada", async () => {
    const falso = jwt.sign({ sub: "x", role: "SUPERADMIN" }, "otra-clave-cualquiera-123456");
    const r = await api().get("/reportes/metricas").set(bearer(falso));
    expect(r.status).toBe(401);
  });

  it("SEG-05: mensaje de error de login no revela si el usuario existe", async () => {
    const c = await crearCliente();
    const noExiste = await api().post("/auth/login/cliente").send({ cedula_cliente: "10000009", contrasena: "x" });
    const malaClave = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: "x" });
    expect(noExiste.status).toBe(401);
    expect(noExiste.body.message).toBe(malaClave.body.message);
  });

  it("SEG-06: protección contra fuerza bruta (429 tras 10 intentos fallidos)", async () => {
    const c = await crearCliente();
    let ultimo = 0;
    for (let i = 0; i < 15; i++) {
      const r = await api().post("/auth/login/cliente").send({ cedula_cliente: c.cedula_cliente, contrasena: `mala${i}` });
      ultimo = r.status;
    }
    expect(ultimo).toBe(429);
  });
});

describe("SEG — A01 Control de acceso", () => {
  let e: Esc;
  let otro: { token: string; cedula: string };
  let citaDeE: string;

  beforeAll(async () => {
    e = await escenarioBase();
    const c2 = await crearCliente();
    otro = { token: (await login("cliente", c2.cedula_cliente, c2.contrasena)).accessToken, cedula: c2.cedula_cliente };
    const r = await api().post("/citas").set(bearer(e.clienteToken)).send({
      cedula_cliente: e.cliente.cedula_cliente, cedula_barbero: e.barbero.cedula_barbero,
      id_especialidad: e.esp.id_especialidad, fecha: fechaFutura(6), hora: "11:00",
    });
    citaDeE = r.body.id_cita;
  });

  it("SEG-07: un CLIENTE no accede a reportes de administración (403)", async () => {
    const r = await api().get("/reportes/metricas").set(bearer(e.clienteToken));
    expect(r.status).toBe(403);
  });

  it("SEG-08: un BARBERO no puede crear barberos (403)", async () => {
    const r = await api().post("/barberos").set(bearer(e.barberoToken)).send({});
    expect(r.status).toBe(403);
  });

  it("SEG-09: un CLIENTE no puede crear/eliminar especialidades (403)", async () => {
    const c = await api().post("/especialidades").set(bearer(e.clienteToken)).send({ especialidad: "Hack", tiempo_estimado: 1 });
    const d = await api().delete(`/especialidades/${e.esp.id_especialidad}`).set(bearer(e.clienteToken));
    expect(c.status).toBe(403);
    expect(d.status).toBe(403);
  });

  it("SEG-10: los datos de un cliente no son consultables sin autenticación", async () => {
    const r = await api().get(`/clientes/${e.cliente.cedula_cliente}`);
    expect(r.status).toBe(401);
  });

  it("SEG-11: un cliente no puede modificar los datos de otro cliente", async () => {
    const r = await api().put(`/clientes/${e.cliente.cedula_cliente}`).set(bearer(otro.token)).send({ correo: `hack${Date.now()}@evil.com` });
    expect([401, 403]).toContain(r.status);
  });

  it("SEG-12: un cliente no puede eliminar la cuenta de otro cliente", async () => {
    const victima = await crearCliente();
    const r = await api().delete(`/clientes/${victima.cedula_cliente}`).set(bearer(otro.token));
    expect([401, 403]).toContain(r.status);
  });

  it("SEG-13: IDOR — un cliente no puede cancelar la cita de otro cliente", async () => {
    const r = await api().post(`/citas/${citaDeE}/cancelar`).set(bearer(otro.token));
    expect([403, 404]).toContain(r.status);
  });

  it("SEG-14: un cliente no puede agendar citas a nombre de otro cliente", async () => {
    const r = await api().post("/citas").set(bearer(otro.token)).send({
      cedula_cliente: e.cliente.cedula_cliente, cedula_barbero: e.barbero.cedula_barbero,
      id_especialidad: e.esp.id_especialidad, fecha: fechaFutura(6), hora: "14:00",
    });
    expect(r.status).toBe(403);
  });

  it("SEG-15: un cliente no puede ver las citas de otro cliente", async () => {
    const r = await api().get(`/citas?cedula_cliente=${e.cliente.cedula_cliente}`).set(bearer(otro.token));
    expect(r.status).toBe(403);
  });

  it("SEG-16: un cliente no puede marcar su cita como 'Completada'", async () => {
    const r = await api().patch(`/citas/${citaDeE}/estado`).set(bearer(e.clienteToken)).send({ estado: "Completada" });
    expect(r.status).toBe(403);
  });

  it("SEG-17: un barbero no puede ver/editar el horario de otro barbero (403)", async () => {
    const r = await api().get(`/horarios/barbero/10000002`).set(bearer(e.barberoToken));
    expect(r.status).toBe(403);
  });
});

describe("SEG — A03 Inyección y validación de entradas", () => {
  it("SEG-18: inyección SQL en login es bloqueada por validación (400)", async () => {
    const r = await api().post("/auth/login/cliente").send({ cedula_cliente: "1' OR '1'='1", contrasena: "x' OR 1=1--" });
    expect(r.status).toBe(400);
  });

  it("SEG-19: inyección SQL en parámetros de ruta no altera la BD", async () => {
    const admin = await loginAdmin();
    const r = await api().get(`/barberos/${encodeURIComponent("1; DROP TABLE barberos;--")}`).set(bearer(admin));
    expect(r.status).toBe(404);
    const lista = await api().get("/barberos").set(bearer(admin));
    expect(lista.status).toBe(200);
  });

  it("SEG-20: inyección de operadores NoSQL/objetos en lugar de strings es rechazada", async () => {
    const r = await api().post("/auth/login/superadmin").send({ correo: { $ne: null }, contrasena: { $ne: null } });
    expect(r.status).toBe(400);
  });

  it("SEG-21: payload XSS en nombre no se ejecuta (se almacena como texto, React escapa)", async () => {
    const c = await crearCliente({ nombre: "<script>alert(1)</script>" });
    const t = await login("cliente", c.cedula_cliente, c.contrasena);
    const r = await api().get(`/clientes/${c.cedula_cliente}`).set(bearer(t.accessToken));
    expect(r.headers["content-type"]).toContain("application/json");
    expect(r.body.nombre).toBe("<script>alert(1)</script>");
  });

  it("SEG-22: cuerpos muy grandes son rechazados (413)", async () => {
    const r = await api().post("/clientes").send({ nombre: "x".repeat(200_000) });
    expect(r.status).toBe(413);
  });

  it("SEG-23: asignación masiva — no se puede cambiar la cédula (PK) vía PUT", async () => {
    const admin = await loginAdmin();
    const lista = await api().get("/barberos").set(bearer(admin));
    const b = lista.body[0];
    const r = await api().put(`/barberos/${b.cedula_barbero}`).set(bearer(admin)).send({ cedula_barbero: "11112222", nombre: "Mod" });
    expect(r.status).toBe(200);
    expect(r.body.cedula_barbero).toBe(b.cedula_barbero);
  });
});

describe("SEG — A02/A05 Criptografía y configuración", () => {
  it("SEG-24: ninguna respuesta expone contraseñas ni hashes", async () => {
    const admin = await loginAdmin();
    const r = await api().get("/barberos").set(bearer(admin));
    expect(JSON.stringify(r.body)).not.toMatch(/contrasena|\$2[aby]\$/);
  });

  it("SEG-25: el refresh token se almacena hasheado (sha256), no en claro", async () => {
    const { prisma } = await import("../../src/config/prisma.js");
    const c = await crearCliente();
    const t = await login("cliente", c.cedula_cliente, c.contrasena);
    const enClaro = await prisma.refreshToken.findFirst({ where: { token_hash: t.refreshToken } });
    expect(enClaro).toBeNull();
  });

  it("SEG-26: no se expone la tecnología del servidor (X-Powered-By)", async () => {
    const r = await api().get("/health");
    expect(r.headers["x-powered-by"]).toBeUndefined();
  });

  it("SEG-27: cabeceras de seguridad HTTP presentes (helmet)", async () => {
    const r = await api().get("/health");
    expect(r.headers["x-content-type-options"]).toBe("nosniff");
    expect(r.headers["x-frame-options"]).toBeDefined();
  });

  it("SEG-28: CORS no permite cualquier origen (*)", async () => {
    const r = await api().get("/health").set("Origin", "https://sitio-malicioso.com");
    expect(r.headers["access-control-allow-origin"]).not.toBe("*");
  });
});


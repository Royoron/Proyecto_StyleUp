// Utilidades compartidas por los scripts de k6.
import http from "k6/http";
import { check } from "k6";

export const BASE = __ENV.BASE_URL || "http://localhost:3002";
export const JSONH = { headers: { "Content-Type": "application/json" } };
export const auth = (t) => ({ headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` } });

export function fechaFutura(dias) {
  const d = new Date(Date.now() + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

/**
 * Prepara datos: especialidad, 5 barberos con horario completo y N clientes.
 * Se ejecuta UNA vez en setup() y se comparte con todos los usuarios virtuales.
 */
export function prepararDatos(nClientes = 300) {
  const sufijo = String(Date.now()).slice(-6);
  const admin = http.post(`${BASE}/auth/login/superadmin`,
    JSON.stringify({ correo: "admin@styleup.com", contrasena: "Admin12345!" }), JSONH).json("accessToken");

  const esp = http.post(`${BASE}/especialidades`,
    JSON.stringify({ especialidad: `Perf-${sufijo}`, tiempo_estimado: 30 }), auth(admin)).json();

  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const barberos = [];
  for (let i = 0; i < 5; i++) {
    const cedula = `7${sufijo}${i}`;
    http.post(`${BASE}/barberos`, JSON.stringify({
      cedula_barbero: cedula, nombre: `Barbero${i}`, apellido: "Perf", id_especialidad: esp.id_especialidad,
      correo: `b${cedula}@perf.com`, contrasena: "Barbero123", telefono: "3000000000",
    }), auth(admin));
    http.put(`${BASE}/horarios/barbero/${cedula}`, JSON.stringify({
      horario: dias.map((dia) => ({ dia, hora_inicio: "00:00", hora_fin: "23:59" })),
    }), auth(admin));
    barberos.push(cedula);
  }

  const clientes = [];
  const reqs = [];
  for (let i = 0; i < nClientes; i++) {
    const cedula = `8${sufijo}${String(i).padStart(3, "0")}`;
    clientes.push(cedula);
    reqs.push(["POST", `${BASE}/clientes`, JSON.stringify({
      cedula_cliente: cedula, nombre: "Cliente", apellido: `Perf${i}`, telefono: "3000000000",
      correo: `c${cedula}@perf.com`, contrasena: "Cliente123",
    }), JSONH]);
  }
  for (let i = 0; i < reqs.length; i += 20) http.batch(reqs.slice(i, i + 20));

  // Un token por cliente para no penalizar cada iteración con bcrypt
  const tokens = [];
  for (let i = 0; i < clientes.length; i += 20) {
    const lote = clientes.slice(i, i + 20).map((c) => ["POST", `${BASE}/auth/login/cliente`,
      JSON.stringify({ cedula_cliente: c, contrasena: "Cliente123" }), JSONH]);
    http.batch(lote).forEach((r) => tokens.push(r.json("accessToken")));
  }

  return { admin, idEsp: esp.id_especialidad, barberos, clientes, tokens };
}

/** Flujo típico de un cliente: catálogo → disponibles → mis citas → (a veces) reservar */
export function flujoCliente(data, reservar = true) {
  const idx = (__VU - 1) % data.clientes.length;
  const cedula = data.clientes[idx];
  const tk = data.tokens[idx];
  const fecha = fechaFutura(1 + (__ITER % 60));

  const r1 = http.get(`${BASE}/especialidades`, { tags: { endpoint: "GET /especialidades" } });
  check(r1, { "catálogo 200": (r) => r.status === 200 });

  const r2 = http.get(`${BASE}/barberos/disponibles?id_especialidad=${data.idEsp}&fecha=${fecha}`,
    Object.assign(auth(tk), { tags: { endpoint: "GET /barberos/disponibles" } }));
  check(r2, { "disponibles 200": (r) => r.status === 200 });

  const r3 = http.get(`${BASE}/citas?cedula_cliente=${cedula}`,
    Object.assign(auth(tk), { tags: { endpoint: "GET /citas" } }));
  check(r3, { "mis citas 200": (r) => r.status === 200 });

  if (reservar && __ITER % 3 === 0) {
    const min = String((__VU * 7 + __ITER) % 60).padStart(2, "0");
    const hora = `${String((__VU + __ITER) % 24).padStart(2, "0")}:${min}`;
    const r4 = http.post(`${BASE}/citas`, JSON.stringify({
      cedula_cliente: cedula, cedula_barbero: data.barberos[__VU % data.barberos.length],
      id_especialidad: data.idEsp, fecha, hora,
    }), Object.assign(auth(tk), { tags: { endpoint: "POST /citas" } }));
    // 201 creada o 409 turno ocupado: ambos son respuestas correctas del negocio
    check(r4, { "reserva 201/409": (r) => r.status === 201 || r.status === 409 });
  }
}

/** Login real (bcrypt) — la operación más costosa en CPU */
export function flujoLogin(data) {
  const idx = (__VU - 1) % data.clientes.length;
  const r = http.post(`${BASE}/auth/login/cliente`,
    JSON.stringify({ cedula_cliente: data.clientes[idx], contrasena: "Cliente123" }),
    Object.assign({}, JSONH, { tags: { endpoint: "POST /auth/login" } }));
  check(r, { "login 200": (res) => res.status === 200 });
}


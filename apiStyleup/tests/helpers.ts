import request from "supertest";
import { app } from "../src/app.js";

export const api = () => request(app);

export const ADMIN = { correo: "admin@styleup.com", contrasena: "Admin12345!" };
export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;

const usadas = new Set<string>();
/** Genera una cédula única (8 dígitos) para que cada prueba sea independiente */
export function nuevaCedula() {
  let c: string;
  do {
    c = String(10_000_000 + Math.floor(Math.random() * 89_999_999));
  } while (usadas.has(c));
  usadas.add(c);
  return c;
}

/** Fecha futura en formato YYYY-MM-DD (días a partir de hoy) */
export function fechaFutura(dias = 3) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

let adminTokenCache: string | null = null;
/**
 * Login de superadmin (cacheado por archivo de prueba).
 * NOTA: se reintenta tras 1,1 s porque la API tiene el defecto D-01
 * (dos logins del mismo usuario en el mismo segundo → 500). El defecto
 * se verifica explícitamente en tests/fiabilidad.
 */
export async function loginAdmin() {
  if (adminTokenCache) return adminTokenCache;
  let res = await api().post("/auth/login/superadmin").send(ADMIN);
  if (res.status === 500) {
    await esperar(1100);
    res = await api().post("/auth/login/superadmin").send(ADMIN);
  }
  if (res.status !== 200) throw new Error(`Login admin falló: ${res.status}`);
  adminTokenCache = res.body.accessToken as string;
  return adminTokenCache;
}

export async function crearEspecialidad(adminToken: string, nombre?: string, tiempo = 30) {
  const res = await api()
    .post("/especialidades")
    .set(bearer(adminToken))
    .send({ especialidad: nombre ?? `Corte-${nuevaCedula()}`, tiempo_estimado: tiempo });
  if (res.status !== 201) throw new Error(`Crear especialidad falló: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body as { id_especialidad: number; especialidad: string };
}

export async function crearCliente(data: Partial<Record<string, string>> = {}) {
  const cedula = data.cedula_cliente ?? nuevaCedula();
  const body = {
    cedula_cliente: cedula,
    nombre: "Ana",
    apellido: "Pérez",
    telefono: "3001234567",
    correo: `cliente${cedula}@test.com`,
    contrasena: "Cliente123",
    ...data,
  };
  const res = await api().post("/clientes").send(body);
  if (res.status !== 201) throw new Error(`Crear cliente falló: ${res.status} ${JSON.stringify(res.body)}`);
  return { ...body, cedula_cliente: cedula };
}

export async function crearBarbero(adminToken: string, id_especialidad: number) {
  const cedula = nuevaCedula();
  const body = {
    cedula_barbero: cedula,
    nombre: "Carlos",
    apellido: "Gómez",
    id_especialidad,
    correo: `barbero${cedula}@test.com`,
    contrasena: "Barbero123",
    telefono: "3109876543",
  };
  const res = await api().post("/barberos").set(bearer(adminToken)).send(body);
  if (res.status !== 201) throw new Error(`Crear barbero falló: ${res.status} ${JSON.stringify(res.body)}`);
  return body;
}

export async function login(rol: "cliente" | "barbero", cedula: string, contrasena: string) {
  const campo = rol === "cliente" ? "cedula_cliente" : "cedula_barbero";
  const res = await api().post(`/auth/login/${rol}`).send({ [campo]: cedula, contrasena });
  if (res.status !== 200) throw new Error(`Login ${rol} falló: ${res.status}`);
  return res.body as { accessToken: string; refreshToken: string };
}

/** Horario semanal completo 08:00–18:00 todos los días */
export async function asignarHorarioCompleto(token: string, cedula_barbero: string) {
  const horario = DIAS.map((dia) => ({ dia, hora_inicio: "08:00", hora_fin: "18:00" }));
  const res = await api().put(`/horarios/barbero/${cedula_barbero}`).set(bearer(token)).send({ horario });
  if (res.status !== 200) throw new Error(`Horario falló: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

/** Crea un escenario completo: especialidad + barbero con horario + cliente, con sus tokens */
export async function escenarioBase() {
  const adminToken = await loginAdmin();
  const esp = await crearEspecialidad(adminToken);
  const barbero = await crearBarbero(adminToken, esp.id_especialidad);
  const cliente = await crearCliente();
  const tB = await login("barbero", barbero.cedula_barbero, barbero.contrasena);
  const tC = await login("cliente", cliente.cedula_cliente, cliente.contrasena);
  await asignarHorarioCompleto(tB.accessToken, barbero.cedula_barbero);
  return { adminToken, esp, barbero, cliente, barberoToken: tB.accessToken, clienteToken: tC.accessToken, clienteRefresh: tC.refreshToken };
}

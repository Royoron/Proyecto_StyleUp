/**
 * NIVEL 5 — Horarios integrados con barberos y estados de barbero.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { api, bearer, loginAdmin, crearEspecialidad, crearBarbero, login, fechaFutura } from "../../helpers.js";

describe("Nivel 5 — Horarios + Barberos", () => {
  let admin: string;
  let barbero: { cedula_barbero: string; contrasena: string };
  let tokenB: string;
  let idEsp: number;

  beforeAll(async () => {
    admin = await loginAdmin();
    const esp = await crearEspecialidad(admin);
    idEsp = esp.id_especialidad;
    barbero = await crearBarbero(admin, idEsp);
    tokenB = (await login("barbero", barbero.cedula_barbero, barbero.contrasena)).accessToken;
  });

  it("INT-INC-28: el barbero registra su horario semanal (estado Disponible)", async () => {
    const r = await api().put(`/horarios/barbero/${barbero.cedula_barbero}`).set(bearer(tokenB)).send({
      horario: [
        { dia: "Lunes", hora_inicio: "08:00", hora_fin: "12:00" },
        { dia: "Lunes", hora_inicio: "14:00", hora_fin: "18:00" },
        { dia: "Miércoles", hora_inicio: "09:00", hora_fin: "17:00" },
      ],
    });
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(3);
  });

  it("INT-INC-29: el horario guardado se consulta por barbero", async () => {
    const r = await api().get(`/horarios/barbero/${barbero.cedula_barbero}`).set(bearer(tokenB));
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(3);
  });

  it("INT-INC-30: reemplazar el horario elimina las franjas anteriores", async () => {
    const r = await api().put(`/horarios/barbero/${barbero.cedula_barbero}`).set(bearer(tokenB)).send({
      horario: [{ dia: "Viernes", hora_inicio: "10:00", hora_fin: "16:00" }],
    });
    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(1);
  });

  it("INT-INC-31: franja con hora_inicio >= hora_fin es rechazada (400)", async () => {
    const r = await api().put(`/horarios/barbero/${barbero.cedula_barbero}`).set(bearer(tokenB)).send({
      horario: [{ dia: "Martes", hora_inicio: "18:00", hora_fin: "08:00" }],
    });
    expect(r.status).toBe(400);
  });

  it("INT-INC-32: horario para barbero inexistente responde 404 (como admin)", async () => {
    const r = await api().put(`/horarios/barbero/10000001`).set(bearer(admin)).send({ horario: [] });
    expect(r.status).toBe(404);
  });

  it("INT-INC-32b: un barbero no puede gestionar el horario de otro (403)", async () => {
    const r = await api().put(`/horarios/barbero/10000001`).set(bearer(tokenB)).send({ horario: [] });
    expect(r.status).toBe(403);
  });

  it("INT-INC-33: disponibles por fecha solo incluye barberos que atienden ese día", async () => {
    // El barbero solo atiende Viernes (INT-INC-30). Buscamos un día que no sea viernes.
    let dias = 1;
    while (new Date(`${fechaFutura(dias)}T00:00:00Z`).getUTCDay() === 5) dias++;
    const r = await api().get(`/barberos/disponibles?id_especialidad=${idEsp}&fecha=${fechaFutura(dias)}`).set(bearer(tokenB));
    expect(r.status).toBe(200);
    expect(r.body.find((b: { cedula_barbero: string }) => b.cedula_barbero === barbero.cedula_barbero)).toBeUndefined();
  });
});

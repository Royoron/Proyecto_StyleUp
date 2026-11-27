/**
 * PRUEBAS DE INTEGRACIÓN INCREMENTAL (ascendente / bottom-up)
 * NIVEL 1 — Utilidades base: jwt, password, date, ApiError.
 * Son los módulos hoja de los que dependen todos los demás.
 */
import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from "../../../src/utils/jwt.js";
import { hashPassword, verifyPassword } from "../../../src/utils/password.js";
import { ensureNotPastDate, truncateToDate } from "../../../src/utils/date.js";
import { ApiError } from "../../../src/utils/apiError.js";

describe("Nivel 1 — Utilidades", () => {
  it("INT-INC-01: jwt firma y verifica un access token con rol y sujeto", () => {
    const token = signAccessToken({ sub: "12345678", role: "CLIENTE" });
    const claims = verifyAccessToken(token);
    expect(claims.sub).toBe("12345678");
    expect(claims.role).toBe("CLIENTE");
    expect(claims.exp).toBeGreaterThan(claims.iat!);
  });

  it("INT-INC-02: un refresh token NO es válido como access token (secretos distintos)", () => {
    const refresh = signRefreshToken({ sub: "1", role: "BARBERO" });
    expect(verifyRefreshToken(refresh).role).toBe("BARBERO");
    expect(() => verifyAccessToken(refresh)).toThrow();
  });

  it("INT-INC-03: un token firmado con otra clave es rechazado", () => {
    const falso = jwt.sign({ sub: "1", role: "SUPERADMIN" }, "clave-del-atacante-1234567");
    expect(() => verifyAccessToken(falso)).toThrow();
  });

  it("INT-INC-04: password hashea con bcrypt y verifica correctamente", async () => {
    const hash = await hashPassword("Secreta123");
    expect(hash).not.toBe("Secreta123");
    expect(hash).toMatch(/^\$2[aby]\$10\$/);
    expect(await verifyPassword("Secreta123", hash)).toBe(true);
    expect(await verifyPassword("otra", hash)).toBe(false);
  });

  it("INT-INC-05: date rechaza fechas pasadas y acepta hoy/futuro", () => {
    const hoy = new Date();
    const ayer = new Date(Date.now() - 86_400_000);
    const manana = new Date(Date.now() + 86_400_000);
    expect(ensureNotPastDate(hoy)).toBe(true);
    expect(ensureNotPastDate(manana)).toBe(true);
    expect(ensureNotPastDate(ayer)).toBe(false);
    expect(truncateToDate(hoy).getHours()).toBe(0);
  });

  it("INT-INC-06: ApiError transporta código HTTP y detalles", () => {
    const e = new ApiError(409, "Conflicto", { campo: "correo" });
    expect(e).toBeInstanceOf(Error);
    expect(e.statusCode).toBe(409);
    expect(e.details).toEqual({ campo: "correo" });
  });
});


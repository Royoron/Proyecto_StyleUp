/**
 * NIVEL 2 — Middlewares integrados con utilidades (auth→jwt, validate→zod,
 * authorize→rol, errorHandler→ApiError) sobre una app Express de prueba.
 */
import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { auth } from "../../../src/middlewares/auth.js";
import { authorize } from "../../../src/middlewares/authorize.js";
import { validate } from "../../../src/middlewares/validate.js";
import { errorHandler } from "../../../src/middlewares/errorHandler.js";
import { ApiError } from "../../../src/utils/apiError.js";
import { signAccessToken } from "../../../src/utils/jwt.js";

function appPrueba() {
  const app = express();
  app.use(express.json());
  app.get("/privado", auth, (req, res) => res.json(req.user));
  app.get("/admin", auth, authorize(["SUPERADMIN"]), (_req, res) => res.json({ ok: true }));
  app.post(
    "/validar",
    validate(z.object({ body: z.object({ edad: z.coerce.number().int().positive() }) })),
    (req, res) => res.json(req.body),
  );
  app.get("/error-api", () => {
    throw new ApiError(418, "Soy una tetera");
  });
  app.get("/error-generico", () => {
    throw new Error("detalle interno secreto");
  });
  app.use(errorHandler);
  return app;
}

describe("Nivel 2 — Middlewares + utilidades", () => {
  const app = appPrueba();
  const tokenCliente = signAccessToken({ sub: "11111111", role: "CLIENTE" });
  const tokenAdmin = signAccessToken({ sub: "adm", role: "SUPERADMIN" });

  it("INT-INC-07: auth sin cabecera Authorization responde 401", async () => {
    const r = await request(app).get("/privado");
    expect(r.status).toBe(401);
  });

  it("INT-INC-08: auth con token válido inyecta req.user", async () => {
    const r = await request(app).get("/privado").set("Authorization", `Bearer ${tokenCliente}`);
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ sub: "11111111", role: "CLIENTE" });
  });

  it("INT-INC-09: auth con token corrupto responde 401", async () => {
    const r = await request(app).get("/privado").set("Authorization", "Bearer abc.def.ghi");
    expect(r.status).toBe(401);
  });

  it("INT-INC-10: authorize bloquea rol no permitido (403) y deja pasar al permitido", async () => {
    const r1 = await request(app).get("/admin").set("Authorization", `Bearer ${tokenCliente}`);
    const r2 = await request(app).get("/admin").set("Authorization", `Bearer ${tokenAdmin}`);
    expect(r1.status).toBe(403);
    expect(r2.status).toBe(200);
  });

  it("INT-INC-11: validate rechaza datos inválidos con 400 y lista de issues", async () => {
    const r = await request(app).post("/validar").send({ edad: -3 });
    expect(r.status).toBe(400);
    expect(r.body.message).toBe("Validación fallida");
    expect(Array.isArray(r.body.issues)).toBe(true);
  });

  it("INT-INC-12: validate transforma (coerce) los datos válidos", async () => {
    const r = await request(app).post("/validar").send({ edad: "25" });
    expect(r.status).toBe(200);
    expect(r.body.edad).toBe(25);
  });

  it("INT-INC-13: errorHandler traduce ApiError a su código HTTP", async () => {
    const r = await request(app).get("/error-api");
    expect(r.status).toBe(418);
    expect(r.body.message).toBe("Soy una tetera");
  });

  it("INT-INC-14: errorHandler oculta errores internos (500 genérico)", async () => {
    const r = await request(app).get("/error-generico");
    expect(r.status).toBe(500);
    expect(JSON.stringify(r.body)).not.toContain("secreto");
  });
});


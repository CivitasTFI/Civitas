import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import app from "../../src/app";
import { errorHandler } from "../../src/middlewares/errorHandler";
import { AppError } from "../../src/utils/AppError";

function appConError(error: Error) {
  const servidor = express();
  servidor.get("/error", (_req, _res, next) => next(error));
  servidor.use(errorHandler);
  return servidor;
}

describe("errorHandler: validación HTTP", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    { caso: "truncado", body: '{"piso_dpto":"3° A"' },
    { caso: "con sintaxis inválida", body: '{"piso_dpto":}' },
  ])("responde 400 INVALID_JSON cuando el parser recibe JSON $caso", async ({ body }) => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app)
      .post("/unidades")
      .set("Content-Type", "application/json")
      .send(body)
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: expect.stringMatching(/json.*válido|json.*malformado/i),
      },
    });
  });

  it("mantiene el formato de un AppError 404 sin detalles", async () => {
    const error = new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");

    const response = await request(appConError(error)).get("/error").expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
  });

  it("mantiene el estado, código, mensaje y detalles de un AppError de negocio", async () => {
    const details = { residentes: true, reclamos: false };
    const error = new AppError(409, "CONFLICT", "La unidad tiene vínculos", details);

    const response = await request(appConError(error)).get("/error").expect(409);

    expect(response.body).toEqual({
      success: false,
      error: { code: "CONFLICT", message: "La unidad tiene vínculos", details },
    });
  });

  it("conserva un SyntaxError interno como 500 en lugar de confundirlo con JSON malformado del cliente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(appConError(new SyntaxError("Fallo interno")))
      .get("/error")
      .expect(500);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
  });
});

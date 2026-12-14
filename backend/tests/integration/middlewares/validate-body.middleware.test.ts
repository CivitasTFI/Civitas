import express, { type RequestHandler } from "express";
import request from "supertest";
import type { ZodType } from "zod";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorHandler } from "../../../src/middlewares/error-handler.middleware";
import { validateBody } from "../../../src/middlewares/validate-body.middleware";
import { successResponse } from "../../../src/utils/http-response";
import {
  actualizarUnidadSchema,
  crearUnidadSchema,
  reemplazarUnidadSchema,
} from "../../../src/validators/unidad-funcional.schema";

const datosValidos = { piso_dpto: "3° A", consorcio_id: 1 };

function crearContexto(schema: ZodType = crearUnidadSchema) {
  const controlador = vi.fn<RequestHandler>((req, res) => {
    res.status(200).json(successResponse(req.body));
  });
  const app = express();
  app.use(express.json());
  app.post("/validacion", validateBody(schema), controlador);
  app.use(errorHandler);

  return { app, controlador };
}

async function comprobarError(schema: ZodType, datos: object | undefined) {
  const { app, controlador } = crearContexto(schema);
  const response = await request(app)
    .post("/validacion")
    .send(datos)
    .expect(400)
    .expect("Content-Type", /json/);

  expect(response.body).toMatchObject({
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message: expect.stringMatching(/validación|datos.*válidos/i),
      details: expect.any(Array),
    },
  });
  expect(response.body.error.details.length).toBeGreaterThan(0);
  expect(response.body).not.toHaveProperty("data");
  expect(controlador).not.toHaveBeenCalled();

  return response;
}

describe("validateBody", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    { caso: "creación", schema: crearUnidadSchema },
    { caso: "reemplazo completo", schema: reemplazarUnidadSchema },
  ])("deja pasar un body válido de $caso y ejecuta el controlador una vez", async ({ schema }) => {
    const { app, controlador } = crearContexto(schema);

    const response = await request(app).post("/validacion").send(datosValidos).expect(200);

    expect(response.body).toEqual({ success: true, data: datosValidos });
    expect(controlador).toHaveBeenCalledTimes(1);
  });

  it("admite un PATCH válido sin agregar campos omitidos", async () => {
    const { app, controlador } = crearContexto(actualizarUnidadSchema);
    const datos = { piso_dpto: "PB C" };

    const response = await request(app).post("/validacion").send(datos).expect(200);

    expect(response.body).toEqual({ success: true, data: datos });
    expect(controlador).toHaveBeenCalledTimes(1);
  });

  it("entrega al controlador el resultado procesado por Zod en lugar del body original", async () => {
    const schema = crearUnidadSchema.transform((datos) => ({ ...datos, piso_dpto: datos.piso_dpto.trim() }));
    const { app, controlador } = crearContexto(schema);

    const response = await request(app)
      .post("/validacion")
      .send({ ...datosValidos, piso_dpto: " 3° A " })
      .expect(200);

    expect(response.body).toEqual({ success: true, data: datosValidos });
    expect(controlador).toHaveBeenCalledTimes(1);
  });

  it("responde 400 con los dos campos faltantes y sus mensajes en español", async () => {
    const response = await comprobarError(crearUnidadSchema, {});

    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: ["piso_dpto"], message: expect.stringMatching(/piso.*departamento/i) }),
      expect.objectContaining({ path: ["consorcio_id"], message: expect.stringMatching(/consorcio/i) }),
    ]));
  });

  it("rechaza una petición sin body antes de ejecutar el controlador", async () => {
    await comprobarError(crearUnidadSchema, undefined);
  });

  it("rechaza un array como body aunque contenga datos de unidad válidos", async () => {
    await comprobarError(crearUnidadSchema, [datosValidos]);
  });

  it("no convierte a número un consorcio enviado como texto", async () => {
    const response = await comprobarError(crearUnidadSchema, { ...datosValidos, consorcio_id: "1" });

    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: ["consorcio_id"], message: expect.stringMatching(/consorcio/i) }),
    ]));
  });

  it.each([
    { caso: "el ID de la unidad", extra: { id: 7 } },
    { caso: "un campo desconocido", extra: { activo: true } },
  ])("impide llegar al controlador si el body contiene $caso", async ({ extra }) => {
    await comprobarError(crearUnidadSchema, { ...datosValidos, ...extra });
  });

  it("rechaza un reemplazo completo si falta el consorcio", async () => {
    const response = await comprobarError(reemplazarUnidadSchema, { piso_dpto: "PB C" });

    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: ["consorcio_id"], message: expect.stringMatching(/consorcio/i) }),
    ]));
  });

  it("rechaza un PATCH vacío con el detalle de validación en español", async () => {
    const response = await comprobarError(actualizarUnidadSchema, {});

    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: [], message: expect.stringMatching(/al menos.*campo/i) }),
    ]));
  });

  it("rechaza un PATCH con consorcio cero", async () => {
    await comprobarError(actualizarUnidadSchema, { consorcio_id: 0 });
  });

  it("conserva el error 500 si el esquema produce un fallo interno ajeno a la validación", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const schema = crearUnidadSchema.refine(() => { throw new Error("Fallo interno del validador"); });
    const { app, controlador } = crearContexto(schema);

    const response = await request(app).post("/validacion").send(datosValidos).expect(500);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
    expect(controlador).not.toHaveBeenCalled();
  });
});

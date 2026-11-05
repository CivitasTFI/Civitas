import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../../src/app";
import unidades from "../../src/mocks/unidad-funcional.json";
import { MockUnidadFuncionalRepository } from "../../src/repositories/MockUnidadFuncionalRepository";
import type { ActualizarUnidadInput } from "../../src/validators/unidad.schema";

const datosEditados = { piso_dpto: "PB D", consorcio_id: 2 };
const primerIdNuevo = Math.max(...unidades.map((unidad) => unidad.id)) + 1;

function actualizarUnidad(
  app: ReturnType<typeof crearApp>,
  datos: ActualizarUnidadInput,
  id = unidades[0].id,
) {
  return request(app).patch(`/unidades/${id}`).send(datos).expect(200);
}

async function comprobarListadoInicial(app: ReturnType<typeof crearApp>) {
  const listado = await request(app).get("/unidades").expect(200);

  expect(listado.body).toEqual({
    success: true,
    data: {
      data: unidades,
      meta: { page: 1, limit: 10, total: unidades.length, totalPages: 1 },
    },
  });
}

async function comprobarRechazoSinCambios(app: ReturnType<typeof crearApp>) {
  await comprobarListadoInicial(app);

  const alta = await request(app).post("/unidades").send(datosEditados).expect(201);

  expect(alta.body).toEqual({ success: true, data: { id: primerIdNuevo, ...datosEditados } });
}

describe("PATCH /unidades/:id", () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(() => { app = crearApp(); });
  afterEach(() => vi.restoreAllMocks());

  it.each([
    { caso: "solo piso_dpto", cambios: { piso_dpto: "PB D" }, esperada: { ...unidades[0], piso_dpto: "PB D" } },
    { caso: "solo consorcio_id", cambios: { consorcio_id: 2 }, esperada: { ...unidades[0], consorcio_id: 2 } },
    { caso: "ambos campos", cambios: datosEditados, esperada: { id: unidades[0].id, ...datosEditados } },
  ])("actualiza $caso y responde 200 conservando el ID y los campos omitidos", async ({ cambios, esperada }) => {
    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .send(cambios)
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: esperada });
  });

  it("refleja la edición parcial en el detalle y el listado filtrado sin alterar las otras unidades", async () => {
    const actualizacion = await actualizarUnidad(app, { piso_dpto: "PB D" });

    const detalle = await request(app).get(`/unidades/${unidades[0].id}`).expect(200);
    const filtrado = await request(app)
      .get("/unidades")
      .query({ consorcio_id: 1, piso_dpto: " pb d ", sortBy: "id", order: "desc", page: 1, limit: 1 })
      .expect(200);
    const completo = await request(app).get("/unidades").expect(200);

    expect(detalle.body).toEqual(actualizacion.body);
    expect(filtrado.body).toEqual({
      success: true,
      data: {
        data: [actualizacion.body.data],
        meta: { page: 1, limit: 1, total: 1, totalPages: 1 },
      },
    });
    expect(completo.body.data.data).toEqual([actualizacion.body.data, ...unidades.slice(1)]);
    expect(completo.body.data.meta.total).toBe(unidades.length);
  });

  it("acumula cambios de PATCH sucesivos sin perder valores previos ni consumir IDs", async () => {
    await actualizarUnidad(app, { piso_dpto: "PB D" });
    const segunda = await actualizarUnidad(app, { consorcio_id: 2 });
    const detalle = await request(app).get(`/unidades/${unidades[0].id}`).expect(200);
    const listado = await request(app).get("/unidades").expect(200);

    expect(segunda.body).toEqual({ success: true, data: { id: unidades[0].id, ...datosEditados } });
    expect(detalle.body).toEqual(segunda.body);
    expect(listado.body.data.meta.total).toBe(unidades.length);
    const alta = await request(app).post("/unidades").send(datosEditados).expect(201);
    expect(alta.body.data.id).toBe(primerIdNuevo);
  });

  it("interpreta numéricamente un ID con ceros iniciales", async () => {
    const response = await request(app).patch("/unidades/001").send({ piso_dpto: "PB D" }).expect(200);

    expect(response.body).toEqual({ success: true, data: { ...unidades[0], piso_dpto: "PB D" } });
  });

  it("actualiza parcialmente una unidad recién creada conservando su consorcio y la cantidad de registros", async () => {
    const datosAlta = { piso_dpto: "PB C", consorcio_id: 2 };
    const alta = await request(app).post("/unidades").send(datosAlta).expect(201);

    const actualizacion = await actualizarUnidad(app, { piso_dpto: "PB D" }, alta.body.data.id);
    const detalle = await request(app).get(`/unidades/${alta.body.data.id}`).expect(200);
    const listado = await request(app).get("/unidades").expect(200);

    expect(actualizacion.body).toEqual({
      success: true,
      data: { id: alta.body.data.id, ...datosAlta, piso_dpto: "PB D" },
    });
    expect(detalle.body).toEqual(actualizacion.body);
    expect(listado.body.data.meta.total).toBe(unidades.length + 1);
  });

  it.each([
    { caso: "vacío", body: {}, campos: [[]] },
    { caso: "con piso en blanco", body: { piso_dpto: "   " }, campos: [["piso_dpto"]] },
    { caso: "con piso de más de 20 caracteres", body: { piso_dpto: "A".repeat(21) }, campos: [["piso_dpto"]] },
    { caso: "con consorcio como texto", body: { consorcio_id: "2" }, campos: [["consorcio_id"]] },
    { caso: "con consorcio cero", body: { consorcio_id: 0 }, campos: [["consorcio_id"]] },
    { caso: "como array", body: [{ piso_dpto: "PB D" }], campos: [[]] },
    { caso: "con un ID en el body", body: { piso_dpto: "PB D", id: 100 }, campos: [[]] },
    { caso: "con un campo desconocido", body: { piso_dpto: "PB D", activo: true }, campos: [[]] },
  ])("rechaza el body $caso con 400 sin alterar registros ni consumir IDs", async ({ body, campos }) => {
    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .send(body)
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
    expect(response.body.error.details).toEqual(expect.arrayContaining(campos.map((path) =>
      expect.objectContaining({ path, message: expect.stringMatching(/\S/) }),
    )));
    expect(response.body).not.toHaveProperty("data");
    await comprobarRechazoSinCambios(app);
  });

  it("rechaza una petición sin body con 400 y conserva el estado inicial", async () => {
    const response = await request(app).patch(`/unidades/${unidades[0].id}`).expect(400);

    expect(response.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    await comprobarRechazoSinCambios(app);
  });

  it.each(["0", "abc", "9007199254740992"])(
    "rechaza el ID inválido '%s' con 400 sin cambiar el estado",
    async (id) => {
      const response = await request(app).patch(`/unidades/${id}`).send({ piso_dpto: "PB D" }).expect(400);

      expect(response.body).toEqual({
        success: false,
        error: { code: "INVALID_ID", message: expect.stringMatching(/entero.*seguro.*positivo/i) },
      });
      await comprobarRechazoSinCambios(app);
    },
  );

  it("devuelve 404 para una unidad inexistente sin crear registros", async () => {
    const response = await request(app)
      .patch(`/unidades/${primerIdNuevo}`)
      .send({ piso_dpto: "PB D" })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("devuelve 404 para un consorcio inexistente conservando ambos campos anteriores", async () => {
    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .send({ consorcio_id: 999 })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 400 INVALID_JSON ante JSON malformado sin alterar el estado", async () => {
    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .set("Content-Type", "application/json")
      .send('{"piso_dpto":')
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INVALID_JSON", message: expect.stringMatching(/json.*válido|json.*malformado/i) },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("devuelve 404 si la unidad ya no existe al persistir la actualización parcial", async () => {
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "update").mockResolvedValue(null);

    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .send({ piso_dpto: "PB D" })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 500 con un mensaje genérico si falla update y conserva los registros", async () => {
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "update")
      .mockRejectedValue(new Error("Fallo privado de actualización parcial"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app)
      .patch(`/unidades/${unidades[0].id}`)
      .send({ piso_dpto: "PB D" })
      .expect(500);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("mantiene las actualizaciones parciales aisladas entre aplicaciones sin modificar los fixtures", async () => {
    const originales = structuredClone(unidades);

    await actualizarUnidad(app, { piso_dpto: "PB D" });
    const otraApp = crearApp();

    await comprobarListadoInicial(otraApp);
    expect(unidades).toEqual(originales);
  });
});

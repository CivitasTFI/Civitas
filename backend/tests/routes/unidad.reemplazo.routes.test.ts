import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../../src/app";
import unidades from "../../src/mocks/unidad-funcional.json";
import { MockUnidadFuncionalRepository } from "../../src/repositories/MockUnidadFuncionalRepository";
import type { ReemplazarUnidadInput } from "../../src/validators/unidad.schema";

const datosEditados = { piso_dpto: "PB D", consorcio_id: 2 };
const primerIdNuevo = Math.max(...unidades.map((unidad) => unidad.id)) + 1;

function reemplazarUnidad(
  app: ReturnType<typeof crearApp>,
  id = unidades[0].id,
  datos: ReemplazarUnidadInput = datosEditados,
) {
  return request(app).put(`/unidades/${id}`).send(datos).expect(200);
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

describe("PUT /unidades/:id", () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(() => { app = crearApp(); });
  afterEach(() => vi.restoreAllMocks());

  it("reemplaza ambos campos y responde 200 conservando el ID y el formato unificado", async () => {
    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
      .send(datosEditados)
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: { id: unidades[0].id, ...datosEditados } });
  });

  it("refleja el reemplazo en el detalle y el listado filtrado sin modificar las otras unidades", async () => {
    const reemplazo = await reemplazarUnidad(app);

    const detalle = await request(app).get(`/unidades/${unidades[0].id}`).expect(200);
    const filtrado = await request(app)
      .get("/unidades")
      .query({ consorcio_id: 2, piso_dpto: " pb d ", sortBy: "id", order: "desc", page: 1, limit: 1 })
      .expect(200);
    const completo = await request(app).get("/unidades").expect(200);

    expect(detalle.body).toEqual(reemplazo.body);
    expect(filtrado.body).toEqual({
      success: true,
      data: {
        data: [reemplazo.body.data],
        meta: { page: 1, limit: 1, total: 1, totalPages: 1 },
      },
    });
    expect(completo.body.data.data).toEqual([reemplazo.body.data, ...unidades.slice(1)]);
    expect(completo.body.data.meta.total).toBe(unidades.length);
  });

  it("interpreta numéricamente un ID con ceros iniciales", async () => {
    const response = await request(app).put("/unidades/001").send(datosEditados).expect(200);

    expect(response.body).toEqual({ success: true, data: { id: 1, ...datosEditados } });
  });

  it("permite reemplazar una unidad recién creada sin agregar otro registro", async () => {
    const alta = await request(app)
      .post("/unidades")
      .send({ piso_dpto: "PB C", consorcio_id: 1 })
      .expect(201);

    const reemplazo = await reemplazarUnidad(app, alta.body.data.id);
    const detalle = await request(app).get(`/unidades/${alta.body.data.id}`).expect(200);
    const listado = await request(app).get("/unidades").expect(200);

    expect(reemplazo.body).toEqual({ success: true, data: { id: alta.body.data.id, ...datosEditados } });
    expect(detalle.body).toEqual(reemplazo.body);
    expect(listado.body.data.meta.total).toBe(unidades.length + 1);
  });

  it("mantiene el resultado al repetir el mismo PUT sin duplicar registros ni consumir IDs", async () => {
    const primero = await reemplazarUnidad(app);
    const segundo = await reemplazarUnidad(app);
    const listado = await request(app).get("/unidades").expect(200);

    expect(segundo.body).toEqual(primero.body);
    expect(listado.body.data.data).toEqual([primero.body.data, ...unidades.slice(1)]);
    expect(listado.body.data.meta.total).toBe(unidades.length);
    const alta = await request(app).post("/unidades").send(datosEditados).expect(201);
    expect(alta.body.data.id).toBe(primerIdNuevo);
  });

  it.each([
    { caso: "sin piso_dpto", body: { consorcio_id: 2 }, campos: [["piso_dpto"]] },
    { caso: "sin consorcio_id", body: { piso_dpto: "PB D" }, campos: [["consorcio_id"]] },
    { caso: "vacío", body: {}, campos: [["piso_dpto"], ["consorcio_id"]] },
    { caso: "con piso en blanco", body: { ...datosEditados, piso_dpto: "   " }, campos: [["piso_dpto"]] },
    { caso: "con piso de más de 20 caracteres", body: { ...datosEditados, piso_dpto: "A".repeat(21) }, campos: [["piso_dpto"]] },
    { caso: "con consorcio como texto", body: { ...datosEditados, consorcio_id: "2" }, campos: [["consorcio_id"]] },
    { caso: "con consorcio cero", body: { ...datosEditados, consorcio_id: 0 }, campos: [["consorcio_id"]] },
    { caso: "como array", body: [datosEditados], campos: [[]] },
    { caso: "con un ID en el body", body: { ...datosEditados, id: 100 }, campos: [[]] },
    { caso: "con un campo desconocido", body: { ...datosEditados, activo: true }, campos: [[]] },
  ])("rechaza el body $caso con 400 sin alterar registros ni consumir IDs", async ({ body, campos }) => {
    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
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
    const response = await request(app).put(`/unidades/${unidades[0].id}`).expect(400);

    expect(response.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    await comprobarRechazoSinCambios(app);
  });

  it.each(["0", "-1", "1.5", "1abc", "abc", "1e0", "9007199254740992"])(
    "rechaza el ID inválido '%s' con 400 sin cambiar el estado",
    async (id) => {
      const response = await request(app)
        .put(`/unidades/${encodeURIComponent(id)}`)
        .send(datosEditados)
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        error: {
          code: "INVALID_ID",
          message: expect.stringMatching(/entero.*seguro.*positivo/i),
        },
      });
      await comprobarRechazoSinCambios(app);
    },
  );

  it.each([primerIdNuevo, Number.MAX_SAFE_INTEGER])(
    "devuelve 404 para el ID válido inexistente %s sin crear la unidad",
    async (id) => {
      const response = await request(app).put(`/unidades/${id}`).send(datosEditados).expect(404);

      expect(response.body).toEqual({
        success: false,
        error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
      });
      await comprobarRechazoSinCambios(app);
    },
  );

  it("devuelve 404 si el consorcio no existe y conserva los datos anteriores", async () => {
    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
      .send({ ...datosEditados, consorcio_id: 999 })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 400 INVALID_JSON ante JSON malformado sin alterar el estado", async () => {
    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
      .set("Content-Type", "application/json")
      .send('{"piso_dpto":')
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INVALID_JSON", message: expect.stringMatching(/json.*válido|json.*malformado/i) },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("devuelve 404 si el repositorio informa que la unidad ya no existe al actualizar", async () => {
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "update").mockResolvedValue(null);

    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
      .send(datosEditados)
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 500 con un mensaje genérico si falla update y conserva los registros", async () => {
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "update")
      .mockRejectedValue(new Error("Fallo privado de actualización"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app)
      .put(`/unidades/${unidades[0].id}`)
      .send(datosEditados)
      .expect(500);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("mantiene los reemplazos aislados entre aplicaciones sin modificar los fixtures", async () => {
    const originales = structuredClone(unidades);

    await reemplazarUnidad(app);
    const otraApp = crearApp();

    await comprobarListadoInicial(otraApp);
    expect(unidades).toEqual(originales);
  });
});

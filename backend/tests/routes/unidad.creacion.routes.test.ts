import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../../src/app";
import unidades from "../../src/mocks/unidad-funcional.json";
import { MockUnidadFuncionalRepository } from "../../src/repositories/MockUnidadFuncionalRepository";

const datosValidos = { piso_dpto: "PB D", consorcio_id: 2 };
const primerId = Math.max(...unidades.map((unidad) => unidad.id)) + 1;

async function comprobarListadoInicial(app: ReturnType<typeof crearApp>) {
  const response = await request(app).get("/unidades").expect(200);

  expect(response.body).toEqual({
    success: true,
    data: {
      data: unidades,
      meta: { page: 1, limit: 10, total: unidades.length, totalPages: 1 },
    },
  });
}

async function comprobarRechazoSinCambios(app: ReturnType<typeof crearApp>) {
  await comprobarListadoInicial(app);

  const alta = await request(app).post("/unidades").send(datosValidos).expect(201);

  expect(alta.body).toEqual({ success: true, data: { id: primerId, ...datosValidos } });
}

describe("POST /unidades", () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(() => { app = crearApp(); });
  afterEach(() => vi.restoreAllMocks());

  it("crea una unidad con ID generado y responde 201 con el formato unificado", async () => {
    const response = await request(app)
      .post("/unidades")
      .send(datosValidos)
      .expect(201)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: { id: primerId, ...datosValidos } });
  });

  it("permite consultar por GET la unidad recién creada", async () => {
    const alta = await request(app).post("/unidades").send(datosValidos).expect(201);

    const detalle = await request(app).get(`/unidades/${alta.body.data.id}`).expect(200);

    expect(detalle.body).toEqual(alta.body);
  });

  it("incluye las altas en el listado filtrado, ordenado y paginado con los totales correctos", async () => {
    const primera = await request(app).post("/unidades").send(datosValidos).expect(201);
    await request(app).post("/unidades").send({ ...datosValidos, piso_dpto: "PB E" }).expect(201);

    const listado = await request(app)
      .get("/unidades")
      .query({ consorcio_id: 2, piso_dpto: " pb ", sortBy: "id", order: "desc", page: 2, limit: 1 })
      .expect(200);

    expect(listado.body).toEqual({
      success: true,
      data: {
        data: [primera.body.data],
        meta: { page: 2, limit: 1, total: 2, totalPages: 2 },
      },
    });
  });

  it("crea unidades con IDs distintos ante peticiones concurrentes", async () => {
    const altas = await Promise.all(["PB D", "PB E", "PB F"].map((piso_dpto) =>
      request(app).post("/unidades").send({ ...datosValidos, piso_dpto }).expect(201),
    ));

    expect(altas.map((alta) => alta.body.data.id).sort((a, b) => a - b))
      .toEqual([primerId, primerId + 1, primerId + 2]);
    const listado = await request(app).get("/unidades").expect(200);
    expect(listado.body.data.meta.total).toBe(unidades.length + altas.length);
  });

  it.each([
    { caso: "sin los campos obligatorios", body: {}, campos: [["piso_dpto"], ["consorcio_id"]] },
    { caso: "con piso en blanco", body: { ...datosValidos, piso_dpto: "   " }, campos: [["piso_dpto"]] },
    { caso: "con consorcio como texto", body: { ...datosValidos, consorcio_id: "2" }, campos: [["consorcio_id"]] },
    { caso: "con consorcio cero", body: { ...datosValidos, consorcio_id: 0 }, campos: [["consorcio_id"]] },
    { caso: "con un array como body", body: [datosValidos], campos: [[]] },
    { caso: "con un ID enviado por el cliente", body: { ...datosValidos, id: 100 }, campos: [[]] },
    { caso: "con un campo desconocido", body: { ...datosValidos, activo: true }, campos: [[]] },
  ])("rechaza el body $caso con 400 sin alterar registros ni consumir IDs", async ({ body, campos }) => {
    const response = await request(app)
      .post("/unidades")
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
    const response = await request(app).post("/unidades").expect(400);

    expect(response.body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 404 si el consorcio no existe sin guardar ni consumir un ID", async () => {
    const response = await request(app)
      .post("/unidades")
      .send({ ...datosValidos, consorcio_id: 999 })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 400 INVALID_JSON ante JSON malformado y conserva el estado inicial", async () => {
    const response = await request(app)
      .post("/unidades")
      .set("Content-Type", "application/json")
      .send('{"piso_dpto":')
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INVALID_JSON", message: expect.stringMatching(/json.*válido|json.*malformado/i) },
    });
    await comprobarRechazoSinCambios(app);
  });

  it("responde 500 con el formato unificado si falla el guardado y conserva los registros", async () => {
    vi.spyOn(MockUnidadFuncionalRepository.prototype, "save")
      .mockRejectedValue(new Error("Fallo privado de persistencia"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).post("/unidades").send(datosValidos).expect(500);

    expect(response.body).toEqual({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    });
    await comprobarListadoInicial(app);
  });

  it("aísla los registros y la secuencia entre aplicaciones sin modificar los fixtures", async () => {
    const originales = structuredClone(unidades);
    await request(app).post("/unidades").send(datosValidos).expect(201);
    const otraApp = crearApp();

    await comprobarListadoInicial(otraApp);
    const altaIndependiente = await request(otraApp).post("/unidades").send(datosValidos).expect(201);

    expect(altaIndependiente.body).toEqual({ success: true, data: { id: primerId, ...datosValidos } });
    expect(unidades).toEqual(originales);
  });

  it("admite un piso repetido con un ID nuevo y conserva la unidad existente", async () => {
    const existente = unidades[0];

    const alta = await request(app)
      .post("/unidades")
      .send({ piso_dpto: existente.piso_dpto, consorcio_id: existente.consorcio_id })
      .expect(201);

    expect(alta.body).toEqual({ success: true, data: { ...existente, id: primerId } });
    const detalleExistente = await request(app).get(`/unidades/${existente.id}`).expect(200);
    expect(detalleExistente.body).toEqual({ success: true, data: existente });
  });
});

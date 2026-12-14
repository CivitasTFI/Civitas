import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../../src/app";
import unidades from "../../../src/mocks/unidad-funcional.json";

describe("GET /api/unidades", () => {
  it.each([
    {
      caso: "usa los valores predeterminados sin parámetros",
      query: {},
      datos: unidades,
      meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
    },
    {
      caso: "pagina el listado con page y limit",
      query: { page: "2", limit: "2" },
      datos: [unidades[2]],
      meta: { page: 2, limit: 2, total: 3, totalPages: 2 },
    },
    {
      caso: "usa la página predeterminada cuando solo se indica limit",
      query: { limit: "1" },
      datos: [unidades[0]],
      meta: { page: 1, limit: 1, total: 3, totalPages: 3 },
    },
    {
      caso: "usa el límite predeterminado cuando solo se indica page",
      query: { page: "2" },
      datos: [],
      meta: { page: 2, limit: 10, total: 3, totalPages: 1 },
    },
    {
      caso: "ordena por consorcio descendente conservando los empates",
      query: { sortBy: "consorcio_id", order: "desc" },
      datos: [unidades[2], unidades[0], unidades[1]],
      meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
    },
    {
      caso: "combina consorcio con texto parcial sin distinguir mayúsculas ni espacios externos",
      query: { consorcio_id: "1", piso_dpto: " 5° b " },
      datos: [unidades[1]],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    },
    {
      caso: "filtra y ordena antes de paginar y devuelve el total filtrado",
      query: { consorcio_id: "1", sortBy: "id", order: "desc", page: "2", limit: "1" },
      datos: [unidades[0]],
      meta: { page: 2, limit: 1, total: 2, totalPages: 2 },
    },
    {
      caso: "devuelve una página vacía conservando el total filtrado",
      query: { consorcio_id: "1", page: "3", limit: "1" },
      datos: [],
      meta: { page: 3, limit: 1, total: 2, totalPages: 2 },
    },
    {
      caso: "exige que se cumplan ambos filtros",
      query: { consorcio_id: "2", piso_dpto: "a" },
      datos: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    },
    {
      caso: "responde 200 sin coincidencias para el consorcio",
      query: { consorcio_id: "999" },
      datos: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    },
    {
      caso: "ignora parámetros desconocidos y una búsqueda de solo espacios",
      query: { piso_dpto: " \t ", origen: "prueba" },
      datos: unidades,
      meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
    },
    {
      caso: "convierte parámetros numéricos con ceros iniciales",
      query: { page: "01", limit: "02", consorcio_id: "01" },
      datos: [unidades[0], unidades[1]],
      meta: { page: 1, limit: 2, total: 2, totalPages: 1 },
    },
  ])("$caso", async ({ query, datos, meta }) => {
    const response = await request(app)
      .get("/api/unidades")
      .query(query)
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: true,
      data: { data: datos, meta },
    });
  });

  async function comprobarConsultaInvalida(query: string | Record<string, string>) {
    const response = await request(app)
      .get("/api/unidades")
      .query(query)
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: "INVALID_QUERY",
        message: expect.stringMatching(/\S/),
      },
    });
    expect(response.body).not.toHaveProperty("data");
  }

  describe.each(["page", "limit", "consorcio_id"])("validación de %s", (parametro) => {
    it.each([
      "",
      "0",
      "-1",
      "1.5",
      "1abc",
      "1e0",
      "0x1",
      "+1",
      " 1 ",
      "9007199254740992",
    ])("rechaza el valor numérico inválido '%s'", async (valor) => {
      await comprobarConsultaInvalida({ [parametro]: valor });
    });
  });

  it.each([
    { parametro: "sortBy", valor: "piso_dpto" },
    { parametro: "sortBy", valor: "nombre" },
    { parametro: "sortBy", valor: "" },
    { parametro: "order", valor: "DESC" },
    { parametro: "order", valor: "invalido" },
    { parametro: "order", valor: "" },
  ])("rechaza $parametro='$valor'", async ({ parametro, valor }) => {
    await comprobarConsultaInvalida({ [parametro]: valor });
  });

  describe.each([
    { parametro: "page", valor: "1" },
    { parametro: "limit", valor: "10" },
    { parametro: "sortBy", valor: "id" },
    { parametro: "order", valor: "asc" },
    { parametro: "consorcio_id", valor: "1" },
    { parametro: "piso_dpto", valor: "A" },
  ])("estructura de $parametro", ({ parametro, valor }) => {
    it("rechaza el parámetro repetido aunque tenga el mismo valor", async () => {
      const query = new URLSearchParams([
        [parametro, valor],
        [parametro, valor],
      ]).toString();

      await comprobarConsultaInvalida(query);
    });

    it("rechaza la notación de array", async () => {
      await comprobarConsultaInvalida({ [`${parametro}[]`]: valor });
    });

    it("rechaza la notación de objeto", async () => {
      await comprobarConsultaInvalida({ [`${parametro}[valor]`]: valor });
    });
  });
});

describe("GET /api/unidades/:id", () => {
  it.each(unidades)(
    "devuelve la unidad $id con todos sus campos y el formato unificado",
    async (unidad) => {
      const response = await request(app)
        .get(`/api/unidades/${unidad.id}`)
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({ success: true, data: unidad });
    }
  );

  it("interpreta como número un ID con ceros iniciales", async () => {
    const response = await request(app)
      .get("/api/unidades/001")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: unidades[0] });
  });

  it.each([
    Math.max(...unidades.map((unidad) => unidad.id)) + 1,
    Number.MAX_SAFE_INTEGER,
  ])("devuelve el error de entidad inexistente para el ID válido %s", async (id) => {
    const response = await request(app)
      .get(`/api/unidades/${id}`)
      .expect(404)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Unidad funcional no encontrada",
      },
    });
  });

  it.each([
    "0",
    "-1",
    "1.5",
    "1abc",
    "abc",
    "NaN",
    "Infinity",
    "9007199254740992",
    "1e0",
    "0x1",
    "+1",
    " 1 ",
  ])("rechaza el ID inválido %s con un error 400 unificado", async (id) => {
    const response = await request(app)
      .get(`/api/unidades/${encodeURIComponent(id)}`)
      .expect(400)
      .expect("Content-Type", /json/);

    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: "INVALID_ID",
        message: expect.stringMatching(/\S/),
      },
    });
    expect(response.body).not.toHaveProperty("data");
  });
});

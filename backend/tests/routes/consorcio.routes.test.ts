import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app";
import consorcios from "../../src/mocks/consorcio.json";
import { consorcioRepository } from "../../src/routes/consorcio.routes";

describe("GET /api/consorcios", () => {
  beforeEach(() => consorcioRepository.reset());

  it("devuelve el listado paginado con formato unificado", async () => {
    const response = await request(app)
      .get("/api/consorcios")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: true,
      data: {
        data: consorcios,
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      },
    });
  });

  it("procesa filtros, ordenamiento y paginación", async () => {
    const response = await request(app)
      .get("/api/consorcios")
      .query({
        ciudad: "buenos",
        sortBy: "numero",
        order: "desc",
        page: 1,
        limit: 1,
      })
      .expect(200);

    expect(response.body.data).toEqual({
      data: [consorcios[0]],
      meta: { page: 1, limit: 1, total: 2, totalPages: 2 },
    });
  });

  it.each([
    ["page", { page: "0" }],
    ["sortBy", { sortBy: "ciudad" }],
    ["order", { order: "random" }],
    ["nombre repetido", { "nombre[]": ["torre"] }],
  ])("rechaza el parámetro %s inválido", async (_caso, query) => {
    const response = await request(app)
      .get("/api/consorcios")
      .query(query)
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_QUERY",
        message: expect.any(String),
      },
    });
  });
});

describe("GET /api/consorcios/:id", () => {
  beforeEach(() => consorcioRepository.reset());

  it("devuelve el consorcio solicitado", async () => {
    const response = await request(app).get("/api/consorcios/1").expect(200);

    expect(response.body).toEqual({ success: true, data: consorcios[0] });
  });

  it("devuelve 404 para un consorcio inexistente", async () => {
    const response = await request(app).get("/api/consorcios/999").expect(404);

    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Consorcio no encontrado" },
    });
  });

  it("devuelve 400 para un ID inválido", async () => {
    const response = await request(app).get("/api/consorcios/abc").expect(400);

    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INVALID_ID",
        message: "El ID debe ser un entero seguro positivo",
      },
    });
  });
});

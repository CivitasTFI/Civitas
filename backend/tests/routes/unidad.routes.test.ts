import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";
import unidades from "../../src/mocks/unidad-funcional.json";

describe("GET /unidades/:id", () => {
  it.each(unidades)(
    "devuelve la unidad $id con todos sus campos y el formato unificado",
    async (unidad) => {
      const response = await request(app)
        .get(`/unidades/${unidad.id}`)
        .expect(200)
        .expect("Content-Type", /json/);

      expect(response.body).toEqual({ success: true, data: unidad });
    }
  );

  it("interpreta como número un ID con ceros iniciales", async () => {
    const response = await request(app)
      .get("/unidades/001")
      .expect(200)
      .expect("Content-Type", /json/);

    expect(response.body).toEqual({ success: true, data: unidades[0] });
  });

  it.each([
    Math.max(...unidades.map((unidad) => unidad.id)) + 1,
    Number.MAX_SAFE_INTEGER,
  ])("devuelve el error de entidad inexistente para el ID válido %s", async (id) => {
    const response = await request(app)
      .get(`/unidades/${id}`)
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
      .get(`/unidades/${encodeURIComponent(id)}`)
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

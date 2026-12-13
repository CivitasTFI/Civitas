import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app";

describe("GET /", () => {
  it("identifica la API y enlaza a una ruta de salud disponible", async () => {
    const response = await request(app).get("/").expect(200).expect("Content-Type", /json/);

    expect(response.body).toEqual({
      success: true,
      data: {
        servicio: "Civitas API",
        mensaje: "El servidor está en ejecución",
        health: "/api/health",
      },
    });

    await request(app).get(response.body.data.health).expect(200);
  });
});

describe("prefijo público de la API", () => {
  it.each(["/health", "/unidades", "/profesionales", "/residentes", "/api/api/health"])(
    "rechaza la ruta %s fuera del contrato /api", async (ruta) => {
      const response = await request(app).get(ruta).expect(404).expect("Content-Type", /json/);
      expect(response.body).toEqual({
        success: false,
        error: { code: "NOT_FOUND", message: `Ruta no encontrada: GET ${ruta}` },
      });
    }
  );

  it("mantiene el error JSON para una ruta desconocida dentro de /api", async () => {
    const response = await request(app).get("/api/inexistente").expect(404).expect("Content-Type", /json/);
    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Ruta no encontrada: GET /api/inexistente" },
    });
  });
});

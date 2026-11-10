import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app";

describe("GET /api/profesionales", () => {
  it("responde 200 con data paginada y meta", async () => {
    const res = await request(app).get("/api/profesionales").query({
      page: 1,
      limit: 10,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("data");
    expect(res.body.data).toHaveProperty("meta");
    expect(Array.isArray(res.body.data.data)).toBe(true);
    expect(res.body.data.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: expect.any(Number),
      totalPages: expect.any(Number),
    });
  });

  it("devuelve al menos un profesional mock con campos esperados", async () => {
    const res = await request(app).get("/api/profesionales");

    expect(res.status).toBe(200);
    const rows = res.body.data.data as unknown[];
    expect(rows.length).toBeGreaterThan(0);
    const first = rows[0] as Record<string, unknown>;
    expect(first).toMatchObject({
      id: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      especialidad: expect.any(String),
    });
  });
});

describe("GET /api/profesionales/:id", () => {
  it("responde 200 con un profesional existente (mock persona_id 5)", async () => {
    const res = await request(app).get("/api/profesionales/5");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      id: 5,
      especialidad: "Plomería",
    });
  });

  it("responde 404 cuando no existe el id", async () => {
    const res = await request(app).get("/api/profesionales/99999");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatchObject({
      code: "NOT_FOUND",
      message: "Profesional no encontrado",
    });
  });
});

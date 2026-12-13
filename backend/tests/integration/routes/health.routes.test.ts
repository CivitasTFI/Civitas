import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../../src/app";

describe("GET /api/health", () => {
  it("responde 200 y body successResponse", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      data: { status: "Funcionando correctamente" },
    });
  });
});

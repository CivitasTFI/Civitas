import { describe, expect, it } from "vitest";
import { healthCheck } from "./HealthApi.service";

describe("healthCheck", () => {
  it("envía GET /api/health y devuelve el estado de la API", async () => {
    const resultado = await healthCheck();

    expect(resultado).toEqual({ success: true, data: { status: "ok" } });
  });
});
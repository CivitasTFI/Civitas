// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { apiService } from "../api.service";
import { requiereBackend } from "./integration";

describe("apiService — health", () => {
  beforeAll(requiereBackend);

  it("GET /api/health devuelve el estado de la API", async () => {
    const resultado = await apiService.healthCheck();

    expect(resultado).toEqual({ status: "Funcionando correctamente" });
  });
});

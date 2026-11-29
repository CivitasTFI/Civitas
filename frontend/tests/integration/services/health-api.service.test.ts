// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { obtenerEstadoApi } from "../../../src/services/health-api.service";
import { requiereBackend } from "./integration";

describe("API — health", () => {
  beforeAll(requiereBackend);

  it("GET /api/health devuelve el estado de la API", async () => {
    const resultado = await obtenerEstadoApi();

    expect(resultado).toEqual({ status: "Funcionando correctamente" });
  });
});

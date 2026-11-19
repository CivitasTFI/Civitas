// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { apiService } from "../api.service";
import { requiereBackend } from "./integration";

describe("apiService — profesionales", () => {
  beforeAll(requiereBackend);

  it("lista profesionales paginados", async () => {
    const resultado = await apiService.getProfesionales({ page: 1, limit: 10 });

    expect(resultado.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: expect.any(Number),
      totalPages: expect.any(Number),
    });
    expect(resultado.data.length).toBeGreaterThan(0);
    expect(resultado.data[0]).toMatchObject({
      id: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      matricula: expect.any(String),
      especialidad: expect.any(String),
    });
  });

  it("obtiene un profesional por id (fixture persona_id 5)", async () => {
    const profesional = await apiService.getProfesional(5);

    expect(profesional).toMatchObject({
      id: 5,
      nombre: "Ana",
      apellido: "López",
      email: "ana.lopez@profesional.com",
      matricula: "789012",
      especialidad: "Plomería",
    });
  });
});

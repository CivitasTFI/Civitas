// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { apiService } from "../ApiService";
import { requiereBackend } from "./integration";

describe("apiService — residentes", () => {
  beforeAll(requiereBackend);

  it("lista residentes con paginación", async () => {
    const resultado = await apiService.getResidentes();

    expect(resultado.data.length).toBeGreaterThanOrEqual(3);
    expect(resultado.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: expect.any(Number),
      totalPages: expect.any(Number),
    });
    expect(resultado.data[0]).toMatchObject({
      personaId: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      dni: expect.any(String),
      nombreCompleto: expect.any(String),
    });
  });

  it("filtra, ordena y pagina residentes", async () => {
    const resultado = await apiService.getResidentes({
      nombre: "María",
      page: 1,
      limit: 5,
      order: "desc",
    });

    expect(resultado.meta.page).toBe(1);
    expect(resultado.meta.limit).toBe(5);
    expect(resultado.data.length).toBeGreaterThanOrEqual(1);
    expect(resultado.data[0].nombre).toMatch(/maría/i);
  });

  it("obtiene un residente por personaId", async () => {
    const residente = await apiService.getResidente(1);

    expect(residente.personaId).toBe(1);
    expect(residente.nombre).toBe("María");
    expect(residente.apellido).toBe("González");
    expect(residente.nombreCompleto).toBe("María González");
  });

  it("crea, actualiza y elimina un residente", async () => {
    const suffix = String(Date.now()).slice(-8);
    const creado = await apiService.createResidente({
      nombre: "Test",
      apellido: "Integración",
      dni: `38${suffix}`,
      email: `test.${suffix}@example.com`,
      telefono: "2914000000",
    });

    expect(creado.personaId).toBeGreaterThan(5);
    expect(creado.nombreCompleto).toBe("Test Integración");

    const actualizado = await apiService.updateResidente(creado.personaId, {
      telefono: "",
    });
    expect(actualizado.telefono).toBe("");

    const baja = await apiService.deleteResidente(creado.personaId);
    expect(baja.message).toMatch(/eliminado/i);

    await expect(apiService.getResidente(creado.personaId)).rejects.toThrow();
  });
});
// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { apiService } from "../api.service";
import { requiereBackend } from "./integration";

describe("apiService — residentes", () => {
  beforeAll(requiereBackend);

  it("lista residentes", async () => {
    const lista = await apiService.getResidentes();

    expect(lista.length).toBeGreaterThanOrEqual(3);
    expect(lista[0]).toMatchObject({
      personaId: expect.any(Number),
      nombre: expect.any(String),
      apellido: expect.any(String),
      dni: expect.any(String),
      nombreCompleto: expect.any(String),
    });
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

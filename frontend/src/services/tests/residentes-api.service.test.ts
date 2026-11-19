// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { actualizarResidente, crearResidente, eliminarResidente, listarResidentes, obtenerResidente } from "../residentes-api.service";
import { requiereBackend } from "./integration";

describe("API — residentes", () => {
  beforeAll(requiereBackend);

  it("lista residentes", async () => {
    const lista = await listarResidentes();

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
    const residente = await obtenerResidente(1);

    expect(residente.personaId).toBe(1);
    expect(residente.nombre).toBe("María");
    expect(residente.apellido).toBe("González");
    expect(residente.nombreCompleto).toBe("María González");
  });

  it("crea, actualiza y elimina un residente", async () => {
    const suffix = String(Date.now()).slice(-8);
    const creado = await crearResidente({
      nombre: "Test",
      apellido: "Integración",
      dni: `38${suffix}`,
      email: `test.${suffix}@example.com`,
      telefono: "2914000000",
    });

    expect(creado.personaId).toBeGreaterThan(5);
    expect(creado.nombreCompleto).toBe("Test Integración");

    const actualizado = await actualizarResidente(creado.personaId, {
      telefono: "",
    });
    expect(actualizado.telefono).toBe("");

    const baja = await eliminarResidente(creado.personaId);
    expect(baja.message).toMatch(/eliminado/i);

    await expect(obtenerResidente(creado.personaId)).rejects.toThrow();
  });
});

// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { ApiError } from "../../../src/services/http-client.service";
import { actualizarResidente, crearResidente, eliminarResidente, listarResidentes, obtenerResidente } from "../../../src/services/residentes-api.service";
import { requiereBackend } from "./integration";

describe("API — residentes", () => {
  beforeAll(requiereBackend);

  it("lista residentes con paginación", async () => {
    const resultado = await listarResidentes();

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
    const resultado = await listarResidentes({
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

    const consulta = obtenerResidente(creado.personaId);
    await expect(consulta).rejects.toBeInstanceOf(ApiError);
    await expect(consulta).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });
});

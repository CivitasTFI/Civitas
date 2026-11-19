// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { actualizarUnidad, crearUnidad, eliminarUnidad, listarUnidades, obtenerUnidad } from "../unidades-api.service";
import { requiereBackend } from "./integration";

describe("API — unidades funcionales", () => {
  beforeAll(requiereBackend);

  it("lista unidades con paginación por defecto", async () => {
    const resultado = await listarUnidades();

    expect(resultado.meta).toMatchObject({ page: 1, limit: 10, total: 3, totalPages: 1 });
    expect(resultado.data).toHaveLength(3);
    expect(resultado.data[0]).toMatchObject({
      id: expect.any(Number),
      piso_dpto: expect.any(String),
      consorcio_id: expect.any(Number),
    });
  });

  it("obtiene una unidad existente por id", async () => {
    const unidad = await obtenerUnidad(1);

    expect(unidad).toEqual({ id: 1, piso_dpto: "3° A", consorcio_id: 1 });
  });

  it("crea, actualiza parcialmente y elimina una unidad sin vínculos", async () => {
    const datos = { piso_dpto: "TEST 9° Z", consorcio_id: 2 };
    const creada = await crearUnidad(datos);

    expect(creada).toMatchObject(datos);
    expect(creada.id).toBeGreaterThan(3);

    const actualizada = await actualizarUnidad(creada.id, { piso_dpto: "TEST 9° Z edit" });
    expect(actualizada.piso_dpto).toBe("TEST 9° Z edit");
    expect(actualizada.consorcio_id).toBe(2);

    const eliminada = await eliminarUnidad(creada.id);
    expect(eliminada.id).toBe(creada.id);

    await expect(obtenerUnidad(creada.id)).rejects.toThrow();
  });
});

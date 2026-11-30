// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import {
  actualizarConsorcio,
  crearConsorcio,
  eliminarConsorcio,
  listarConsorcios,
  obtenerConsorcio,
  reemplazarConsorcio,
} from "../../../src/services/consorcios-api.service";
import { ApiError } from "../../../src/services/http-client.service";
import { requiereBackend } from "./integration";

describe("API de consorcios", () => {
  beforeAll(requiereBackend);

  it("envía filtros, ordenamiento y paginación y devuelve data y meta", async () => {
    const resultado = await listarConsorcios({
      nombre: "  TORRE  ",
      page: 1,
      limit: 1,
      sortBy: "numero",
      order: "desc",
    });

    expect(resultado.meta).toEqual({ page: 1, limit: 1, total: 1, totalPages: 1 });
    expect(resultado.data).toEqual([
      { id: 2, nombre: "Torre Palermo", calle: "Av. Santa Fe", numero: 3200, ciudad: "Buenos Aires" },
    ]);
  });

  it("obtiene un consorcio por ID", async () => {
    const consorcio = await obtenerConsorcio(1);

    expect(consorcio).toMatchObject({ id: 1, nombre: "Edificio Rivadavia", numero: 4500 });
  });

  it("crea, reemplaza, actualiza parcialmente y elimina un consorcio", async () => {
    const datos = { nombre: "Consorcio de prueba", calle: "Mitre", numero: 500, ciudad: "Rosario" };
    const creado = await crearConsorcio(datos);
    expect(creado).toEqual({ id: expect.any(Number), ...datos });

    const reemplazado = await reemplazarConsorcio(creado.id, { ...datos, numero: 600 });
    expect(reemplazado).toEqual({ ...creado, numero: 600 });

    const actualizado = await actualizarConsorcio(creado.id, { nombre: "Consorcio actualizado" });
    expect(actualizado).toEqual({ ...reemplazado, nombre: "Consorcio actualizado" });
    await expect(obtenerConsorcio(creado.id)).resolves.toEqual(actualizado);
    const listadoActualizado = await listarConsorcios({ nombre: "Consorcio actualizado" });
    expect(listadoActualizado.data).toContainEqual(actualizado);
    await expect(eliminarConsorcio(creado.id)).resolves.toEqual({ mensaje: "Consorcio eliminado" });
    await expect(obtenerConsorcio(creado.id)).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });

  it("conserva el estado, código y detalles de los errores de validación", async () => {
    const resultado = actualizarConsorcio(1, {});

    await expect(resultado).rejects.toBeInstanceOf(ApiError);
    await expect(resultado).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
      details: expect.any(Array),
    });
  });
});

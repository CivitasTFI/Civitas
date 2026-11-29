// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { ApiError } from "../../../src/services/http-client.service";
import {
  actualizarUnidad,
  crearUnidad,
  eliminarUnidad,
  listarUnidades,
  obtenerUnidad,
  reemplazarUnidad,
} from "../../../src/services/unidades-api.service";
import { requiereBackend } from "./integration";

describe("API — unidades funcionales", () => {
  beforeAll(requiereBackend);

  it("lista unidades con paginación por defecto", async () => {
    const resultado = await listarUnidades();

    const { meta, data } = resultado;
    expect(meta).toMatchObject({ page: 1, limit: 10 });
    expect(meta.total).toBeGreaterThan(0);
    expect(meta.totalPages).toBe(Math.ceil(meta.total / meta.limit));
    expect(data).toHaveLength(Math.min(meta.total, meta.limit));
    expect(resultado.data[0]).toMatchObject({
      id: expect.any(Number),
      piso_dpto: expect.any(String),
      consorcio_id: expect.any(Number),
    });
  });

  it("obtiene por ID una unidad del listado", async () => {
    const { data } = await listarUnidades({ limit: 1 });
    expect(data).toHaveLength(1);
    const [unidad] = data;

    await expect(obtenerUnidad(unidad.id)).resolves.toEqual(unidad);
  });

  it("confirma alta, reemplazo, edición parcial y baja mediante consultas posteriores", async ({ onTestFinished }) => {
    const datos = { piso_dpto: "TEST 9° Z", consorcio_id: 1 };
    const creada = await crearUnidad(datos);
    let bajaConfirmada = false;
    onTestFinished(async () => {
      if (bajaConfirmada) return;
      try {
        await eliminarUnidad(creada.id);
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 404 && error.code === "NOT_FOUND")) {
          throw error;
        }
      }
    });

    const { id } = creada;
    expect(creada).toEqual({ id, ...datos });
    await expect(obtenerUnidad(id)).resolves.toEqual(creada);

    const reemplazo = { piso_dpto: "TEST PB D", consorcio_id: 2 };
    await expect(reemplazarUnidad(id, reemplazo)).resolves.toEqual({ id, ...reemplazo });
    await expect(obtenerUnidad(id)).resolves.toEqual({ id, ...reemplazo });

    const cambios = { piso_dpto: "TEST PB E" };
    const actualizada = { id, ...reemplazo, ...cambios };
    await expect(actualizarUnidad(id, cambios)).resolves.toEqual(actualizada);
    await expect(obtenerUnidad(id)).resolves.toEqual(actualizada);

    await expect(eliminarUnidad(id)).resolves.toEqual(actualizada);
    const consulta = obtenerUnidad(id);
    await expect(consulta).rejects.toBeInstanceOf(ApiError);
    await expect(consulta).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
      message: "Unidad funcional no encontrada",
    });
    bajaConfirmada = true;
  });
});

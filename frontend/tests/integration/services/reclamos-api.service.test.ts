// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { listarReclamos, obtenerReclamo } from "../../../src/services/reclamos-api.service";
import { requiereBackend } from "./integration";

describe("API de reclamos", () => {
  beforeAll(requiereBackend);

  it("envía los filtros de reclamos al backend y conserva la paginación", async () => {
    const resultado = await listarReclamos({
      estado: "Abierto",
      tipo_reclamo: "Mantenimiento",
      unidad_funcional_id: 2,
      fecha_desde: "2000-01-01",
      fecha_hasta: "2100-01-01",
      sortBy: "id",
      order: "desc",
      page: 1,
      limit: 1,
    });

    expect(resultado.meta).toEqual({ page: 1, limit: 1, total: 1, totalPages: 1 });
    expect(resultado.data).toEqual([
      expect.objectContaining({ id: 2, estado: "Abierto", unidad_funcional_id: 2 }),
    ]);
  });

  it("obtiene un reclamo con su fecha serializada como texto ISO", async () => {
    const reclamo = await obtenerReclamo(1);

    expect(reclamo).toMatchObject({ id: 1, titulo: "Filtración en baño", fecha_creacion: expect.any(String) });
    expect(Number.isNaN(Date.parse(reclamo.fecha_creacion))).toBe(false);
    await expect(obtenerReclamo(999)).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });
});

import { describe, expect, it } from "vitest";
import { MockUnidadFuncionalReferenciasRepository } from "../../src/repositories/mock-unidad-funcional-referencias.repository";

describe("MockUnidadFuncionalReferenciasRepository: vínculos para la baja", () => {
  it.each([
    { id: 1, vinculos: { residentes: true, reclamos: true } },
    { id: 2, vinculos: { residentes: true, reclamos: true } },
    { id: 3, vinculos: { residentes: true, reclamos: false } },
    { id: 4, vinculos: { residentes: false, reclamos: false } },
  ])("devuelve los indicadores de vínculos de la unidad $id según los fixtures", async ({ id, vinculos }) => {
    const repository = new MockUnidadFuncionalReferenciasRepository();

    await expect(repository.obtenerVinculos(id)).resolves.toEqual(vinculos);
  });
});

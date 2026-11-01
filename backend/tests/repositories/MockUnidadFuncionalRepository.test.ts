import { describe, expect, it } from "vitest";
import unidades from "../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../src/models/UnidadFuncional";
import { MockUnidadFuncionalRepository } from "../../src/repositories/MockUnidadFuncionalRepository";

describe("MockUnidadFuncionalRepository", () => {
  describe("findById", () => {
    it.each(unidades)(
      "devuelve la unidad $id del fixture como modelo con todos sus campos",
      async (datos) => {
        const repository = new MockUnidadFuncionalRepository();

        const unidad = await repository.findById(datos.id);

        expect(unidad).toBeInstanceOf(UnidadFuncional);
        expect(unidad).toMatchObject(datos);
      }
    );

    it("devuelve null cuando el ID no existe", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const idInexistente = Math.max(...unidades.map((unidad) => unidad.id)) + 1;

      const unidad = await repository.findById(idInexistente);

      expect(unidad).toBeNull();
    });
  });
});

import { describe, expect, it } from "vitest";
import consorcios from "../../src/mocks/consorcio.json";
import { MockUnidadFuncionalReferenciasRepository } from "../../src/repositories/mock-unidad-funcional-referencias.repository";

describe("MockUnidadFuncionalReferenciasRepository: existeConsorcio", () => {
  it.each(consorcios)("reconoce el consorcio $id presente en el fixture", async ({ id }) => {
    const repository = new MockUnidadFuncionalReferenciasRepository();

    await expect(repository.existeConsorcio(id)).resolves.toBe(true);
  });

  it("devuelve false si el consorcio no figura en el fixture", async () => {
    const repository = new MockUnidadFuncionalReferenciasRepository();
    const idInexistente = Math.max(...consorcios.map((consorcio) => consorcio.id)) + 1;

    await expect(repository.existeConsorcio(idInexistente)).resolves.toBe(false);
  });
});

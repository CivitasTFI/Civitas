import { describe, expect, it } from "vitest";
import consorcios from "../../src/mocks/consorcio.json";
import { MockConsorcioRepository } from "../../src/repositories/mock-consorcio.repository";

describe("MockConsorcioRepository", () => {
  it("devuelve el listado paginado con valores predeterminados", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.findAll()).resolves.toEqual({
      data: consorcios,
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
    });
  });

  it("filtra por texto, ordena y pagina antes de calcular los metadatos", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.findAll({
      nombre: "torre",
      sortBy: "numero",
      order: "desc",
      page: 1,
      limit: 1,
    })).resolves.toEqual({
      data: [consorcios[1]],
      meta: { page: 1, limit: 1, total: 1, totalPages: 1 },
    });
  });

  it("busca por ID y devuelve null cuando no existe", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.findById(1)).resolves.toEqual(consorcios[0]);
    await expect(repository.findById(999)).resolves.toBeNull();
  });
});

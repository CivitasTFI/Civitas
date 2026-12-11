import { describe, expect, it } from "vitest";
import consorcios from "../../../src/mocks/consorcio.json";
import { MockConsorcioRepository } from "../../../src/repositories/mock-consorcio.repository";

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

  it("persiste cambios parciales conservando el ID y los demás campos", async () => {
    const repository = new MockConsorcioRepository();
    const esperado = { ...consorcios[0], nombre: "Consorcio actualizado" };

    await expect(repository.update(1, { nombre: esperado.nombre })).resolves.toEqual(esperado);
    await expect(repository.findById(1)).resolves.toEqual(esperado);
    await expect(repository.findById(2)).resolves.toEqual(consorcios[1]);
    await expect(repository.findAll({ nombre: esperado.nombre })).resolves.toEqual({
      data: [esperado],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
  });

  it("devuelve null sin modificar datos al actualizar un ID inexistente", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.update(999, { nombre: "Inexistente" })).resolves.toBeNull();
    await expect(repository.findAll()).resolves.toMatchObject({ data: consorcios });
  });

  it("rechaza datos inválidos sin modificar el consorcio guardado", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.update(1, { nombre: "", numero: 500 })).rejects.toThrow();
    await expect(repository.findById(1)).resolves.toEqual(consorcios[0]);
  });

  it.each([0, -1, 1.5, 10000])(
    "rechaza el número de domicilio %s sin modificar los datos guardados",
    async (numero) => {
      const repository = new MockConsorcioRepository();

      await expect(repository.update(1, { numero })).rejects.toThrow();
      await expect(repository.findById(1)).resolves.toEqual(consorcios[0]);
    },
  );

  it("elimina el consorcio y actualiza las consultas y sus metadatos", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.delete(1)).resolves.toBe(true);
    await expect(repository.findById(1)).resolves.toBeNull();
    await expect(repository.findAll()).resolves.toEqual({
      data: [consorcios[1]],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    await expect(repository.delete(1)).resolves.toBe(false);
    await expect(repository.findById(2)).resolves.toEqual(consorcios[1]);
  });

  it("devuelve false sin eliminar registros cuando el ID no existe", async () => {
    const repository = new MockConsorcioRepository();

    await expect(repository.delete(999)).resolves.toBe(false);
    await expect(repository.findAll()).resolves.toMatchObject({ data: consorcios });
  });

  it("no reutiliza el último ID después de eliminarlo", async () => {
    const repository = new MockConsorcioRepository();
    const ultimoId = Math.max(...consorcios.map((consorcio) => consorcio.id));

    await repository.delete(ultimoId);
    const creado = await repository.save({
      nombre: "Nuevo consorcio",
      calle: "Mitre",
      numero: 500,
      ciudad: "Rosario",
    });

    expect(creado.id).toBe(ultimoId + 1);
    await expect(repository.findById(ultimoId)).resolves.toBeNull();
  });
});

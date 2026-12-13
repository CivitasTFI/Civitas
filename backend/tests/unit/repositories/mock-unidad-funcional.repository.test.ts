import { describe, expect, it } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";

describe("MockUnidadFuncionalRepository", () => {
  describe("findAll: paginación", () => {
    it.each([
      {
        caso: "sin parámetros",
        query: undefined,
        esperados: unidades,
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "con una consulta vacía",
        query: {},
        esperados: unidades,
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "con solo limit",
        query: { limit: 1 },
        esperados: [unidades[0]],
        meta: { page: 1, limit: 1, total: 3, totalPages: 3 },
      },
      {
        caso: "con solo page",
        query: { page: 2 },
        esperados: [],
        meta: { page: 2, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "en la primera página de dos registros",
        query: { page: 1, limit: 2 },
        esperados: [unidades[0], unidades[1]],
        meta: { page: 1, limit: 2, total: 3, totalPages: 2 },
      },
      {
        caso: "en la última página incompleta",
        query: { page: 2, limit: 2 },
        esperados: [unidades[2]],
        meta: { page: 2, limit: 2, total: 3, totalPages: 2 },
      },
      {
        caso: "en una página posterior a la última",
        query: { page: 3, limit: 2 },
        esperados: [],
        meta: { page: 3, limit: 2, total: 3, totalPages: 2 },
      },
    ])("devuelve datos y metadatos correctos $caso", async ({ query, esperados, meta }) => {
      const repository = new MockUnidadFuncionalRepository();

      const resultado = await repository.findAll(query);

      expect(resultado.meta).toEqual(meta);
      expect(JSON.parse(JSON.stringify(resultado.data))).toEqual(esperados);
      for (const unidad of resultado.data) {
        expect(unidad).toBeInstanceOf(UnidadFuncional);
      }
    });
  });

  describe("findAll: ordenamiento", () => {
    it.each([
      {
        caso: "por id ascendente",
        query: { sortBy: "id", order: "asc" },
        ids: [1, 2, 3],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "por id descendente",
        query: { sortBy: "id", order: "desc" },
        ids: [3, 2, 1],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "por consorcio ascendente, conservando el orden de los empates",
        query: { sortBy: "consorcio_id", order: "asc" },
        ids: [1, 2, 3],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "por consorcio descendente, conservando el orden de los empates",
        query: { sortBy: "consorcio_id", order: "desc" },
        ids: [3, 1, 2],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "por id cuando solo se indica order",
        query: { order: "desc" },
        ids: [3, 2, 1],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "ascendente cuando solo se indica sortBy",
        query: { sortBy: "consorcio_id" },
        ids: [1, 2, 3],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "antes de paginar por consorcio descendente",
        query: { sortBy: "consorcio_id", order: "desc", page: 2, limit: 1 },
        ids: [1],
        meta: { page: 2, limit: 1, total: 3, totalPages: 3 },
      },
    ] as const)("ordena $caso", async ({ query, ids, meta }) => {
      const repository = new MockUnidadFuncionalRepository();

      const resultado = await repository.findAll(query);

      expect(resultado.data.map((unidad) => unidad.id)).toEqual(ids);
      expect(resultado.meta).toEqual(meta);
    });

    it("no altera el orden de origen para otras consultas ni modifica los fixtures", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const originales = structuredClone(unidades);

      const descendente = await repository.findAll({ sortBy: "id", order: "desc" });
      const porConsorcio = await repository.findAll({ sortBy: "consorcio_id" });

      expect(descendente.data.map((unidad) => unidad.id)).toEqual([3, 2, 1]);
      expect(porConsorcio.data.map((unidad) => unidad.id)).toEqual([1, 2, 3]);
      expect(unidades).toEqual(originales);
    });
  });

  describe("findAll: filtros", () => {
    it.each([
      {
        caso: "filtra las unidades del consorcio 1",
        query: { consorcio_id: 1 },
        ids: [1, 2],
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      },
      {
        caso: "filtra las unidades del consorcio 2",
        query: { consorcio_id: 2 },
        ids: [3],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      {
        caso: "devuelve un listado vacío si el consorcio no tiene unidades",
        query: { consorcio_id: 999 },
        ids: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
      {
        caso: "busca una coincidencia parcial en piso_dpto",
        query: { piso_dpto: "° A" },
        ids: [1],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      {
        caso: "ignora mayúsculas y espacios en los extremos de la búsqueda",
        query: { piso_dpto: " 5° b " },
        ids: [2],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      {
        caso: "devuelve un listado vacío si el texto no coincide",
        query: { piso_dpto: "PB" },
        ids: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
      {
        caso: "devuelve las unidades que cumplen ambos filtros",
        query: { consorcio_id: 1, piso_dpto: "a" },
        ids: [1],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      {
        caso: "excluye las unidades que cumplen solo uno de los filtros",
        query: { consorcio_id: 2, piso_dpto: "a" },
        ids: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
      {
        caso: "no filtra por texto cuando la búsqueda está vacía",
        query: { piso_dpto: "" },
        ids: [1, 2, 3],
        meta: { page: 1, limit: 10, total: 3, totalPages: 1 },
      },
      {
        caso: "conserva el filtro de consorcio si el texto contiene solo espacios",
        query: { consorcio_id: 1, piso_dpto: " \t " },
        ids: [1, 2],
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      },
      {
        caso: "filtra antes de ordenar y paginar y cuenta el total filtrado",
        query: { consorcio_id: 1, sortBy: "id", order: "desc", page: 2, limit: 1 },
        ids: [1],
        meta: { page: 2, limit: 1, total: 2, totalPages: 2 },
      },
      {
        caso: "conserva el total filtrado en una página posterior a la última",
        query: { consorcio_id: 1, page: 3, limit: 1 },
        ids: [],
        meta: { page: 3, limit: 1, total: 2, totalPages: 2 },
      },
      {
        caso: "busca por texto en todos los registros antes de paginar",
        query: { piso_dpto: "c", page: 1, limit: 1 },
        ids: [3],
        meta: { page: 1, limit: 1, total: 1, totalPages: 1 },
      },
    ] as const)("$caso", async ({ query, ids, meta }) => {
      const repository = new MockUnidadFuncionalRepository();

      const resultado = await repository.findAll(query);

      expect(resultado.data.map((unidad) => unidad.id)).toEqual(ids);
      expect(resultado.meta).toEqual(meta);
      for (const unidad of resultado.data) {
        expect(unidad).toBeInstanceOf(UnidadFuncional);
      }
    });

    it("no elimina unidades de otras consultas ni modifica los fixtures al filtrar", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const originales = structuredClone(unidades);

      const filtrado = await repository.findAll({ consorcio_id: 1, piso_dpto: "a" });
      const completo = await repository.findAll();
      const unidadExcluida = await repository.findById(3);

      expect(filtrado.data.map((unidad) => unidad.id)).toEqual([1]);
      expect(completo.data.map((unidad) => unidad.id)).toEqual([1, 2, 3]);
      expect(completo.meta.total).toBe(3);
      expect(unidadExcluida).toMatchObject(unidades[2]);
      expect(unidades).toEqual(originales);
    });
  });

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

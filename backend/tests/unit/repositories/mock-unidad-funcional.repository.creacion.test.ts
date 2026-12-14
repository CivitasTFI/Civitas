import { describe, expect, it } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";

const ultimoId = Math.max(...unidades.map((unidad) => unidad.id));
const datosNuevos = { piso_dpto: "PB D", consorcio_id: 2 };

describe("MockUnidadFuncionalRepository: creación en memoria", () => {
  describe("save", () => {
    it("asigna un entero seguro positivo posterior al mayor ID del fixture al guardar", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const guardada = await repository.save(datosNuevos);

      expect(guardada.id).toBe(ultimoId + 1);
      expect(Number.isSafeInteger(guardada.id)).toBe(true);
      expect(guardada.id).toBeGreaterThan(0);
      expect(guardada).toBeInstanceOf(UnidadFuncional);
      expect(guardada.piso_dpto).toBe(datosNuevos.piso_dpto);
      expect(guardada.consorcio_id).toBe(datosNuevos.consorcio_id);
    });

    it("asigna IDs consecutivos sin repetirlos ante llamadas sucesivas a save", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const primero = await repository.save(datosNuevos);
      const segundo = await repository.save({ ...datosNuevos, piso_dpto: "PB E" });
      const listado = await repository.findAll();

      expect([primero.id, segundo.id]).toEqual([ultimoId + 1, ultimoId + 2]);
      expect(listado.meta.total).toBe(unidades.length + 2);
      await expect(repository.findById(primero.id)).resolves.toEqual(primero);
      await expect(repository.findById(segundo.id)).resolves.toEqual(segundo);
    });

    it("asigna IDs distintos ante solicitudes concurrentes en la misma instancia", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const creadas = await Promise.all([
        repository.save({ ...datosNuevos, piso_dpto: "1 A" }),
        repository.save({ ...datosNuevos, piso_dpto: "1 B" }),
        repository.save({ ...datosNuevos, piso_dpto: "1 C" }),
      ]);

      expect(creadas.map((u) => u.id).sort((a, b) => a - b)).toEqual([
        ultimoId + 1,
        ultimoId + 2,
        ultimoId + 3,
      ]);
    });

    it("guarda los datos de creación y permite recuperarlos por su ID", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const guardada = await repository.save(datosNuevos);
      const encontrada = await repository.findById(guardada.id);

      expect(guardada).toBeInstanceOf(UnidadFuncional);
      expect(encontrada).toBeInstanceOf(UnidadFuncional);
      expect(encontrada).toEqual(guardada);
    });

    it("incluye la nueva unidad en el listado ordenado y actualiza la paginación", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const unidad = await repository.save(datosNuevos);

      const descendente = await repository.findAll({ sortBy: "id", order: "desc", limit: 1 });
      const ultimaPagina = await repository.findAll({ page: 2, limit: unidades.length });

      expect(descendente.data).toEqual([unidad]);
      expect(descendente.meta).toEqual({
        page: 1, limit: 1, total: unidades.length + 1, totalPages: unidades.length + 1,
      });
      expect(ultimaPagina.data).toEqual([unidad]);
      expect(ultimaPagina.meta).toEqual({
        page: 2, limit: unidades.length, total: unidades.length + 1, totalPages: 2,
      });
    });

    it("aplica los filtros de piso y consorcio a las unidades recién guardadas", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const unidad = await repository.save(datosNuevos);

      const coincidencia = await repository.findAll({ piso_dpto: " pb d ", consorcio_id: 2 });
      const otroConsorcio = await repository.findAll({ piso_dpto: "pb d", consorcio_id: 1 });

      expect(coincidencia.data).toEqual([unidad]);
      expect(coincidencia.meta.total).toBe(1);
      expect(otroConsorcio.data).toEqual([]);
      expect(otroConsorcio.meta.total).toBe(0);
    });

    it("falla si no hay IDs seguros disponibles para nuevas unidades funcionales", async () => {
      const repository = new MockUnidadFuncionalRepository();
      (repository as unknown as { ultimoId: number }).ultimoId = Number.MAX_SAFE_INTEGER;

      await expect(repository.save(datosNuevos)).rejects.toThrow(
        "No hay IDs seguros disponibles para nuevas unidades funcionales"
      );
    });

    it("mantiene las altas y la secuencia aisladas sin modificar los fixtures compartidos", async () => {
      const originales = structuredClone(unidades);
      const repository = new MockUnidadFuncionalRepository();
      const unidad = await repository.save(datosNuevos);
      const otraInstancia = new MockUnidadFuncionalRepository();

      expect(unidades).toEqual(originales);
      await expect(repository.findById(unidad.id)).resolves.toEqual(unidad);
      await expect(otraInstancia.findById(unidad.id)).resolves.toBeNull();
      await expect(otraInstancia.findAll()).resolves.toMatchObject({
        data: originales, meta: { total: originales.length },
      });
      const siguiente = await otraInstancia.save(datosNuevos);
      expect(siguiente.id).toBe(ultimoId + 1);
    });
  });
});

import { describe, expect, it } from "vitest";
import unidades from "../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../src/models/UnidadFuncional";
import { MockUnidadFuncionalRepository } from "../../src/repositories/MockUnidadFuncionalRepository";

const ultimoId = Math.max(...unidades.map((unidad) => unidad.id));
const datosNuevos = { piso_dpto: "PB D", consorcio_id: 2 };

describe("MockUnidadFuncionalRepository: creación en memoria", () => {
  describe("nextId", () => {
    it("reserva un entero seguro positivo posterior al mayor ID del fixture", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const id = await repository.nextId();

      expect(id).toBe(ultimoId + 1);
      expect(Number.isSafeInteger(id)).toBe(true);
      expect(id).toBeGreaterThan(0);
    });

    it("reserva IDs consecutivos sin repetirlos ni crear registros antes del guardado", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const primero = await repository.nextId();
      const segundo = await repository.nextId();
      const listado = await repository.findAll();

      expect([primero, segundo]).toEqual([ultimoId + 1, ultimoId + 2]);
      expect(listado.data).toEqual(unidades);
      expect(listado.meta.total).toBe(unidades.length);
      await expect(repository.findById(primero)).resolves.toBeNull();
      await expect(repository.findById(segundo)).resolves.toBeNull();
    });

    it("reserva IDs distintos ante solicitudes concurrentes en la misma instancia", async () => {
      const repository = new MockUnidadFuncionalRepository();

      const ids = await Promise.all([
        repository.nextId(),
        repository.nextId(),
        repository.nextId(),
      ]);

      expect([...ids].sort((a, b) => a - b)).toEqual([
        ultimoId + 1,
        ultimoId + 2,
        ultimoId + 3,
      ]);
    });
  });

  describe("save", () => {
    it("guarda un modelo completo y permite recuperarlo por su ID", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const unidad = new UnidadFuncional({ id: await repository.nextId(), ...datosNuevos });

      const guardada = await repository.save(unidad);
      const encontrada = await repository.findById(unidad.id);

      expect(guardada).toBeInstanceOf(UnidadFuncional);
      expect(guardada).toEqual(unidad);
      expect(encontrada).toBeInstanceOf(UnidadFuncional);
      expect(encontrada).toEqual(unidad);
    });

    it("incluye la nueva unidad en el listado ordenado y actualiza la paginación", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const unidad = new UnidadFuncional({ id: await repository.nextId(), ...datosNuevos });
      await repository.save(unidad);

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
      const unidad = new UnidadFuncional({ id: await repository.nextId(), ...datosNuevos });
      await repository.save(unidad);

      const coincidencia = await repository.findAll({ piso_dpto: " pb d ", consorcio_id: 2 });
      const otroConsorcio = await repository.findAll({ piso_dpto: "pb d", consorcio_id: 1 });

      expect(coincidencia.data).toEqual([unidad]);
      expect(coincidencia.meta.total).toBe(1);
      expect(otroConsorcio.data).toEqual([]);
      expect(otroConsorcio.meta.total).toBe(0);
    });

    it.each([
      { caso: "del fixture", existente: unidades[0] },
      { caso: "de una unidad creada", existente: { id: ultimoId + 1, ...datosNuevos } },
    ])("rechaza un ID duplicado $caso sin sobrescribir ni agregar registros", async ({ existente }) => {
      const repository = new MockUnidadFuncionalRepository();
      if (existente.id > ultimoId) {
        await repository.save(new UnidadFuncional(existente));
      }
      const antes = await repository.findAll();
      const duplicada = new UnidadFuncional({ id: existente.id, piso_dpto: "PB X", consorcio_id: 1 });

      await expect(repository.save(duplicada)).rejects.toThrow(/id.*(existe|duplicad)/i);

      await expect(repository.findById(existente.id)).resolves.toEqual(existente);
      await expect(repository.findAll()).resolves.toEqual(antes);
    });

    it("conserva el ID recibido y reserva el siguiente por encima de los IDs guardados", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const unidad = new UnidadFuncional({ id: ultimoId + 10, ...datosNuevos });

      const guardada = await repository.save(unidad);

      expect(guardada.id).toBe(unidad.id);
      await expect(repository.findById(unidad.id)).resolves.toEqual(unidad);
      await expect(repository.nextId()).resolves.toBe(unidad.id + 1);
    });

    it("no retrocede la secuencia al guardar IDs reservados en orden inverso", async () => {
      const repository = new MockUnidadFuncionalRepository();
      const primero = await repository.nextId();
      const segundo = await repository.nextId();
      const primeraUnidad = new UnidadFuncional({ id: primero, ...datosNuevos });
      const segundaUnidad = new UnidadFuncional({ id: segundo, piso_dpto: "PB E", consorcio_id: 1 });

      await repository.save(segundaUnidad);
      await repository.save(primeraUnidad);

      await expect(repository.findById(primero)).resolves.toEqual(primeraUnidad);
      await expect(repository.findById(segundo)).resolves.toEqual(segundaUnidad);
      await expect(repository.nextId()).resolves.toBe(segundo + 1);
    });

    it("mantiene las altas y la secuencia aisladas sin modificar los fixtures compartidos", async () => {
      const originales = structuredClone(unidades);
      const repository = new MockUnidadFuncionalRepository();
      const unidad = new UnidadFuncional({ id: await repository.nextId(), ...datosNuevos });
      await repository.save(unidad);
      const otraInstancia = new MockUnidadFuncionalRepository();

      expect(unidades).toEqual(originales);
      await expect(repository.findById(unidad.id)).resolves.toEqual(unidad);
      await expect(otraInstancia.findById(unidad.id)).resolves.toBeNull();
      await expect(otraInstancia.findAll()).resolves.toMatchObject({
        data: originales, meta: { total: originales.length },
      });
      await expect(otraInstancia.nextId()).resolves.toBe(ultimoId + 1);
    });
  });
});

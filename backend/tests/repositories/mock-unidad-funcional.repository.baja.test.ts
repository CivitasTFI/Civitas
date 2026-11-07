import { describe, expect, it } from "vitest";
import unidades from "../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../src/models/unidad-funcional.model";
import { MockUnidadFuncionalRepository } from "../../src/repositories/mock-unidad-funcional.repository";

const ultimoId = Math.max(...unidades.map((unidad) => unidad.id));

describe("MockUnidadFuncionalRepository: delete en memoria", () => {
  it.each(unidades)("elimina solo la unidad $id y devuelve su modelo completo", async (datos) => {
    const repository = new MockUnidadFuncionalRepository();

    const eliminada = await repository.delete(datos.id);

    expect(eliminada).toBeInstanceOf(UnidadFuncional);
    expect(eliminada).toEqual(datos);
    await expect(repository.findById(datos.id)).resolves.toBeNull();
    const listado = await repository.findAll();
    expect(listado.data).toEqual(unidades.filter((unidad) => unidad.id !== datos.id));
    expect(listado.meta.total).toBe(unidades.length - 1);
  });

  it("devuelve null para un ID inexistente sin borrar registros ni alterar la secuencia", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const antes = structuredClone(await repository.findAll());

    await expect(repository.delete(ultimoId + 100)).resolves.toBeNull();

    await expect(repository.findAll()).resolves.toEqual(antes);
    await expect(repository.nextId()).resolves.toBe(ultimoId + 1);
  });

  it("actualiza los totales y las páginas conservando el orden de los registros restantes", async () => {
    const repository = new MockUnidadFuncionalRepository();
    await repository.delete(unidades[0].id);

    const primera = await repository.findAll({ sortBy: "id", order: "desc", page: 1, limit: 1 });
    const segunda = await repository.findAll({ sortBy: "id", order: "desc", page: 2, limit: 1 });
    const fueraDeRango = await repository.findAll({ page: 3, limit: 1 });

    expect(primera.data).toEqual([unidades[2]]);
    expect(primera.meta).toEqual({ page: 1, limit: 1, total: 2, totalPages: 2 });
    expect(segunda.data).toEqual([unidades[1]]);
    expect(segunda.meta).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
    expect(fueraDeRango.data).toEqual([]);
    expect(fueraDeRango.meta).toEqual({ page: 3, limit: 1, total: 2, totalPages: 2 });
  });

  it("excluye la unidad eliminada de los filtros y conserva los datos de otros consorcios", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const eliminada = unidades[0];
    await repository.delete(eliminada.id);

    const coincidenciaAnterior = await repository.findAll({
      piso_dpto: eliminada.piso_dpto, consorcio_id: eliminada.consorcio_id,
    });
    const mismoConsorcio = await repository.findAll({ consorcio_id: 1 });
    const otroConsorcio = await repository.findAll({ consorcio_id: 2 });

    expect(coincidenciaAnterior.data).toEqual([]);
    expect(coincidenciaAnterior.meta.total).toBe(0);
    expect(mismoConsorcio.data).toEqual([unidades[1]]);
    expect(mismoConsorcio.meta.total).toBe(1);
    expect(otroConsorcio.data).toEqual([unidades[2]]);
    expect(otroConsorcio.meta.total).toBe(1);
  });

  it("elimina una unidad recién creada sin reutilizar su ID en el alta siguiente", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const id = await repository.nextId();
    const creada = new UnidadFuncional({ id, piso_dpto: "PB D", consorcio_id: 2 });
    await repository.save(creada);

    await expect(repository.delete(id)).resolves.toEqual(creada);

    await expect(repository.findById(id)).resolves.toBeNull();
    const listado = await repository.findAll();
    expect(listado.data).toEqual(unidades);
    expect(listado.meta.total).toBe(unidades.length);
    const siguienteId = await repository.nextId();
    expect(siguienteId).toBe(id + 1);
    const siguiente = new UnidadFuncional({ id: siguienteId, piso_dpto: "PB E", consorcio_id: 1 });
    await repository.save(siguiente);
    await expect(repository.findById(siguienteId)).resolves.toEqual(siguiente);
    await expect(repository.findById(id)).resolves.toBeNull();
  });

  it("devuelve la versión actualizada de la unidad al eliminarla", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const editada = new UnidadFuncional({ id: unidades[0].id, piso_dpto: "PB D", consorcio_id: 2 });
    await repository.update(editada);

    const eliminada = await repository.delete(editada.id);

    expect(eliminada).toBeInstanceOf(UnidadFuncional);
    expect(eliminada).toEqual(editada);
    await expect(repository.findById(editada.id)).resolves.toBeNull();
  });

  it("devuelve null al repetir una baja sin eliminar una segunda unidad", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const id = unidades[1].id;
    await repository.delete(id);
    const despuesDeLaPrimeraBaja = structuredClone(await repository.findAll());

    await expect(repository.delete(id)).resolves.toBeNull();

    await expect(repository.findAll()).resolves.toEqual(despuesDeLaPrimeraBaja);
    await expect(repository.findById(id)).resolves.toBeNull();
  });

  it("conserva las reservas previas de IDs al eliminar la unidad con el mayor ID existente", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const reservado = await repository.nextId();

    await repository.delete(ultimoId);

    await expect(repository.nextId()).resolves.toBe(reservado + 1);
    await expect(repository.findById(reservado)).resolves.toBeNull();
    await expect(repository.findById(ultimoId)).resolves.toBeNull();
  });

  it("aísla las bajas entre instancias y conserva los fixtures y el modelo consultado antes", async () => {
    const originales = structuredClone(unidades);
    const repository = new MockUnidadFuncionalRepository();
    const otraInstancia = new MockUnidadFuncionalRepository();
    const datos = unidades[0];
    const consultada = await repository.findById(datos.id);

    await repository.delete(datos.id);

    await expect(repository.findById(datos.id)).resolves.toBeNull();
    await expect(otraInstancia.findById(datos.id)).resolves.toEqual(datos);
    const otroListado = await otraInstancia.findAll();
    expect(otroListado.data).toEqual(originales);
    expect(consultada).toBeInstanceOf(UnidadFuncional);
    expect(consultada).toEqual(datos);
    expect(unidades).toEqual(originales);
  });

  it("permite vaciar el repositorio y devuelve metadatos vacíos sin reiniciar la secuencia", async () => {
    const repository = new MockUnidadFuncionalRepository();

    for (const unidad of unidades) {
      await expect(repository.delete(unidad.id)).resolves.toEqual(unidad);
    }

    await expect(repository.findAll()).resolves.toEqual({
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    await expect(repository.nextId()).resolves.toBe(ultimoId + 1);
  });
});

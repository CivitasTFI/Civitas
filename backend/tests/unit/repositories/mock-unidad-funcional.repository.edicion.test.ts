import { describe, expect, it } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";

const ultimoId = Math.max(...unidades.map((unidad) => unidad.id));
const datosNuevos = { piso_dpto: "PB D", consorcio_id: 2 };
const datosEditados = { piso_dpto: "PB D", consorcio_id: 2 };

function crearUnidadEditada(id = unidades[0].id): UnidadFuncional {
  return new UnidadFuncional({ id, ...datosEditados });
}

describe("MockUnidadFuncionalRepository: update en memoria", () => {
  it("reemplaza los campos de una unidad existente y conserva su ID sin modificar los datos recibidos", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const cambios = Object.freeze({ ...datosEditados });

    const actualizada = await repository.update(unidades[0].id, cambios);
    const encontrada = await repository.findById(unidades[0].id);

    expect(actualizada).toBeInstanceOf(UnidadFuncional);
    expect(actualizada).toEqual({ id: unidades[0].id, ...datosEditados });
    expect(encontrada).toBeInstanceOf(UnidadFuncional);
    expect(encontrada).toEqual(actualizada);
    expect(cambios).toEqual(datosEditados);
    expect(cambios).not.toHaveProperty("id");
  });

  it.each([
    { campo: "piso_dpto", cambios: { piso_dpto: "PB D" } },
    { campo: "consorcio_id", cambios: { consorcio_id: 2 } },
  ])("actualiza solo $campo conservando los campos omitidos", async ({ cambios }) => {
    const repository = new MockUnidadFuncionalRepository();
    const original = unidades[0];

    const actualizada = await repository.update(original.id, cambios);

    expect(actualizada).toBeInstanceOf(UnidadFuncional);
    expect(actualizada).toEqual({ ...original, ...cambios });
    await expect(repository.findById(original.id)).resolves.toEqual(actualizada);
  });

  it.each([
    { campo: "piso_dpto", cambios: { piso_dpto: "X".repeat(21) } },
    { campo: "consorcio_id", cambios: { consorcio_id: 0 } },
  ])("rechaza un $campo inválido sin modificar el estado ni avanzar los IDs", async ({ cambios }) => {
    const repository = new MockUnidadFuncionalRepository();
    const antes = structuredClone(await repository.findAll());

    await expect(repository.update(unidades[0].id, cambios)).rejects.toThrow();

    await expect(repository.findAll()).resolves.toEqual(antes);
    const siguiente = await repository.save(datosNuevos);
    expect(siguiente.id).toBe(ultimoId + 1);
  });

  it("conserva el total y el orden de los empates al listar y paginar después de editar", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const unidad = crearUnidadEditada(unidades[1].id);
    await repository.update(unidad.id, datosEditados);

    const listado = await repository.findAll({ sortBy: "consorcio_id" });
    const segundaPagina = await repository.findAll({ sortBy: "consorcio_id", page: 2, limit: 1 });

    expect(listado.data).toEqual([unidades[0], unidad, unidades[2]]);
    expect(listado.meta).toEqual({ page: 1, limit: 10, total: unidades.length, totalPages: 1 });
    expect(segundaPagina.data).toEqual([unidad]);
    expect(segundaPagina.meta).toEqual({ page: 2, limit: 1, total: unidades.length, totalPages: unidades.length });
  });

  it("refleja el piso y el consorcio nuevos en los filtros y deja de coincidir con los anteriores", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const original = unidades[0];
    const unidad = crearUnidadEditada(original.id);
    await repository.update(unidad.id, datosEditados);

    const filtroAnterior = await repository.findAll({
      piso_dpto: original.piso_dpto, consorcio_id: original.consorcio_id,
    });
    const filtroNuevo = await repository.findAll({ piso_dpto: " pb d ", consorcio_id: 2 });
    const consorcioAnterior = await repository.findAll({ consorcio_id: 1 });
    const consorcioNuevo = await repository.findAll({ consorcio_id: 2 });

    expect(filtroAnterior.data).toEqual([]);
    expect(filtroAnterior.meta.total).toBe(0);
    expect(filtroNuevo.data).toEqual([unidad]);
    expect(filtroNuevo.meta.total).toBe(1);
    expect(consorcioAnterior.data).toEqual([unidades[1]]);
    expect(consorcioNuevo.data).toEqual([unidad, unidades[2]]);
  });

  it("también actualiza una unidad creada mediante save sin agregar otro registro", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const creada = await repository.save({ piso_dpto: "PB C", consorcio_id: 1 });
    const unidad = crearUnidadEditada(creada.id);

    const actualizada = await repository.update(unidad.id, datosEditados);

    expect(actualizada).toBeInstanceOf(UnidadFuncional);
    expect(actualizada).toEqual(unidad);
    await expect(repository.findById(creada.id)).resolves.toEqual(unidad);
    const listado = await repository.findAll();
    expect(listado.data.filter((item) => item.id === creada.id)).toEqual([unidad]);
    expect(listado.meta.total).toBe(unidades.length + 1);
    const siguiente = await repository.save(datosNuevos);
    expect(siguiente.id).toBe(creada.id + 1);
  });

  it("devuelve null para un ID inexistente sin insertar, cambiar registros ni avanzar la secuencia", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const antes = structuredClone(await repository.findAll());
    const unidad = crearUnidadEditada(ultimoId + 100);

    await expect(repository.update(unidad.id, datosEditados)).resolves.toBeNull();

    await expect(repository.findById(unidad.id)).resolves.toBeNull();
    await expect(repository.findAll()).resolves.toEqual(antes);
    const siguiente = await repository.save(datosNuevos);
    expect(siguiente.id).toBe(ultimoId + 1);
  });

  it("conserva la secuencia de IDs cuando actualiza una unidad existente", async () => {
    const repository = new MockUnidadFuncionalRepository();

    await repository.update(unidades[0].id, datosEditados);

    const siguiente = await repository.save(datosNuevos);
    expect(siguiente.id).toBe(ultimoId + 1);
  });

  it("conserva intacto un modelo obtenido antes de la edición", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const anterior = await repository.findById(unidades[0].id);
    const unidad = crearUnidadEditada();

    await repository.update(unidad.id, datosEditados);

    expect(anterior).toBeInstanceOf(UnidadFuncional);
    expect(anterior).toEqual(unidades[0]);
    await expect(repository.findById(unidad.id)).resolves.toEqual(unidad);
  });

  it("mantiene las ediciones aisladas entre instancias sin modificar los fixtures", async () => {
    const originales = structuredClone(unidades);
    const repository = new MockUnidadFuncionalRepository();
    const otraInstancia = new MockUnidadFuncionalRepository();
    const unidad = crearUnidadEditada();

    await repository.update(unidad.id, datosEditados);

    await expect(repository.findById(unidad.id)).resolves.toEqual(unidad);
    await expect(otraInstancia.findById(unidad.id)).resolves.toEqual(originales[0]);
    const otroListado = await otraInstancia.findAll();
    expect(otroListado.data).toEqual(originales);
    expect(unidades).toEqual(originales);
  });

  it("permite editar varias veces el mismo ID y conserva solo su última versión", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const primeraEdicion = crearUnidadEditada();
    const ultimaEdicion = new UnidadFuncional({ id: primeraEdicion.id, piso_dpto: "PB E", consorcio_id: 1 });

    await repository.update(primeraEdicion.id, datosEditados);
    const resultado = await repository.update(ultimaEdicion.id, {
      piso_dpto: ultimaEdicion.piso_dpto, consorcio_id: ultimaEdicion.consorcio_id,
    });

    expect(resultado).toEqual(ultimaEdicion);
    await expect(repository.findById(ultimaEdicion.id)).resolves.toEqual(ultimaEdicion);
    const listado = await repository.findAll();
    expect(listado.data).toEqual([ultimaEdicion, ...unidades.slice(1)]);
    expect(listado.meta.total).toBe(unidades.length);
    expect(primeraEdicion).toEqual({ id: unidades[0].id, ...datosEditados });
  });
});

import { describe, expect, it, vi } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import type { UnidadFuncionalReferenciasRepository } from "../../../src/repositories/unidad-funcional-referencias.repository";
import type { UnidadFuncionalRepository } from "../../../src/repositories/unidad-funcional.repository";
import { MockReclamoRepository } from "../../../src/repositories/mock-reclamo.repository";
import { MockUnidadFuncionalReferenciasRepository } from "../../../src/repositories/mock-unidad-funcional-referencias.repository";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../../../src/services/unidad-funcional.service";
import { AppError } from "../../../src/utils/app.error";

const datosEditados = { piso_dpto: "PB D", consorcio_id: 2 };

function crearContexto() {
  const existente = Object.freeze(new UnidadFuncional(unidades[0]));
  const repository = {
    findAll: vi.fn<UnidadFuncionalRepository["findAll"]>(),
    findById: vi.fn<UnidadFuncionalRepository["findById"]>().mockResolvedValue(existente),
    save: vi.fn<UnidadFuncionalRepository["save"]>(),
    update: vi.fn<UnidadFuncionalRepository["update"]>()
      .mockResolvedValue(new UnidadFuncional({ id: existente.id, ...datosEditados })),
    delete: vi.fn<UnidadFuncionalRepository["delete"]>(),
  } satisfies UnidadFuncionalRepository;
  const referencias = {
    existeConsorcio: vi.fn<UnidadFuncionalReferenciasRepository["existeConsorcio"]>()
      .mockResolvedValue(true),
    obtenerVinculos: vi.fn<UnidadFuncionalReferenciasRepository["obtenerVinculos"]>(),
  } satisfies UnidadFuncionalReferenciasRepository;

  return { existente, repository, referencias, service: new UnidadFuncionalService(repository, referencias) };
}

async function comprobarNoEncontrado(operacion: Promise<UnidadFuncional>, message: string) {
  await expect(operacion).rejects.toBeInstanceOf(AppError);
  await expect(operacion).rejects.toMatchObject({ statusCode: 404, code: "NOT_FOUND", message });
}

describe.each(["reemplazar", "actualizar"] as const)("UnidadFuncionalService: %s", (metodo) => {
  it("edita ambos campos conservando el ID y devuelve el modelo actualizado por el repositorio", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    const guardada = new UnidadFuncional({ id: existente.id, ...datosEditados });
    repository.update.mockResolvedValue(guardada);

    const resultado = await service[metodo](existente.id, datosEditados);

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(datosEditados.consorcio_id);
    expect(repository.update).toHaveBeenCalledExactlyOnceWith(existente.id, datosEditados);
    expect(resultado).toBe(guardada);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("devuelve 404 si la unidad no existe antes de consultar el consorcio o actualizar", async () => {
    const { repository, referencias, service } = crearContexto();
    repository.findById.mockResolvedValue(null);
    referencias.existeConsorcio.mockResolvedValue(false);

    await comprobarNoEncontrado(service[metodo](999, datosEditados), "Unidad funcional no encontrada");

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(999);
    expect(referencias.existeConsorcio).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("devuelve 404 si el consorcio indicado no existe y no persiste cambios", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    referencias.existeConsorcio.mockResolvedValue(false);

    await comprobarNoEncontrado(
      service[metodo](existente.id, { ...datosEditados, consorcio_id: 999 }),
      "Consorcio no encontrado",
    );

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(999);
    expect(repository.update).not.toHaveBeenCalled();
    expect(existente).toEqual(unidades[0]);
  });

  it("devuelve 404 si update informa que la unidad ya no existe al guardar", async () => {
    const { existente, repository, service } = crearContexto();
    repository.update.mockResolvedValue(null);

    await comprobarNoEncontrado(service[metodo](existente.id, datosEditados), "Unidad funcional no encontrada");

    expect(repository.update).toHaveBeenCalledTimes(1);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it.each(["lectura", "consorcio", "actualizacion"] as const)(
    "propaga un fallo de %s y detiene los pasos posteriores de la edición",
    async (etapa) => {
      const { existente, repository, referencias, service } = crearContexto();
      const error = new Error(`Fallo de ${etapa}`);
      const operaciones = {
        lectura: repository.findById,
        consorcio: referencias.existeConsorcio,
        actualizacion: repository.update,
      };
      operaciones[etapa].mockRejectedValue(error);

      await expect(service[metodo](existente.id, datosEditados)).rejects.toBe(error);

      expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
      if (etapa === "lectura") {
        expect(referencias.existeConsorcio).not.toHaveBeenCalled();
      }
      if (etapa !== "actualizacion") {
        expect(repository.update).not.toHaveBeenCalled();
      }
      expect(repository.save).not.toHaveBeenCalled();
    },
  );

  it("conserva intactos el modelo anterior y los datos recibidos", async () => {
    const { existente, repository, service } = crearContexto();
    const datos = Object.freeze({ ...datosEditados });

    const resultado = await service[metodo](existente.id, datos);

    expect(existente).toEqual(unidades[0]);
    expect(datos).toEqual(datosEditados);
    expect(datos).not.toHaveProperty("id");
    expect(resultado).toEqual({ id: existente.id, ...datosEditados });
    expect(repository.update).toHaveBeenCalledTimes(1);
  });

  it("permite repetir el piso de otra unidad sin modificar esa unidad ni agregar registros", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const referencias = new MockUnidadFuncionalReferenciasRepository(new MockReclamoRepository());
    const service = new UnidadFuncionalService(repository, referencias);
    const original = unidades[0];
    const otraUnidad = unidades[1];

    const resultado = await service[metodo](original.id, {
      piso_dpto: otraUnidad.piso_dpto,
      consorcio_id: otraUnidad.consorcio_id,
    });

    expect(resultado).toBeInstanceOf(UnidadFuncional);
    expect(resultado).toEqual({ ...otraUnidad, id: original.id });
    await expect(repository.findById(otraUnidad.id)).resolves.toEqual(otraUnidad);
    const listado = await repository.findAll();
    expect(listado.meta.total).toBe(unidades.length);
    const siguiente = await repository.save({ piso_dpto: "PB E", consorcio_id: 1 });
    expect(siguiente.id).toBe(Math.max(...unidades.map((unidad) => unidad.id)) + 1);
  });
});

describe("UnidadFuncionalService: actualización parcial", () => {
  it("envía solo piso_dpto al repositorio sin volver a consultar el consorcio", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    const datos = { piso_dpto: "PB D" };
    const guardada = new UnidadFuncional({ ...unidades[0], ...datos });
    repository.update.mockResolvedValue(guardada);

    const resultado = await service.actualizar(existente.id, datos);

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(repository.update).toHaveBeenCalledExactlyOnceWith(existente.id, datos);
    expect(resultado).toBe(guardada);
    expect(referencias.existeConsorcio).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("envía solo el consorcio al repositorio después de comprobar su existencia", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    const datos = { consorcio_id: 2 };
    const guardada = new UnidadFuncional({ ...unidades[0], ...datos });
    repository.update.mockResolvedValue(guardada);

    const resultado = await service.actualizar(existente.id, datos);

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(2);
    expect(repository.update).toHaveBeenCalledExactlyOnceWith(existente.id, datos);
    expect(resultado).toBe(guardada);
    expect(repository.save).not.toHaveBeenCalled();
  });
});

describe.each([
  { escenario: "una instancia del servicio", dosServicios: false },
  { escenario: "dos servicios con el mismo repositorio", dosServicios: true },
])("UnidadFuncionalService: PATCH concurrentes con $escenario", ({ dosServicios }) => {
  it.each(["piso_dpto", "consorcio_id"] as const)(
    "conserva ambos cambios cuando se inicia primero el PATCH de %s",
    async (primero) => {
      const repository = new MockUnidadFuncionalRepository();
      const referencias = new MockUnidadFuncionalReferenciasRepository(new MockReclamoRepository());
      const service = new UnidadFuncionalService(repository, referencias);
      const segundoService = dosServicios
        ? new UnidadFuncionalService(repository, referencias)
        : service;
      const servicios = [service, segundoService];
      const cambios = primero === "piso_dpto"
        ? [{ piso_dpto: "PB D" }, { consorcio_id: 2 }]
        : [{ consorcio_id: 2 }, { piso_dpto: "PB D" }];
      const id = unidades[0].id;

      const resultados = await Promise.all(cambios.map(
        (datos, indice) => servicios[indice].actualizar(id, datos),
      ));

      for (const [indice, resultado] of resultados.entries()) {
        expect(resultado).toBeInstanceOf(UnidadFuncional);
        expect(resultado).toMatchObject({ id, ...cambios[indice] });
      }
      await expect(repository.findById(id)).resolves.toEqual({ id, ...datosEditados });
    },
  );
});

describe("UnidadFuncionalService: ediciones secuenciales en memoria", () => {
  it("conserva los cambios de PUT y de sucesivos PATCH sobre campos independientes", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const service = new UnidadFuncionalService(
      repository, new MockUnidadFuncionalReferenciasRepository(new MockReclamoRepository()),
    );
    const id = unidades[0].id;

    await expect(service.reemplazar(id, datosEditados)).resolves.toEqual({ id, ...datosEditados });
    await expect(service.actualizar(id, { piso_dpto: "PB E" })).resolves.toEqual({
      id, piso_dpto: "PB E", consorcio_id: 2,
    });
    const ultima = await service.actualizar(id, { consorcio_id: 1 });

    expect(ultima).toEqual({ id, piso_dpto: "PB E", consorcio_id: 1 });
    await expect(repository.findById(id)).resolves.toEqual(ultima);
  });
});

import { describe, expect, it, vi } from "vitest";
import unidades from "../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../src/models/unidad-funcional.model";
import type { UnidadFuncionalReferenciasRepository } from "../../src/repositories/unidad-funcional-referencias.repository";
import type { UnidadFuncionalRepository } from "../../src/repositories/unidad-funcional.repository";
import { MockUnidadFuncionalReferenciasRepository } from "../../src/repositories/mock-unidad-funcional-referencias.repository";
import { MockUnidadFuncionalRepository } from "../../src/repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../../src/services/unidad-funcional.service";
import { AppError } from "../../src/utils/app.error";

const datosEditados = { piso_dpto: "PB D", consorcio_id: 2 };

function crearContexto() {
  const existente = Object.freeze(new UnidadFuncional(unidades[0]));
  const repository = {
    findAll: vi.fn<UnidadFuncionalRepository["findAll"]>(),
    findById: vi.fn<UnidadFuncionalRepository["findById"]>().mockResolvedValue(existente),
    nextId: vi.fn<UnidadFuncionalRepository["nextId"]>(),
    save: vi.fn<UnidadFuncionalRepository["save"]>(),
    update: vi.fn<UnidadFuncionalRepository["update"]>().mockImplementation(async (unidad) => unidad),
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
    expect(repository.update).toHaveBeenCalledTimes(1);
    const [modelo] = repository.update.mock.calls[0];
    expect(modelo).toBeInstanceOf(UnidadFuncional);
    expect(modelo).toEqual(guardada);
    expect(resultado).toBe(guardada);
    expect(repository.nextId).not.toHaveBeenCalled();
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
    expect(repository.nextId).not.toHaveBeenCalled();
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
    expect(repository.nextId).not.toHaveBeenCalled();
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
      expect(repository.nextId).not.toHaveBeenCalled();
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
    const referencias = new MockUnidadFuncionalReferenciasRepository();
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
    await expect(repository.nextId()).resolves.toBe(Math.max(...unidades.map((unidad) => unidad.id)) + 1);
  });
});

describe("UnidadFuncionalService: actualización parcial", () => {
  it("actualiza solo piso_dpto conservando el consorcio sin volver a consultarlo", async () => {
    const { existente, repository, referencias, service } = crearContexto();

    const resultado = await service.actualizar(existente.id, { piso_dpto: "PB D" });

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(repository.update).toHaveBeenCalledTimes(1);
    const [modelo] = repository.update.mock.calls[0];
    expect(modelo).toBeInstanceOf(UnidadFuncional);
    expect(modelo).toEqual({ ...unidades[0], piso_dpto: "PB D" });
    expect(resultado).toEqual(modelo);
    expect(referencias.existeConsorcio).not.toHaveBeenCalled();
    expect(repository.nextId).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("actualiza solo el consorcio comprobando su existencia y conservando piso_dpto", async () => {
    const { existente, repository, referencias, service } = crearContexto();

    const resultado = await service.actualizar(existente.id, { consorcio_id: 2 });

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(2);
    expect(repository.update).toHaveBeenCalledTimes(1);
    const [modelo] = repository.update.mock.calls[0];
    expect(modelo).toBeInstanceOf(UnidadFuncional);
    expect(modelo).toEqual({ ...unidades[0], consorcio_id: 2 });
    expect(resultado).toEqual(modelo);
    expect(repository.nextId).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });
});

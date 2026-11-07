import { describe, expect, it, vi } from "vitest";
import unidades from "../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../src/models/unidad-funcional.model";
import type { IUnidadFuncionalReferenciasRepository } from "../../src/repositories/IUnidadFuncionalReferenciasRepository";
import type { UnidadFuncionalRepository } from "../../src/repositories/unidad-funcional.repository";
import { MockUnidadFuncionalRepository } from "../../src/repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../../src/services/unidad-funcional.service";
import { AppError } from "../../src/utils/app.error";

const datosNuevos = { piso_dpto: "PB D", consorcio_id: 1 };

function crearReferencias() {
  return {
    existeConsorcio: vi.fn<IUnidadFuncionalReferenciasRepository["existeConsorcio"]>()
      .mockResolvedValue(true),
    obtenerVinculos: vi.fn<IUnidadFuncionalReferenciasRepository["obtenerVinculos"]>(),
  } satisfies IUnidadFuncionalReferenciasRepository;
}

function crearContexto() {
  const repository = {
    findAll: vi.fn<UnidadFuncionalRepository["findAll"]>(),
    findById: vi.fn<UnidadFuncionalRepository["findById"]>(),
    nextId: vi.fn<UnidadFuncionalRepository["nextId"]>().mockResolvedValue(42),
    save: vi.fn<UnidadFuncionalRepository["save"]>().mockImplementation(async (unidad) => unidad),
    update: vi.fn<UnidadFuncionalRepository["update"]>(),
    delete: vi.fn<UnidadFuncionalRepository["delete"]>(),
  } satisfies UnidadFuncionalRepository;
  const referencias = crearReferencias();

  return { repository, referencias, service: new UnidadFuncionalService(repository, referencias) };
}

describe("UnidadFuncionalService: creación", () => {
  it.each([1, 2])("crea un modelo con el ID reservado cuando existe el consorcio %s", async (consorcio_id) => {
    const { repository, referencias, service } = crearContexto();
    const datos = { ...datosNuevos, consorcio_id };
    const guardada = new UnidadFuncional({ id: 42, ...datos });
    repository.save.mockResolvedValue(guardada);

    const resultado = await service.crear(datos);

    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(consorcio_id);
    expect(repository.nextId).toHaveBeenCalledExactlyOnceWith();
    expect(repository.save).toHaveBeenCalledTimes(1);
    const [modelo] = repository.save.mock.calls[0];
    expect(modelo).toBeInstanceOf(UnidadFuncional);
    expect(modelo).toEqual(guardada);
    expect(resultado).toBe(guardada);
  });

  it("rechaza un consorcio inexistente con 404 sin reservar un ID ni guardar", async () => {
    const { repository, referencias, service } = crearContexto();
    referencias.existeConsorcio.mockResolvedValue(false);

    const creacion = service.crear({ ...datosNuevos, consorcio_id: 999 });

    await expect(creacion).rejects.toBeInstanceOf(AppError);
    await expect(creacion).rejects.toMatchObject({
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Consorcio no encontrado",
    });
    expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(999);
    expect(repository.nextId).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it.each(["consorcio", "reserva", "guardado"] as const)(
    "propaga un fallo de %s y detiene los pasos posteriores del alta",
    async (etapa) => {
      const { repository, referencias, service } = crearContexto();
      const error = new Error(`Fallo de ${etapa}`);
      const operaciones = {
        consorcio: referencias.existeConsorcio,
        reserva: repository.nextId,
        guardado: repository.save,
      };
      operaciones[etapa].mockRejectedValue(error);

      await expect(service.crear(datosNuevos)).rejects.toBe(error);

      expect(referencias.existeConsorcio).toHaveBeenCalledExactlyOnceWith(datosNuevos.consorcio_id);
      if (etapa === "consorcio") {
        expect(repository.nextId).not.toHaveBeenCalled();
      }
      if (etapa !== "guardado") {
        expect(repository.save).not.toHaveBeenCalled();
      }
    },
  );

  it("conserva los datos de entrada sin agregarles el ID ni modificarlos", async () => {
    const { service } = crearContexto();
    const datos = Object.freeze({ ...datosNuevos });

    const resultado = await service.crear(datos);

    expect(datos).toEqual(datosNuevos);
    expect(datos).not.toHaveProperty("id");
    expect(resultado).toBeInstanceOf(UnidadFuncional);
    expect(resultado).toEqual({ id: 42, ...datosNuevos });
  });

  it("permite repetir piso_dpto en un consorcio porque el ER no define esa unicidad", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const referencias = crearReferencias();
    const service = new UnidadFuncionalService(repository, referencias);
    const existente = unidades[0];

    const creada = await service.crear({
      piso_dpto: existente.piso_dpto,
      consorcio_id: existente.consorcio_id,
    });

    expect(creada.id).not.toBe(existente.id);
    expect(creada.piso_dpto).toBe(existente.piso_dpto);
    expect(creada.consorcio_id).toBe(existente.consorcio_id);
    await expect(repository.findById(existente.id)).resolves.toEqual(existente);
    await expect(repository.findById(creada.id)).resolves.toEqual(creada);
    await expect(repository.findAll()).resolves.toMatchObject({ meta: { total: unidades.length + 1 } });
  });
});

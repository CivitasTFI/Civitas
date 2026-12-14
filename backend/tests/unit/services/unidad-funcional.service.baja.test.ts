import { describe, expect, it, vi } from "vitest";
import unidades from "../../../src/mocks/unidad-funcional.json";
import { UnidadFuncional } from "../../../src/models/unidad-funcional.model";
import type {
  UnidadFuncionalReferenciasRepository,
  VinculosUnidadFuncional,
} from "../../../src/repositories/unidad-funcional-referencias.repository";
import type { UnidadFuncionalRepository } from "../../../src/repositories/unidad-funcional.repository";
import { MockReclamoRepository } from "../../../src/repositories/mock-reclamo.repository";
import { MockUnidadFuncionalReferenciasRepository } from "../../../src/repositories/mock-unidad-funcional-referencias.repository";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../../../src/services/unidad-funcional.service";
import { AppError } from "../../../src/utils/app.error";

function crearContexto() {
  const existente = Object.freeze(new UnidadFuncional(unidades[0]));
  const repository = {
    findAll: vi.fn<UnidadFuncionalRepository["findAll"]>(),
    findById: vi.fn<UnidadFuncionalRepository["findById"]>().mockResolvedValue(existente),
    save: vi.fn<UnidadFuncionalRepository["save"]>(),
    update: vi.fn<UnidadFuncionalRepository["update"]>(),
    delete: vi.fn<UnidadFuncionalRepository["delete"]>().mockResolvedValue(existente),
  } satisfies UnidadFuncionalRepository;
  const referencias = {
    existeConsorcio: vi.fn<UnidadFuncionalReferenciasRepository["existeConsorcio"]>(),
    obtenerVinculos: vi.fn<UnidadFuncionalReferenciasRepository["obtenerVinculos"]>()
      .mockResolvedValue({ residentes: false, reclamos: false }),
  } satisfies UnidadFuncionalReferenciasRepository;

  return { existente, repository, referencias, service: new UnidadFuncionalService(repository, referencias) };
}

async function comprobarNoEncontrado(operacion: Promise<UnidadFuncional>) {
  await expect(operacion).rejects.toBeInstanceOf(AppError);
  await expect(operacion).rejects.toMatchObject({
    statusCode: 404, code: "NOT_FOUND", message: "Unidad funcional no encontrada",
  });
}

async function comprobarConflicto(operacion: Promise<UnidadFuncional>, vinculos: VinculosUnidadFuncional) {
  await expect(operacion).rejects.toBeInstanceOf(AppError);
  await expect(operacion).rejects.toMatchObject({
    statusCode: 409,
    code: "CONFLICT",
    message: expect.stringMatching(/residentes|reclamos|vínculos/i),
    details: vinculos,
  });
}

describe("UnidadFuncionalService: baja", () => {
  it("elimina una unidad sin vínculos y devuelve el modelo retirado por el repositorio", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    const eliminada = new UnidadFuncional(unidades[0]);
    repository.delete.mockResolvedValue(eliminada);

    const resultado = await service.eliminar(existente.id);

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.obtenerVinculos).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(repository.delete).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(resultado).toBeInstanceOf(UnidadFuncional);
    expect(resultado).toBe(eliminada);
    expect(existente).toEqual(unidades[0]);
    expect(referencias.existeConsorcio).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("devuelve 404 si la unidad no existe antes de consultar vínculos o eliminar", async () => {
    const { repository, referencias, service } = crearContexto();
    repository.findById.mockResolvedValue(null);

    await comprobarNoEncontrado(service.eliminar(999));

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(999);
    expect(referencias.obtenerVinculos).not.toHaveBeenCalled();
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it.each([
    { caso: "solo residentes", vinculos: { residentes: true, reclamos: false } },
    { caso: "solo reclamos", vinculos: { residentes: false, reclamos: true } },
    { caso: "residentes y reclamos", vinculos: { residentes: true, reclamos: true } },
  ])("bloquea con 409 si tiene $caso e informa los vínculos sin eliminar", async ({ vinculos }) => {
    const { existente, repository, referencias, service } = crearContexto();
    referencias.obtenerVinculos.mockResolvedValue(vinculos);

    await comprobarConflicto(service.eliminar(existente.id), vinculos);

    expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(referencias.obtenerVinculos).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(repository.delete).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
    expect(existente).toEqual(unidades[0]);
  });

  it("devuelve 404 si delete informa que la unidad ya no existe al persistir la baja", async () => {
    const { existente, repository, referencias, service } = crearContexto();
    repository.delete.mockResolvedValue(null);

    await comprobarNoEncontrado(service.eliminar(existente.id));

    expect(referencias.obtenerVinculos).toHaveBeenCalledExactlyOnceWith(existente.id);
    expect(repository.delete).toHaveBeenCalledExactlyOnceWith(existente.id);
  });

  it.each(["lectura", "vinculos", "baja"] as const)(
    "propaga un fallo de %s y detiene los pasos posteriores",
    async (etapa) => {
      const { existente, repository, referencias, service } = crearContexto();
      const error = new Error(`Fallo de ${etapa}`);
      const operaciones = {
        lectura: repository.findById,
        vinculos: referencias.obtenerVinculos,
        baja: repository.delete,
      };
      operaciones[etapa].mockRejectedValue(error);

      await expect(service.eliminar(existente.id)).rejects.toBe(error);

      expect(repository.findById).toHaveBeenCalledExactlyOnceWith(existente.id);
      if (etapa === "lectura") {
        expect(referencias.obtenerVinculos).not.toHaveBeenCalled();
      }
      if (etapa !== "baja") {
        expect(repository.delete).not.toHaveBeenCalled();
      }
      expect(repository.save).not.toHaveBeenCalled();
      expect(repository.update).not.toHaveBeenCalled();
    },
  );

  it("elimina una unidad recién creada sin vínculos usando los repositorios mock y conserva la secuencia", async () => {
    const repository = new MockUnidadFuncionalRepository();
    const referencias = new MockUnidadFuncionalReferenciasRepository(new MockReclamoRepository());
    const service = new UnidadFuncionalService(repository, referencias);
    const creada = await service.crear({ piso_dpto: "PB D", consorcio_id: 2 });

    const eliminada = await service.eliminar(creada.id);

    expect(eliminada).toBeInstanceOf(UnidadFuncional);
    expect(eliminada).toEqual(creada);
    await expect(repository.findById(creada.id)).resolves.toBeNull();
    const listado = await repository.findAll();
    expect(listado.data).toEqual(unidades);
    expect(listado.meta.total).toBe(unidades.length);
    const siguiente = await service.crear({ piso_dpto: "PB E", consorcio_id: 1 });
    expect(siguiente.id).toBe(creada.id + 1);
  });

  it.each([
    { id: 1, vinculos: { residentes: true, reclamos: true } },
    { id: 2, vinculos: { residentes: true, reclamos: true } },
    { id: 3, vinculos: { residentes: true, reclamos: false } },
  ])("bloquea la baja de la unidad $id del fixture y conserva todos los registros", async ({ id, vinculos }) => {
    const repository = new MockUnidadFuncionalRepository();
    const referencias = new MockUnidadFuncionalReferenciasRepository(new MockReclamoRepository());
    const service = new UnidadFuncionalService(repository, referencias);
    const antes = structuredClone(await repository.findAll());

    await comprobarConflicto(service.eliminar(id), vinculos);

    await expect(repository.findAll()).resolves.toEqual(antes);
    await expect(repository.findById(id)).resolves.toEqual(unidades.find((unidad) => unidad.id === id));
    const siguiente = await repository.save({ piso_dpto: "1 A", consorcio_id: 1 });
    expect(siguiente.id).toBe(Math.max(...unidades.map((unidad) => unidad.id)) + 1);
  });
});

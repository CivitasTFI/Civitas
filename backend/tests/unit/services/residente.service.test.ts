import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResidenteService } from "../../../src/services/residente.service";
import { Residente } from "../../../src/models/residente.model";
import type { ResidenteRepository } from "../../../src/repositories/residente.repository";

describe("ResidenteService", () => {
  const datos = { nombre: "Ana", apellido: "Pérez", dni: "123", email: "ana@example.com" };
  const residente = new Residente(1, datos.nombre, datos.apellido, datos.dni, datos.email);
  let repository: ResidenteRepository;
  let service: ResidenteService;

  beforeEach(() => {
    repository = {
      findAll: vi.fn().mockResolvedValue([residente]),
      findById: vi.fn().mockResolvedValue(residente),
      save: vi.fn().mockResolvedValue(residente),
      update: vi.fn().mockResolvedValue(residente),
      delete: vi.fn().mockResolvedValue(true),
    };
    service = new ResidenteService(repository);
  });

  it("consulta y crea mediante el contrato del repositorio", async () => {
    expect(await service.obtenerTodos()).toEqual([residente]);
    expect(await service.obtenerPorId(1)).toBe(residente);
    expect(await service.crear(datos)).toBe(residente);
    expect(repository.save).toHaveBeenCalledWith(datos);
  });

  it("actualiza parcialmente y elimina mediante el repositorio", async () => {
    expect(await service.actualizar(1, { telefono: "123" })).toBe(residente);
    expect(repository.update).toHaveBeenCalledWith(1, { telefono: "123" });
    await service.eliminar(1);
    expect(repository.delete).toHaveBeenCalledWith(1);
  });

  it.each(["obtenerPorId", "actualizar", "eliminar"] as const)(
    "%s rechaza IDs inválidos antes de acceder al repositorio", async (metodo) => {
      for (const id of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
        await expect(service[metodo](id, {})).rejects.toMatchObject({
          statusCode: 400, code: "INVALID_ID",
        });
      }
      expect(repository.findById).not.toHaveBeenCalled();
      expect(repository.update).not.toHaveBeenCalled();
      expect(repository.delete).not.toHaveBeenCalled();
    }
  );

  it("devuelve NOT_FOUND al consultar, actualizar o eliminar un residente inexistente", async () => {
    vi.mocked(repository.findById).mockResolvedValue(null);
    vi.mocked(repository.update).mockResolvedValue(null);
    vi.mocked(repository.delete).mockResolvedValue(false);
    for (const resultado of [
      service.obtenerPorId(999), service.actualizar(999, {}), service.eliminar(999),
    ]) {
      await expect(resultado).rejects.toMatchObject({ statusCode: 404, code: "NOT_FOUND" });
    }
  });
});

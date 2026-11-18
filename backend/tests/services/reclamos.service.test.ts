
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReclamoService } from "../../src/services/reclamos.service";
import type { ReclamosRepository } from "../../src/repositories/reclamo.repository";
import type { Reclamos } from "../../src/models/reclamos.model";
import type { PaginatedResponse } from "../../src/types/pagination.types";

describe("ReclamoService", () => {
    let service: ReclamoService;
    let repository: ReclamosRepository;

    beforeEach(() => {
        repository = {
            findAll: vi.fn(),
            findById: vi.fn(),
        } as unknown as ReclamosRepository;

        service = new ReclamoService(repository);
    });

    it("obtiene todos los reclamos", async () => {
        const respuesta = {
            data: [],
            meta: {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 0,
            },
        } as PaginatedResponse<Reclamos>;

        vi.mocked(repository.findAll).mockResolvedValue(respuesta);

        const resultado = await service.obtenerTodos();

        expect(resultado).toEqual(respuesta);
        expect(repository.findAll).toHaveBeenCalledWith(undefined);
    });

    it("obtiene un reclamo por ID", async () => {
        const reclamo = { id: 1 } as Reclamos;

        vi.mocked(repository.findById).mockResolvedValue(reclamo);

        const resultado = await service.obtenerPorId(1);

        expect(resultado).toEqual(reclamo);
        expect(repository.findById).toHaveBeenCalledWith(1);
    });

    it("lanza un error 404 si el reclamo no existe", async () => {
        vi.mocked(repository.findById).mockResolvedValue(null);

        await expect(service.obtenerPorId(999))
            .rejects.toThrow("Reclamo no encontrado");
    });
});


import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReclamoService } from "../../../src/services/reclamo.service";
import { MockUnidadFuncionalRepository } from "../../../src/repositories/mock-unidad-funcional.repository";
import type { ReclamosRepository } from "../../../src/repositories/reclamo.repository";
import  { Reclamos } from "../../../src/models/reclamo.model";
import type { PaginatedResponse } from "../../../src/types/pagination.types";

describe("ReclamoService", () => {
    let service: ReclamoService;
    let repository: ReclamosRepository;

    beforeEach(() => {
        repository = {
            findAll: vi.fn(),
            findById: vi.fn(),
            save: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        } as unknown as ReclamosRepository;

        service = new ReclamoService(repository, new MockUnidadFuncionalRepository(), { findById: vi.fn().mockResolvedValue({ id: 1 }) } as never);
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

    it("crea un reclamo y lo envía al repositorio", async () => {
        const datos = {
            titulo: "Pérdida de agua",
            descripcion: "Hay una pérdida en el baño",
            estado: "Abierto" as const,
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento" as const,
        };

        const reclamoCreado = {
            id: 3,
            ...datos,
            fecha_creacion: new Date(),
            consorcio_id: 1,
        } as Reclamos;

        vi.mocked(repository.save).mockResolvedValue(reclamoCreado);

        const resultado = await service.crear(datos);

        expect(resultado).toEqual(reclamoCreado);
        expect(repository.save).toHaveBeenCalledWith(datos);
    });

    it("actualiza un reclamo existente", async () => {
        const reclamoOriginal = new Reclamos({
            id: 1,
            titulo: "Título original",
            descripcion: "Descripción original",
            estado: "Abierto",
            fecha_creacion: new Date("2026-01-10"),
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento",
        });

        const reclamoActualizado = new Reclamos({
            ...reclamoOriginal,
            titulo: "Título actualizado",
        });

        vi.mocked(repository.findById).mockResolvedValue(reclamoOriginal);
        vi.mocked(repository.update).mockResolvedValue(reclamoActualizado);

        const resultado = await service.actualizar(1, {
            titulo: "Título actualizado",
        });

        expect(resultado).toEqual(reclamoActualizado);
        expect(repository.findById).toHaveBeenCalledWith(1);
        expect(repository.update).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 1,
                titulo: "Título actualizado",
                descripcion: "Descripción original",
                fecha_creacion: reclamoOriginal.fecha_creacion,
            })
        );
    });

    it("lanza un error 404 si intenta actualizar un reclamo inexistente", async () => {
        vi.mocked(repository.findById).mockResolvedValue(null);

        await expect(
            service.actualizar(999, { titulo: "Nuevo título" })
        ).rejects.toThrow("Reclamo no encontrado");

        expect(repository.update).not.toHaveBeenCalled();
    });

    it("elimina un reclamo existente", async () => {
        const reclamo = {
            id: 1,
            titulo: "Reclamo de prueba",
        } as Reclamos;

        vi.mocked(repository.delete).mockResolvedValue(reclamo);

        await expect(service.eliminar(1)).resolves.toEqual(reclamo);

        expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it("lanza un error 404 si intenta eliminar un reclamo inexistente", async () => {
        vi.mocked(repository.delete).mockResolvedValue(null);

        await expect(service.eliminar(999))
            .rejects.toThrow("Reclamo no encontrado");

        expect(repository.delete).toHaveBeenCalledWith(999);
    });

    it("lanza un error 400 si intenta eliminar con un ID inválido", async () => {
        await expect(service.eliminar(0))
            .rejects.toThrow("El ID debe ser un entero seguro positivo");

        expect(repository.delete).not.toHaveBeenCalled();
    });
});


import { describe, expect, it, beforeEach } from "vitest";
import { MockReclamoRepository } from "../../../src/repositories/mock-reclamo.repository";
import { Reclamos } from "../../../src/models/reclamo.model";

describe("MockReclamoRepository", () => {
    let repository: MockReclamoRepository;

    beforeEach(() => {
        repository = new MockReclamoRepository();
    });

    it("devuelve todos los reclamos", async () => {
        const resultado = await repository.findAll();

        expect(resultado.data.length).toBeGreaterThan(0);
        expect(resultado.meta.total).toBe(resultado.data.length);
    });

    it("filtra reclamos por título", async () => {
        const resultado = await repository.findAll({
            titulo: "humedad",
        });

        expect(
            resultado.data.every((reclamo) =>
                reclamo.titulo.toLowerCase().includes("humedad")
            )
        ).toBe(true);
    });

    it("filtra reclamos por estado", async () => {
        const resultado = await repository.findAll({
            estado: "Abierto",
        });

        expect(
            resultado.data.every(
                (reclamo) => reclamo.estado === "Abierto"
            )
        ).toBe(true);
    });

    it("filtra reclamos por unidad funcional", async () => {
        const resultado = await repository.findAll({
            consorcio_id: 1,
            unidad_funcional_id: 1,
        });

        expect(
            resultado.data.every(
                (reclamo) => reclamo.unidad_funcional_id === 1
            )
        ).toBe(true);
    });

    it("filtra reclamos por tipo", async () => {
        const resultado = await repository.findAll({
            tipo_reclamo: "Mantenimiento",
        });

        expect(
            resultado.data.every(
                (reclamo) => reclamo.tipo_reclamo === "Mantenimiento"
            )
        ).toBe(true);
    });

    it("busca un reclamo por ID", async () => {
        const reclamo = await repository.findById(1);

        expect(reclamo).not.toBeNull();
        expect(reclamo?.id).toBe(1);
    });

    it("devuelve null cuando el reclamo no existe", async () => {
        const reclamo = await repository.findById(999999);

        expect(reclamo).toBeNull();
    });

    it("devuelve los reclamos paginados", async () => {
        const resultado = await repository.findAll({
            page: 1,
            limit: 2,
        });

        expect(resultado.data).toHaveLength(2);
        expect(resultado.meta.page).toBe(1);
        expect(resultado.meta.limit).toBe(2);
    });

    it("filtra reclamos dentro de un rango de fechas", async () => {
        const desde = new Date("2026-10-15");
        const hasta = new Date("2026-10-20");

        const resultado = await repository.findAll({
            fecha_desde: desde,
            fecha_hasta: hasta,
        });

        expect(resultado.data.map((reclamo) => reclamo.id)).toEqual([1, 2]);
    });

    it("guarda un nuevo reclamo y genera su ID y fecha de creación", async () => {
        const fechaAntes = new Date();

        const nuevoReclamo = {
            titulo: "Pérdida de agua",
            descripcion: "Hay una pérdida en el baño",
            estado: "Abierto" as const,
            consorcio_id: 1,
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento" as const
        };

        const resultado = await repository.save(nuevoReclamo);

        const fechaDespues = new Date();

        expect(resultado.id).toBe(3);
        expect(resultado.titulo).toBe(nuevoReclamo.titulo);
        expect(resultado.fecha_creacion).toBeInstanceOf(Date);
        expect(resultado.fecha_creacion.getTime())
            .toBeGreaterThanOrEqual(fechaAntes.getTime());
        expect(resultado.fecha_creacion.getTime())
            .toBeLessThanOrEqual(fechaDespues.getTime());

        const guardado = await repository.findById(resultado.id);

        expect(guardado).toEqual(resultado);
    });

    it("actualiza un reclamo existente", async () => {
        const original = await repository.findById(1);

        const actualizado = new Reclamos({
            ...original!,
            titulo: "Título actualizado"
        });

        const resultado = await repository.update(actualizado);

        expect(resultado).not.toBeNull();
        expect(resultado?.titulo).toBe("Título actualizado");
        expect(resultado?.id).toBe(1);

        const guardado = await repository.findById(1);

        expect(guardado?.titulo).toBe("Título actualizado");
    });

    it("devuelve null al actualizar un reclamo inexistente", async () => {
        const reclamo = new Reclamos({
            id: 999,
            titulo: "Prueba",
            descripcion: "Descripción de prueba",
            estado: "Abierto",
            fecha_creacion: new Date(),
            consorcio_id: 1,
            consorcio_id: 1,
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento"
        });

        const resultado = await repository.update(reclamo);

        expect(resultado).toBeNull();
    });

    it("elimina un reclamo existente", async () => {
        const resultado = await repository.delete(1);

        expect(resultado).not.toBeNull();
        expect(resultado?.id).toBe(1);

        const eliminado = await repository.findById(1);

        expect(eliminado).toBeNull();
    });

    it("devuelve null al eliminar un reclamo inexistente", async () => {
        const resultado = await repository.delete(999);

        expect(resultado).toBeNull();   
    });
});



import { describe, expect, it, beforeEach } from "vitest";
import { MockReclamoRepository } from "../../src/repositories/mock-reclamo.repository";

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
        const desde = new Date("2025-01-01");
        const hasta = new Date("2025-12-31");

        const resultado = await repository.findAll({
            fecha_desde: desde,
            fecha_hasta: hasta,
        });

        expect(
            resultado.data.every(
                (reclamo) =>
                    reclamo.fecha_creacion >= desde &&
                    reclamo.fecha_creacion <= hasta
            )
        ).toBe(true);
    });
});

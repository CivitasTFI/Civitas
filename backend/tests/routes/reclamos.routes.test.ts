
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app";
import reclamos from "../../src/mocks/reclamo.json";
import { reclamoRepository } from "../../src/routes/reclamos.routes";

describe("GET /api/reclamos", () => {
    beforeEach(() => reclamoRepository.reset());

    it("devuelve el listado paginado con formato unificado", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .expect(200)
            .expect("Content-Type", /json/);

        expect(response.body).toEqual({
            success: true,
            data: {
                data: reclamos,
                meta: {
                    page: 1,
                    limit: 10,
                    total: 2,
                    totalPages: 1
                }
            }
        });
    });

    it("procesa filtros, ordenamiento y paginación", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({
                titulo: "ascensor",
                estado: "Abierto",
                tipo_reclamo: "Mantenimiento",
                unidad_funcional_id: 2,
                sortBy: "id",
                order: "desc",
                page: 1,
                limit: 1
            })
            .expect(200);

        expect(response.body.data).toEqual({
            data: [reclamos[1]],
            meta: {
                page: 1,
                limit: 1,
                total: 1,
                totalPages: 1
            }
        });
    });

    it("filtra por fecha de creación", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({
                fecha_desde: "2026-10-18"
            })
            .expect(200);

        expect(response.body.data.data).toEqual([reclamos[1]]);
    });

    it("devuelve una lista vacía cuando no hay coincidencias", async () => {
        const response = await request(app)
            .get("/api/reclamos")
            .query({ titulo: "reclamo inexistente" })
            .expect(200);

        expect(response.body.data).toEqual({
            data: [],
            meta: {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 0
            }
        });
    });

    it.each([
        ["page", { page: "0" }],
        ["limit", { limit: "-1" }],
        ["sortBy", { sortBy: "titulo" }],
        ["order", { order: "random" }],
        ["estado", { estado: "Pendiente" }],
        ["tipo_reclamo", { tipo_reclamo: "Otro" }],
        ["fecha_desde", { fecha_desde: "fecha-invalida" }],
        ["unidad_funcional_id", { unidad_funcional_id: "abc" }],
        ["parámetro repetido", { "titulo[]": ["ascensor"] }]
    ])("rechaza el parámetro %s inválido", async (_caso, query) => {
        const response = await request(app)
            .get("/api/reclamos")
            .query(query)
            .expect(400);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "INVALID_QUERY",
                message: expect.any(String)
            }
        });
    });
});

describe("GET /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("devuelve el reclamo solicitado", async () => {
        const response = await request(app)
            .get("/api/reclamos/1")
            .expect(200);

        expect(response.body).toEqual({
            success: true,
            data: reclamos[0]
        });
    });

    it("devuelve 404 para un reclamo inexistente", async () => {
        const response = await request(app)
            .get("/api/reclamos/999")
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Reclamo no encontrado"
            }
        });
    });

    it.each(["abc", "0", "-1", "1.5", "9007199254740992"])(
        "devuelve 400 para un ID inválido: %s",
        async (id) => {
            const response = await request(app)
                .get(`/api/reclamos/${id}`)
                .expect(400);

            expect(response.body).toEqual({
                success: false,
                error: {
                    code: "INVALID_ID",
                    message: "El ID debe ser un entero seguro positivo"
                }
            });
        }
    );
});

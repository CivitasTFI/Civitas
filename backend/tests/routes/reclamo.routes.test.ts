import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app";
import reclamos from "../../src/mocks/reclamo.json";
import { reclamoRepository } from "../../src/routes/reclamo.routes";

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

describe("POST /api/reclamos", () => {
    beforeEach(() => reclamoRepository.reset());

    it("crea un nuevo reclamo", async () => {
           
         const nuevoReclamo = {
            titulo: "Fuga de agua",
            descripcion: "Hay una pérdida en el baño",
            estado: "Abierto",
            fecha_creacion: "2026-11-21",
            unidad_funcional_id: 1,
            tipo_reclamo: "Mantenimiento",
        };

        const response = await request(app)
            .post("/api/reclamos")
            .send(nuevoReclamo)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            titulo: nuevoReclamo.titulo,
            descripcion: nuevoReclamo.descripcion,
            estado: nuevoReclamo.estado,
            unidad_funcional_id: nuevoReclamo.unidad_funcional_id,
            tipo_reclamo: nuevoReclamo.tipo_reclamo
        });
        expect(response.body.data.id).toBeDefined();
        expect(response.body.data.fecha_creacion.slice(0, 10))
            .toBe("2026-11-21");
    }); 

    it("rechaza un body inválido", async () => {
        const response = await request(app)
            .post("/api/reclamos")
            .send({})
            .expect(400);

        expect(response.body.success).toBe(false);
    });
});

describe("PUT /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("actualiza un reclamo existente", async () => {
        const cambios = {
            titulo: "Ascensor arreglado",
            estado: "Resuelto"
        };

        const response = await request(app)
            .put("/api/reclamos/1")
            .send(cambios)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject(cambios);
        expect(response.body.data.id).toBe(1);
    });

    it("devuelve 404 si el reclamo no existe", async () => {
        const response = await request(app)
            .put("/api/reclamos/999")
            .send({
                titulo: "Prueba"
            })
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Reclamo no encontrado"
            }
        });
    });

    it.each(["abc", "0", "-1"])(
        "rechaza IDs inválidos: %s",
        async (id) => {
            await request(app)
                .put(`/api/reclamos/${id}`)
                .send({
                    titulo: "Prueba"
                })
                .expect(400);
        }
    );
})

describe("DELETE /api/reclamos/:id", () => {
    beforeEach(() => reclamoRepository.reset());

    it("elimina un reclamo existente", async () => {
        const response = await request(app)
            .delete("/api/reclamos/1")
            .expect(200);

        expect(response.body).toEqual({
            success: true
        });
    });

    it("devuelve 404 si el reclamo no existe", async () => {
        const response = await request(app)
            .delete("/api/reclamos/999")
            .expect(404);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "Reclamo no encontrado"
            }
        });
    });

    it.each(["abc", "0", "-1"])(
        "rechaza IDs inválidos: %s",
        async (id) => {
            await request(app)
                .delete(`/api/reclamos/${id}`)
                .expect(400);
        }
    );
});
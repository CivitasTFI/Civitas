import reclamos from "../mocks/reclamo.json";
import { Reclamos } from "../models/reclamo.model";
import type { PaginatedResponse } from "../types/pagination.types";
import { findMockByKey, paginateMock } from "../utils/mock-pagination";
import type { CrearReclamoData, ReclamosQuery, ReclamosRepository } from "./reclamo.repository";
import { unidadesFuncionales } from "../services/mock-data.service";

function normalizarTexto(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/n\u0303/gi, "\uE000")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\uE000/g, "ñ")
        .toLocaleLowerCase("es");
}

export class MockReclamoRepository implements ReclamosRepository {
    private readonly items: Reclamos [] = [];
    private ultimoId = Math.max(0, ...this.items.map((reclamo) => reclamo.id));

    constructor() {
        this.reset();
    }

    reset(): void {
        this.items.length = 0;
        this.items.push(...reclamos.map((datos) => {
            const unidad = unidadesFuncionales.find(({ id }) => id === datos.unidad_funcional_id);
            if (!unidad) throw new Error(`No existe la unidad del reclamo ${datos.id}`);
            return new Reclamos({
                ...datos,
                consorcio_id: unidad.consorcio_id,
                estado: datos.estado as Reclamos["estado"],
                tipo_reclamo: datos.tipo_reclamo as Reclamos["tipo_reclamo"],
                fecha_creacion: new Date(datos.fecha_creacion),
            });
        }));
        this.ultimoId = Math.max(0, ...this.items.map((reclamo) => reclamo.id));
    }

    async findAll({
        page = 1,
        limit = 10,
        sortBy = "id",
        order = "asc",
        titulo = "",
        estado,
        fecha_desde,
        fecha_hasta,
        unidad_funcional_id,
        consorcio_id,
        tipo_reclamo
    }: ReclamosQuery = {}): Promise<PaginatedResponse<Reclamos>>{

        const busqueda = normalizarTexto(titulo.trim());
        const fechaHastaInclusiva = fecha_hasta === undefined
            ? undefined
            : new Date(fecha_hasta);

        fechaHastaInclusiva?.setUTCHours(23, 59, 59, 999);

        const filtrados = this.items.filter(
            (reclamo) => 
                normalizarTexto(reclamo.titulo).includes(busqueda) &&
                (estado === undefined || reclamo.estado === estado) &&
                (fecha_desde === undefined || reclamo.fecha_creacion >= fecha_desde) &&
                (fechaHastaInclusiva === undefined || reclamo.fecha_creacion <= fechaHastaInclusiva) &&
                (unidad_funcional_id === undefined || reclamo.unidad_funcional_id === unidad_funcional_id) &&
                (consorcio_id === undefined || reclamo.consorcio_id === consorcio_id) &&
                (tipo_reclamo === undefined || reclamo.tipo_reclamo === tipo_reclamo)
        );
        
        return paginateMock(filtrados, sortBy, page, limit, order);
    }

    async findById(id: number): Promise<Reclamos | null> {
        return findMockByKey(this.items, "id", id) ?? null;
    }

    async save(data: CrearReclamoData): Promise<Reclamos> {
        if (this.ultimoId === Number.MAX_SAFE_INTEGER) {
            throw new Error("No hay ids seguros disponibles para nuevos reclamos");
        }

        this.ultimoId += 1;

        const nuevoReclamo = new Reclamos({
            id: this.ultimoId,
            titulo: data.titulo,
            descripcion: data.descripcion,
            estado: data.estado,
            fecha_creacion: new Date(),
            consorcio_id: data.consorcio_id,
            unidad_funcional_id: data.unidad_funcional_id,
            presupuesto_id: data.presupuesto_id,
            tipo_reclamo: data.tipo_reclamo
        });

        this.items.push(nuevoReclamo);

        return nuevoReclamo;
    }

    async update(reclamo: Reclamos): Promise<Reclamos | null> {
        const indice = this.items.findIndex((item) => item.id === reclamo.id);

        if(indice === -1) return null;

        this.items[indice] = reclamo;

        return reclamo;
    }

    async delete(id:number): Promise<Reclamos | null> {
        const indice = this.items.findIndex((item) => item.id === id);

        if(indice === -1) return null;

        const [eliminada] = this.items.splice(indice, 1);

        return eliminada;
    }
}

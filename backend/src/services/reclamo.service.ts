import { Reclamos } from "../models/reclamo.model";
import type {
    ActualizarReclamoData,
    CrearReclamoData,
    ReclamosQuery,
    ReclamosRepository,
} from "../repositories/reclamo.repository";
import type { UnidadFuncionalRepository } from "../repositories/unidad-funcional.repository";
import type { ConsorcioRepository } from "../repositories/consorcio.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class ReclamoService {
    
    constructor(
        private repository: ReclamosRepository,
        private unidades: Pick<UnidadFuncionalRepository, "findById">,
        private consorcios: Pick<ConsorcioRepository, "findById">,
    ) {}

    async obtenerTodos(query?: ReclamosQuery): Promise<PaginatedResponse<Reclamos>>{
        return this.repository.findAll(query);
    }

    async obtenerPorId(id:number): Promise<Reclamos>{
        const reclamo = await this.repository.findById(id);

        if (!reclamo){
            throw new AppError(404, "NOT_FOUND", "Reclamo no encontrado");
        }

        return reclamo;
    }
    
    async crear(nuevoReclamo: CrearReclamoData): Promise<Reclamos>{
        
        await this.validarVinculos(nuevoReclamo.consorcio_id, nuevoReclamo.unidad_funcional_id);
        return this.repository.save(nuevoReclamo);
    }

    async actualizar(id: number, datos: ActualizarReclamoData): Promise<Reclamos>{
        
        const existe = await this.obtenerPorId(id);

        const consorcioId = datos.consorcio_id ?? existe.consorcio_id;
        const unidadId = datos.unidad_funcional_id === undefined
            ? existe.unidad_funcional_id : datos.unidad_funcional_id;
        await this.validarVinculos(consorcioId, unidadId);

        const nuevoReclamo = new Reclamos({
            id: existe.id,
            titulo: datos.titulo ?? existe.titulo,
            descripcion: datos.descripcion ?? existe.descripcion,
            estado: datos.estado ?? existe.estado,
            fecha_creacion: existe.fecha_creacion,
            consorcio_id: consorcioId,
            unidad_funcional_id: unidadId,
            presupuesto_id: datos.presupuesto_id === undefined ? existe.presupuesto_id : datos.presupuesto_id,
            tipo_reclamo: datos.tipo_reclamo ?? existe.tipo_reclamo
        })

        const actualizado = await this.repository.update(nuevoReclamo);
        
        if (!actualizado) {
            throw new AppError(404, "RECLAMO_NOT_FOUND", "No se encontró el reclamo");
        }

        return actualizado
    }

    async eliminar(id: number): Promise<Reclamos> {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
        }

        const eliminado = await this.repository.delete(id);

        if (!eliminado) {
            throw new AppError(404, "NOT_FOUND", "Reclamo no encontrado");
        }

        return eliminado;
    }

    private async validarVinculos(consorcioId: number, unidadId?: number | null): Promise<void> {
        if (await this.consorcios.findById(consorcioId) === null) {
            throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
        }
        if (unidadId !== undefined && unidadId !== null) {
            const unidad = await this.unidades.findById(unidadId);
            if (unidad === null) throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
            if (unidad.consorcio_id !== consorcioId) {
                throw new AppError(400, "INVALID_RELATION", "La unidad funcional no pertenece al consorcio indicado");
            }
        }
    }
}

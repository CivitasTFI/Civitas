import { Reclamos } from "../models/reclamo.model";
import type { ReclamosQuery, ReclamosRepository } from "../repositories/reclamo.repository";
import type { UnidadFuncionalRepository } from "../repositories/unidad-funcional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";
import { ActualizarReclamoInput, CrearReclamoInput } from "../validators/reclamo.schema";

export class ReclamoService {
    
    constructor(
        private repository: ReclamosRepository,
        private unidades: Pick<UnidadFuncionalRepository, "findById">,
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
    
    async crear(nuevoReclamo: CrearReclamoInput): Promise<Reclamos>{
        
        await this.validarUnidad(nuevoReclamo.unidad_funcional_id);
        return this.repository.save(nuevoReclamo);
    }

    async actualizar(id: number, datos: ActualizarReclamoInput): Promise<Reclamos>{
        
        const existe = await this.obtenerPorId(id);

        if (datos.unidad_funcional_id !== undefined) {
            await this.validarUnidad(datos.unidad_funcional_id);
        }

        const nuevoReclamo = new Reclamos({
            id: existe.id,
            titulo: datos.titulo ?? existe.titulo,
            descripcion: datos.descripcion ?? existe.descripcion,
            estado: datos.estado ?? existe.estado,
            fecha_creacion: existe.fecha_creacion,
            unidad_funcional_id: datos.unidad_funcional_id ?? existe.unidad_funcional_id,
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

    private async validarUnidad(id: number): Promise<void> {
        if (await this.unidades.findById(id) === null) {
            throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
        }
    }
}

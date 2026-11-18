import { Reclamos } from "../models/reclamos.model";
import type { ReclamosQuery, ReclamosRepository } from "../repositories/reclamo.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class ReclamoService {
    
    constructor(private repository: ReclamosRepository) {}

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
}
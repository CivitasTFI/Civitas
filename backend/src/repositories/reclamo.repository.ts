import type { Reclamos } from "../models/reclamo.model";
import type {Reclamo as ReclamoData} from "../types/entities/reclamo.types";
import type { PaginatedResponse } from "../types/pagination.types";

export type CrearReclamoData = Omit<ReclamoData, "id" | "fecha_creacion">;
export type ActualizarReclamoData = Partial<CrearReclamoData>;

export interface ReclamosQuery {
    page?: number,
    limit?: number,
    sortBy?: "id"  | "unidad_funcional_id";
    order?: "asc" | "desc";
    titulo?: string;
    estado?: ReclamoData ["estado"];
    fecha_desde?: Date;
    fecha_hasta?: Date;
    unidad_funcional_id?: number;
    consorcio_id?: number;
    tipo_reclamo?: ReclamoData["tipo_reclamo"];
}

export interface ReclamosRepository {
    findAll(query?: ReclamosQuery): Promise<PaginatedResponse<Reclamos>>;
    findById(id: number): Promise<Reclamos | null>;
    save(data: CrearReclamoData): Promise<Reclamos>;
    update(reclamo: Reclamos): Promise<Reclamos | null>;
    delete(id: number): Promise<Reclamos | null>;
}

import type { CrearResidenteDto, ActualizarResidenteDto } from "../dtos/residente.dto";
import type { Residente } from "../models/residente.model";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ResidenteListQuery } from "../types/residente-list-query.types";

export interface ResidenteRepository {
  findAll(query?: Partial<ResidenteListQuery>): Promise<PaginatedResponse<Residente>>;
  findById(id: number): Promise<Residente | null>;
  save(data: CrearResidenteDto): Promise<Residente>;
  update(id: number, data: ActualizarResidenteDto): Promise<Residente | null>;
  delete(id: number): Promise<boolean>;
}
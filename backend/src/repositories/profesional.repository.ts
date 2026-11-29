import type { Profesional } from "../models/profesional.model";
import type { PaginatedResponse } from "../types/pagination.types";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import type {
  ActualizarProfesionalInput,
  CrearProfesionalInput,
  ReemplazarProfesionalInput,
} from "../validators/profesional.schema";

export interface ProfesionalRepository {
  findById(id: number): Promise<Profesional | null>;
  findAll(query: ProfesionalListQuery): Promise<PaginatedResponse<Profesional>>;
  save(data: CrearProfesionalInput): Promise<Profesional>;
  replace(id: number, data: ReemplazarProfesionalInput): Promise<Profesional | null>;
  update(id: number, data: ActualizarProfesionalInput): Promise<Profesional | null>;
  delete(id: number): Promise<boolean>;
}

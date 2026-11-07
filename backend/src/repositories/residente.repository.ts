import type { CrearResidenteDto, ActualizarResidenteDto } from "../dtos/residente.dto";
import type { Residente } from "../models/residente.model";

export interface ResidenteRepository {
  findAll(): Promise<Residente[]>;
  findById(id: number): Promise<Residente | null>;
  save(data: CrearResidenteDto): Promise<Residente>;
  update(id: number, data: ActualizarResidenteDto): Promise<Residente | null>;
  delete(id: number): Promise<boolean>;
}

import { CreateResidenteDTO, UpdateResidenteDTO } from '../dtos/residente.dto';
import { Residente } from '../models/Residente';

export interface ResidenteRepository {
  getAll(): Promise<Residente[]>;
  getById(id: number): Promise<Residente | null>;
  create(data: CreateResidenteDTO): Promise<Residente>;
  update(id: number, data: UpdateResidenteDTO): Promise<Residente | null>;
  delete(id: number): Promise<boolean>;
}


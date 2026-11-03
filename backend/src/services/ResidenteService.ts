import { ResidenteRepository } from '../repositories/ResidenteRepository';
import { Residente } from '../models/Residente';
import { CreateResidenteDTO, UpdateResidenteDTO } from '../dtos/residente.dto';

export class ResidenteService {
  constructor(private residenteRepository: ResidenteRepository) {}

  async obtenerTodos(): Promise<Residente[]> {
    return await this.residenteRepository.getAll();
  }

  async obtenerPorId(id: number): Promise<Residente | null> {
    if (id <= 0) {
      throw new Error('El ID de residente provisto no es válido.');
    }
    return await this.residenteRepository.getById(id);
  }
async crear(dto: CreateResidenteDTO): Promise<Residente> {
    if (!dto.nombre || !dto.apellido || !dto.dni || !dto.email) {
      throw new Error('Los campos nombre, apellido, DNI y email son obligatorios.');
    }
    return await this.residenteRepository.create(dto);
  }

  async actualizar(id: number, dto: UpdateResidenteDTO): Promise<Residente | null> {
    if (id <= 0) throw new Error('El ID provisto no es válido.');
    return await this.residenteRepository.update(id, dto);
  }

  async eliminar(id: number): Promise<boolean> {
    if (id <= 0) throw new Error('El ID provisto no es válido.');
    return await this.residenteRepository.delete(id);
  }
  
}
// src/repositories/ResidenteMockRepository.ts
import { ResidenteRepository } from './ResidenteRepository';
import { Residente } from '../models/Residente';
import { CreateResidenteDTO, UpdateResidenteDTO } from '../dtos/residente.dto';

export class ResidenteMockRepository implements ResidenteRepository {
  private residentesMock: Residente[] = [
    new Residente(1, 'Agustín', 'Tristap', '42888999', 'agus.trip@civitas.com', '2914123456'),
    new Residente(2, 'Matías', 'González', '40111222', 'matias@civitas.com', '2914987654'),
    new Residente(3, 'Sofía', 'Martínez', '41555666', 'sofia@civitas.com', '2914555444'),
  ];
  private nextId = 4;

  async getAll(): Promise<Residente[]> {
    return new Promise((resolve) => setTimeout(() => resolve(this.residentesMock), 100));
  }

  async getById(id: number): Promise<Residente | null> {
    return new Promise((resolve) => {
      const residente = this.residentesMock.find((r) => r.Id === id);
      setTimeout(() => resolve(residente || null), 100);
    });
  }

  async create(data: CreateResidenteDTO): Promise<Residente> {
    return new Promise((resolve) => {
      const nuevoResidente = new Residente(
        this.nextId++,
        data.nombre,
        data.apellido,
        data.dni,
        data.email,
        data.telefono
      );
      this.residentesMock.push(nuevoResidente);
      setTimeout(() => resolve(nuevoResidente), 100);
    });
  }

  async update(id: number, data: UpdateResidenteDTO): Promise<Residente | null> {
    return new Promise((resolve) => {
      const index = this.residentesMock.findIndex((r) => r.Id === id);
      if (index === -1) {
        setTimeout(() => resolve(null), 100);
        return;
      }

      const actual = this.residentesMock[index];
      const actualizado = new Residente(
        actual.Id,
        data.nombre ?? actual.toJSON().nombre,
        data.apellido ?? actual.toJSON().apellido,
        data.dni ?? actual.toJSON().dni,
        data.email ?? actual.toJSON().email,
        data.telefono ?? actual.toJSON().telefono
      );

      this.residentesMock[index] = actualizado;
      setTimeout(() => resolve(actualizado), 100);
    });
  }

  async delete(id: number): Promise<boolean> {
    return new Promise((resolve) => {
      const index = this.residentesMock.findIndex((r) => r.Id === id);
      if (index === -1) {
        setTimeout(() => resolve(false), 100);
        return;
      }
      this.residentesMock.splice(index, 1);
      setTimeout(() => resolve(true), 100);
    });
  }
}
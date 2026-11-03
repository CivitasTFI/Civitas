export interface CreateResidenteDTO {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono?: string;
}

export type UpdateResidenteDTO = Partial<CreateResidenteDTO>;
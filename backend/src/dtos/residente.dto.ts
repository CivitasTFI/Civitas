export interface CrearResidenteDto {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono?: string;
}

export type ActualizarResidenteDto = Partial<CrearResidenteDto>;

import type { Paginated } from "./api.types";

/** Respuesta GET / POST / PUT de `/api/residentes`. */
export interface Residente {
  personaId: number;
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono: string;
  nombreCompleto: string;
}

export interface CrearResidenteInput {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono?: string;
}

export type ActualizarResidenteInput = Partial<CrearResidenteInput>;

export interface ResidentesQuery {
  page?: number;
  limit?: number;
  nombre?: string;
  apellido?: string;
  dni?: string;
  order?: "asc" | "desc";
}

export type ResidentesPaginados = Paginated<Residente>;

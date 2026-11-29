import type { Paginated } from "./api.types";

/** Forma JSON de `GET /api/profesionales` y `GET /api/profesionales/:id`. */
export interface Profesional {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono: string;
  matricula: string;
  especialidad: string;
}

export interface ProfesionalesQuery {
  page?: number;
  limit?: number;
  sortBy?: "id";
  order?: "asc" | "desc";
  nombre?: string;
  apellido?: string;
  especialidad?: string;
  matricula?: string;
}

export type ProfesionalesPaginados = Paginated<Profesional>;

/** Cuerpo de POST y PUT /api/profesionales. */
export interface DatosProfesional {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono?: string;
  matricula: string;
  especialidad: string;
}

export type ActualizarProfesional = Partial<DatosProfesional>;

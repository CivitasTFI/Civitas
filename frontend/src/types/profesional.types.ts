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
}

export type ProfesionalesPaginados = Paginated<Profesional>;

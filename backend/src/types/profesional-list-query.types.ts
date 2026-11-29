/** Parámetros validados por el controlador antes de consultar el repositorio. */
export interface ProfesionalListQuery {
  page: number;
  limit: number;
  sortBy?: "id";
  order?: "asc" | "desc";
  nombre?: string;
  apellido?: string;
  especialidad?: string;
  matricula?: string;
}
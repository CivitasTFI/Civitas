export type ResidenteOrder = "asc" | "desc";

export interface ResidenteListQuery {
  page: number;
  limit: number;
  nombre?: string;
  apellido?: string;
  dni?: string;
  order: ResidenteOrder;
}
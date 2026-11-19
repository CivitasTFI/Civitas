import type { Paginated } from "./api.types";

export interface Consorcio {
  id: number;
  nombre: string;
  calle: string;
  numero: number;
  ciudad: string;
}

export type DatosConsorcio = Omit<Consorcio, "id">;
export type ActualizarConsorcioInput = Partial<DatosConsorcio>;

export interface ConsorciosQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "numero";
  order?: "asc" | "desc";
  nombre?: string;
  calle?: string;
  ciudad?: string;
}

export type ConsorciosPaginados = Paginated<Consorcio>;

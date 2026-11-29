import type { Consorcio } from "../models/consorcio.model";
import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";
import type { PaginatedResponse } from "../types/pagination.types";

export type CrearConsorcioData = Omit<ConsorcioData, "id">;
export type ActualizarConsorcioData = Partial<CrearConsorcioData>;

export interface ConsorcioQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "numero";
  order?: "asc" | "desc";
  nombre?: string;
  calle?: string;
  ciudad?: string;
}

export interface ConsorcioRepository {
  findById(id: number): Promise<Consorcio | null>;
  findAll(query?: ConsorcioQuery): Promise<PaginatedResponse<Consorcio>>;
  save(data: CrearConsorcioData): Promise<Consorcio>;
  update(id: number, data: ActualizarConsorcioData): Promise<Consorcio | null>;
  delete(id: number): Promise<boolean>;
}

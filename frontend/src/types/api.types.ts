/** Metadatos de paginación (backend `PaginationMeta`). */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface HealthStatus {
  status: string;
}

export interface DeleteMessage {
  message: string;
}

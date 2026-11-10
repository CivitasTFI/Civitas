export interface UnidadFuncional {
  id: number;
  piso_dpto: string;
  consorcio_id: number;
}

export type DatosUnidadFuncional = Omit<UnidadFuncional, "id">;

export interface UnidadesQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "consorcio_id";
  order?: "asc" | "desc";
  consorcio_id?: number;
  piso_dpto?: string;
}

export interface UnidadesPaginadas {
  data: UnidadFuncional[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

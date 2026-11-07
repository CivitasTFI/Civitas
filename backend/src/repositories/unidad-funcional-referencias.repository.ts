export interface VinculosUnidadFuncional {
  residentes: boolean;
  reclamos: boolean;
}

export interface UnidadFuncionalReferenciasRepository {
  existeConsorcio(id: number): Promise<boolean>;
  obtenerVinculos(id: number): Promise<VinculosUnidadFuncional>;
}

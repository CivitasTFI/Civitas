export interface VinculosUnidadFuncional {
  residentes: boolean;
  reclamos: boolean;
}

export interface IUnidadFuncionalReferenciasRepository {
  existeConsorcio(id: number): Promise<boolean>;
  obtenerVinculos(id: number): Promise<VinculosUnidadFuncional>;
}

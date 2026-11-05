export interface IUnidadFuncionalReferenciasRepository {
  existeConsorcio(id: number): Promise<boolean>;
}

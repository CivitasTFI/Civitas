import type { UnidadFuncional } from "../models/UnidadFuncional";

export interface IUnidadFuncionalRepository {
  findById(id: number): Promise<UnidadFuncional | null>;
}

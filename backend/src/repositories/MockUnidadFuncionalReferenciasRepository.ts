import consorcios from "../mocks/consorcio.json";
import reclamos from "../mocks/reclamo.json";
import residentesUnidades from "../mocks/residentes-unidades.json";
import { findMockByKey } from "../utils/mock-pagination";
import type {
  IUnidadFuncionalReferenciasRepository,
  VinculosUnidadFuncional,
} from "./IUnidadFuncionalReferenciasRepository";

export class MockUnidadFuncionalReferenciasRepository implements IUnidadFuncionalReferenciasRepository {
  async existeConsorcio(id: number): Promise<boolean> {
    return findMockByKey(consorcios, "id", id) !== undefined;
  }

  async obtenerVinculos(id: number): Promise<VinculosUnidadFuncional> {
    return {
      residentes: residentesUnidades.some((vinculo) => vinculo.unidad_funcional_id === id),
      reclamos: reclamos.some((reclamo) => reclamo.unidad_funcional_id === id),
    };
  }
}

import consorcios from "../mocks/consorcio.json";
import residentesUnidades from "../mocks/residentes-unidades.json";
import { findMockByKey } from "../utils/mock-pagination";
import type { ReclamosRepository } from "./reclamo.repository";
import type {
  UnidadFuncionalReferenciasRepository,
  VinculosUnidadFuncional,
} from "./unidad-funcional-referencias.repository";

export class MockUnidadFuncionalReferenciasRepository implements UnidadFuncionalReferenciasRepository {
  constructor(private readonly reclamos: Pick<ReclamosRepository, "findAll">) {}

  async existeConsorcio(id: number): Promise<boolean> {
    return findMockByKey(consorcios, "id", id) !== undefined;
  }

  async obtenerVinculos(id: number): Promise<VinculosUnidadFuncional> {
    const { meta } = await this.reclamos.findAll({ unidad_funcional_id: id, page: 1, limit: 1 });
    return {
      residentes: residentesUnidades.some((vinculo) => vinculo.unidad_funcional_id === id),
      reclamos: meta.total > 0,
    };
  }
}

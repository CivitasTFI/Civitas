import consorcios from "../mocks/consorcio.json";
import { findMockByKey } from "../utils/mockPagination";
import type { IUnidadFuncionalReferenciasRepository } from "./IUnidadFuncionalReferenciasRepository";

export class MockUnidadFuncionalReferenciasRepository implements IUnidadFuncionalReferenciasRepository {
  async existeConsorcio(id: number): Promise<boolean> {
    return findMockByKey(consorcios, "id", id) !== undefined;
  }
}

import unidades from "../mocks/unidad-funcional.json";
import { UnidadFuncional } from "../models/UnidadFuncional";
import { findMockByKey } from "../utils/mockPagination";
import type { IUnidadFuncionalRepository } from "./IUnidadFuncionalRepository";

export class MockUnidadFuncionalRepository implements IUnidadFuncionalRepository {
  private readonly items: UnidadFuncional[] = unidades.map(
    (datos) => new UnidadFuncional(datos)
  );

  async findById(id: number): Promise<UnidadFuncional | null> {
    return findMockByKey(this.items, "id", id) ?? null;
  }
}

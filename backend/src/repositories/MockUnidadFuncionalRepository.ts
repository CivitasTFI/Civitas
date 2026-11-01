import unidades from "../mocks/unidad-funcional.json";
import { UnidadFuncional } from "../models/UnidadFuncional";
import type { PaginatedResponse } from "../types/pagination.types";
import { findMockByKey, paginateMock } from "../utils/mockPagination";
import type {
  IUnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "./IUnidadFuncionalRepository";

export class MockUnidadFuncionalRepository implements IUnidadFuncionalRepository {
  private readonly items: UnidadFuncional[] = unidades.map(
    (datos) => new UnidadFuncional(datos)
  );

  async findAll({
    page = 1,
    limit = 10,
    sortBy = "id",
    order = "asc",
  }: UnidadFuncionalQuery = {}): Promise<PaginatedResponse<UnidadFuncional>> {
    return paginateMock(this.items, sortBy, page, limit, order);
  }

  async findById(id: number): Promise<UnidadFuncional | null> {
    return findMockByKey(this.items, "id", id) ?? null;
  }
}

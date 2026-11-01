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
    consorcio_id,
    piso_dpto = "",
  }: UnidadFuncionalQuery = {}): Promise<PaginatedResponse<UnidadFuncional>> {
    const busqueda = piso_dpto.trim().toLowerCase();
    const filtrados = this.items.filter(
      (unidad) =>
        (consorcio_id === undefined || unidad.consorcio_id === consorcio_id) &&
        unidad.piso_dpto.toLowerCase().includes(busqueda)
    );

    return paginateMock(filtrados, sortBy, page, limit, order);
  }

  async findById(id: number): Promise<UnidadFuncional | null> {
    return findMockByKey(this.items, "id", id) ?? null;
  }
}

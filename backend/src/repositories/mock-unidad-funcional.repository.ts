import unidades from "../mocks/unidad-funcional.json";
import { UnidadFuncional } from "../models/unidad-funcional.model";
import type { PaginatedResponse } from "../types/pagination.types";
import { findMockByKey, paginateMock } from "../utils/mock-pagination";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "./unidad-funcional.repository";

export class MockUnidadFuncionalRepository implements UnidadFuncionalRepository {
  private readonly items: UnidadFuncional[] = unidades.map(
    (datos) => new UnidadFuncional(datos)
  );
  private ultimoId = Math.max(0, ...this.items.map((unidad) => unidad.id));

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

  async nextId(): Promise<number> {
    if (this.ultimoId === Number.MAX_SAFE_INTEGER) {
      throw new Error("No hay IDs seguros disponibles para nuevas unidades funcionales");
    }

    this.ultimoId += 1;
    return this.ultimoId;
  }

  async save(unidad: UnidadFuncional): Promise<UnidadFuncional> {
    if (findMockByKey(this.items, "id", unidad.id)) {
      throw new Error("El ID de la unidad funcional ya existe");
    }

    this.items.push(unidad);
    this.ultimoId = Math.max(this.ultimoId, unidad.id);
    return unidad;
  }

  async update(unidad: UnidadFuncional): Promise<UnidadFuncional | null> {
    const indice = this.items.findIndex((item) => item.id === unidad.id);
    if (indice === -1) return null;

    this.items[indice] = unidad;
    return unidad;
  }

  async delete(id: number): Promise<UnidadFuncional | null> {
    const indice = this.items.findIndex((unidad) => unidad.id === id);
    if (indice === -1) return null;

    const [eliminada] = this.items.splice(indice, 1);
    return eliminada;
  }
}

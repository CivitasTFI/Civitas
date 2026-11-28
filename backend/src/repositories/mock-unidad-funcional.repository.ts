import unidades from "../mocks/unidad-funcional.json";
import { UnidadFuncional } from "../models/unidad-funcional.model";
import type { PaginatedResponse } from "../types/pagination.types";
import { findMockByKey, paginateMock } from "../utils/mock-pagination";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
  CrearUnidadData,
  ActualizarUnidadData,
} from "./unidad-funcional.repository";

export class MockUnidadFuncionalRepository implements UnidadFuncionalRepository {
  private readonly items: UnidadFuncional[] = [];
  private ultimoId = Math.max(0, ...this.items.map((unidad) => unidad.id));

  constructor() {
    this.reset();
  }

  reset(): void {
    this.items.length = 0;
    this.items.push(...unidades.map((datos) => new UnidadFuncional(datos)));
    this.ultimoId = Math.max(0, ...this.items.map((unidad) => unidad.id));
  }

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

  async save(data: CrearUnidadData): Promise<UnidadFuncional> {
    if (this.ultimoId === Number.MAX_SAFE_INTEGER) {
      throw new Error("No hay IDs seguros disponibles para nuevas unidades funcionales");
    }

    this.ultimoId += 1;
    const unidad = new UnidadFuncional({
      id: this.ultimoId,
      piso_dpto: data.piso_dpto,
      consorcio_id: data.consorcio_id,
    });

    this.items.push(unidad);
    return unidad;
  }

  async update(id: number, cambios: ActualizarUnidadData): Promise<UnidadFuncional | null> {
    const indice = this.items.findIndex((item) => item.id === id);
    if (indice === -1) return null;

    const existente = this.items[indice];
    const actualizada = new UnidadFuncional({
      id: existente.id,
      piso_dpto: cambios.piso_dpto ?? existente.piso_dpto,
      consorcio_id: cambios.consorcio_id ?? existente.consorcio_id,
    });

    this.items[indice] = actualizada;
    return actualizada;
  }

  async delete(id: number): Promise<UnidadFuncional | null> {
    const indice = this.items.findIndex((unidad) => unidad.id === id);
    if (indice === -1) return null;

    const [eliminada] = this.items.splice(indice, 1);
    return eliminada;
  }
}

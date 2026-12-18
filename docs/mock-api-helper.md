# Helper de la tarea Mock API

El backend del prototipo consulta fixtures JSON en memoria. Cada entidad usa un repositorio mock para filtrar, paginar y buscar registros. El helper compartido evita repetir el corte de páginas y el cálculo de metadatos.

## Responsabilidades

| Capa | Responsabilidad |
| --- | --- |
| Controlador | Lee y valida los parámetros HTTP; convierte el ID y los parámetros numéricos. |
| Servicio | Coordina la consulta y genera un error de entidad inexistente cuando corresponde. |
| Repositorio mock | Carga los fixtures, aplica filtros y llama al helper con datos y parámetros ya preparados. |
| Helper | Ordena por una clave numérica, pagina, calcula los metadatos y permite buscar por una clave. |

El helper devuelve datos; el controlador construye la respuesta HTTP con `successResponse`. Los errores pasan al middleware `errorHandler`, que usa `errorResponse`. No se consulta ni se modifica la base de datos.

## Funciones disponibles

La implementación está en [mock-pagination.ts](../backend/src/utils/mock-pagination.ts). El contrato paginado se define en [pagination.types.ts](../backend/src/types/pagination.types.ts).

- `paginateMock(data, key, page, limit, sort)`: ordena por una clave numérica y devuelve `data` y `meta` con `page`, `limit`, `total` y `totalPages`. Trabaja con una copia del array. Con un listado vacío, `totalPages` vale `0`.
- `findMockByKey(data, key, value)`: busca con igualdad estricta y devuelve el registro o `undefined`. Para buscar un ID numérico, el valor debe llegar convertido a número.

La consulta no se pasa como un objeto único a `paginateMock`: el repositorio entrega los argumentos por separado. Los filtros se aplican antes de paginar y la validación de parámetros queda a cargo del controlador.

```typescript
import { PaginatedResponse } from "../types/pagination.types";

export function paginateMock<T, K extends keyof T>(
  data: T[],
  key: K,
  page: number,
  limit: number,
  sort: 'asc' | 'desc' = 'asc',
): PaginatedResponse<T> {
  const sortedData = [...data].sort((a, b) => {
    if (sort === 'asc') {
      return (a[key] as number) - (b[key] as number);
    } else {
      return (b[key] as number) - (a[key] as number);
    }
  });
  const startIndex = (page - 1) * limit;
  const paginatedData = sortedData.slice(startIndex, startIndex + limit);
  return {
    data: paginatedData,
    meta: {
      page,
      limit,
      total: sortedData.length,
      totalPages: Math.ceil(sortedData.length / limit),
    },
  };
}

export function findMockByKey<T, K extends keyof T>(
  data: T[],
  key: K,
  value: T[K],
): T | undefined {
  return data.find((item) => item[key] === value);
}
```

## Ejemplo actual: Unidades Funcionales

Los siguientes ejemplos corresponden a la implementación existente de Unidades y sirven de referencia para las demás entidades. Los archivos del backend usan minúsculas con guiones y un sufijo de responsabilidad; las clases e interfaces mantienen PascalCase. Ver [convenciones de nombres](../CONTRIBUTING.md#convenciones-de-nombres).

### Repositorio mock

[MockUnidadFuncionalRepository](../backend/src/repositories/mock-unidad-funcional.repository.ts) implementa el contrato [UnidadFuncionalRepository](../backend/src/repositories/unidad-funcional.repository.ts). Inicializa los registros desde el fixture, resuelve consultas filtradas y paginadas con el helper compartido y gestiona las escrituras en memoria.

```typescript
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
```

### Servicio

[UnidadFuncionalService](../backend/src/services/unidad-funcional.service.ts) recibe el contrato del repositorio por constructor. La consulta por ID genera un `AppError` con estado `404` cuando el repositorio devuelve `null`.

```typescript
import type { UnidadFuncional } from "../models/unidad-funcional.model";
import type {
  UnidadFuncionalRepository,
  UnidadFuncionalQuery,
} from "../repositories/unidad-funcional.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class UnidadFuncionalService {
  constructor(private repository: UnidadFuncionalRepository) {}

  async obtenerTodos(
    query?: UnidadFuncionalQuery
  ): Promise<PaginatedResponse<UnidadFuncional>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<UnidadFuncional> {
    const unidad = await this.repository.findById(id);

    if (unidad === null) {
      throw new AppError(404, "NOT_FOUND", "Unidad funcional no encontrada");
    }

    return unidad;
  }
}
```

### Controlador y respuesta HTTP

[UnidadFuncionalController](../backend/src/controllers/unidad-funcional.controller.ts) valida la consulta, llama al servicio y responde con el formato unificado de [http-response.ts](../backend/src/utils/http-response.ts):

```typescript
import { successResponse } from "../utils/http-response";

// Dentro de listar, después de validar y preparar los parámetros:
const resultado = await this.service.obtenerTodos(query);
res.status(200).json(successResponse(resultado));
```

Las consultas y respuestas completas están documentadas en la [guía del backend](backend.md). La separación entre capas se explica en la [guía de arquitectura](arquitectura-backend.md).

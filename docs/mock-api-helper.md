# Alcance y Guía Técnica: Helper de la tarea "Mock API"

Documento de consulta basado en los requerimientos del prototipo (*Prototipo_V1.1.pdf*) y las tarjetas del Sprint 1 del proyecto Civitas.

---

## 1. La Pregunta Central

> *¿El helper que pide la tarea Mock API solo es algo para que en vez de devolver un JSON todo feo devuelva `{ data: {...}, meta: {...} }`? ¿O algo más?*

**Respuesta directa:** **No, hace algo más.** No se trata únicamente de envolver datos en un molde estático. Su función principal es resolver la **lógica de paginación y búsqueda en memoria** sobre los archivos JSON para que los endpoints `GET` de las 5 entidades funcionen de verdad sin usar base de datos.

---

## 2. ¿Qué debe resolver exactamente el helper?

De acuerdo con la consigna de la cátedra (*Prototipo_V1.1*, pág. 2) y los criterios de aceptación de la tarjeta **Mock API** (Sprint 1):

| Responsabilidad | Qué hace | Por qué es necesario |
| :--- | :--- | :--- |
| **Corte de datos (Paginación)** | Aplica `.slice((page - 1) * limit, page * limit)` sobre el array de datos del JSON. | Si el frontend solicita `?page=2&limit=5`, debe recibir únicamente esos 5 registros y no la lista completa. |
| **Cálculo de `meta`** | Calcula dinámicamente `total` (longitud total del array), `page`, `limit` y `totalPages`. | El componente de tabla y paginado del frontend necesita estos números para armar los botones de navegación y mostrar el total de registros. |
| **Búsqueda por ID** | Busca el registro en el array por `id` (`items.find(i => i.id === id)`). | Permite resolver el endpoint individual `GET /:id` y disparar un error `404` estandarizado si el ID no existe. |
| **Filtros y ordenamiento** | Procesa parámetros opcionales como `sortBy`, `order` o búsquedas por texto. | La consigna exige contemplar búsquedas del tipo `/api/v1/entidad?page=1&limit=10&sortBy=id&order=desc`. |
| **Estandarización HTTP** | Se acopla a `successResponse` definido en `httpResponse.ts`. | Asegura que todas las respuestas de la API compartan la misma estructura (`success: true`, etc.). |

---

## 3. Beneficio para el equipo

Si este helper está bien implementado, **Federico, Homero, Martín, Matías y Nicolás** no tienen que programar a mano la lógica de corte de arrays ni el cálculo de páginas en sus respectivas tareas de API (`Consorcios`, `Unidades`, `Residentes`, `Profesionales`, `Reclamos`).

Cada integrante solo necesita importar los datos del JSON de su entidad y pasarle la consulta al helper.

---

## 4. Ejemplo de Implementación de Referencia

### Helper de Paginación (`src/utils/mockPagination.ts`)

```typescript
export interface PaginationQuery {
  page?: string | number;
  limit?: string | number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function paginateMock<T>(items: T[], query: PaginationQuery): PaginatedResult<T> {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 10);
  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 1;

  let result = [...items];

  // Ordenamiento opcional
  if (query.sortBy) {
    const key = query.sortBy as keyof T;
    const isDesc = query.order === 'desc';
    result.sort((a, b) => {
      if (a[key] < b[key]) return isDesc ? 1 : -1;
      if (a[key] > b[key]) return isDesc ? -1 : 1;
      return 0;
    });
  }

  // Recorte de paginación
  const startIndex = (page - 1) * limit;
  const paginatedData = result.slice(startIndex, startIndex + limit);

  return {
    data: paginatedData,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

export function findMockById<T extends { id: string | number }>(items: T[], id: string | number): T | undefined {
  return items.find(item => String(item.id) === String(id));
}
```

---

### Cómo se integra con la Arquitectura Limpia (en el Repositorio Mock)

Siguiendo la [Guía de Arquitectura del Backend](./arquitectura-backend.md), el helper y los datos JSON **se consumen dentro del Repositorio Mock**, no directamente en el controlador:

#### 1. En el Repositorio (`src/repositories/MockConsorcioRepository.ts`):
```typescript
import consorciosData from '../mocks/consorcios.json';
import { paginateMock, findMockById, PaginationQuery, PaginatedResult } from '../utils/mockPagination';
import { Consorcio } from '../models/Consorcio';
import { IConsorcioRepository } from './IConsorcioRepository';

export class MockConsorcioRepository implements IConsorcioRepository {
  private items: Consorcio[] = consorciosData.map(c => new Consorcio(c));

  async findAll(query: PaginationQuery): Promise<PaginatedResult<Consorcio>> {
    return paginateMock(this.items, query);
  }

  async findById(id: string): Promise<Consorcio | null> {
    const found = findMockById(this.items, id);
    return found || null;
  }
}
```

#### 2. En el Servicio (`src/services/ConsorcioService.ts`):
```typescript
import { IConsorcioRepository } from '../repositories/IConsorcioRepository';
import { PaginationQuery } from '../utils/mockPagination';

export class ConsorcioService {
  constructor(private repo: IConsorcioRepository) {}

  async obtenerTodos(query: PaginationQuery) {
    return await this.repo.findAll(query);
  }

  async obtenerPorId(id: string) {
    const consorcio = await this.repo.findById(id);
    if (!consorcio) throw new Error("Consorcio no encontrado");
    return consorcio;
  }
}
```

#### 3. En el Controlador (`src/controllers/ConsorcioController.ts`):
```typescript
import { Request, Response, NextFunction } from 'express';
import { ConsorcioService } from '../services/ConsorcioService';
import { httpResponse } from '../utils/httpResponse';

export class ConsorcioController {
  constructor(private service: ConsorcioService) {}

  listar = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await this.service.obtenerTodos(req.query);
      httpResponse.ok(res, resultado);
    } catch (error) {
      next(error);
    }
  };
}
```


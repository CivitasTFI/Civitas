# Backend de Civitas

## Requisitos

- Node.js
- pnpm

## Desarrollo

Desde la raíz del repositorio:

```bash
pnpm --filter @civitas/backend dev
```

El servidor queda disponible en `http://localhost:3000`.

## Verificación de salud

```text
GET http://localhost:3000/health
```

La respuesta exitosa tiene estado HTTP `200` y devuelve un objeto JSON con el estado del servidor.

## Build y ejecución

```bash
pnpm --filter @civitas/backend build
pnpm --filter @civitas/backend start
```

La estructura inicial separa rutas, controladores, servicios, repositorios, modelos, middlewares, tipos y utilidades dentro de `src`.

## Arquitectura y Guía de Desarrollo

Para consultar la especificación completa del patrón arquitectónico, el flujo de datos, la separación de responsabilidades (SRP) y los ejemplos paso a paso para cada integrante del equipo, consultar la [Guía de Arquitectura del Backend](./arquitectura-backend.md).

## Contrato de lectura de Unidades Funcionales

Esta sección define el contrato para la implementación de `feature/unidades-api`. Los endpoints descriptos todavía no están implementados en este paso de preparación.

### Entidad y arquitectura

La representación de una unidad funcional conserva los campos de los fixtures y del tipo existente en `src/types/entities/unidad-funcional.types.ts`:

```json
{
  "id": 1,
  "piso_dpto": "3° A",
  "consorcio_id": 1
}
```

`id` y `consorcio_id` son números enteros positivos. `piso_dpto` es un texto obligatorio de hasta 20 caracteres que no puede contener solo espacios. El nombre `piso_dpto` se mantiene también en el [diccionario del ER](./diagram_docs.md), sin agregar un alias `piso_depto`. Las relaciones con residentes y consorcios no se expanden en estas respuestas.

Los archivos previstos dentro de `backend/src/` son:

| Archivo | Responsabilidad |
| --- | --- |
| `models/UnidadFuncional.ts` | Modelo de dominio puro, con sus atributos y validaciones básicas. |
| `repositories/IUnidadFuncionalRepository.ts` | Contrato asíncrono de listado y búsqueda por ID, sin dependencias de Express. |
| `repositories/MockUnidadFuncionalRepository.ts` | Lectura de `mocks/unidad-funcional.json`, filtros en memoria y uso de `paginateMock` y `findMockByKey`. |
| `services/UnidadFuncionalService.ts` | Casos de uso de consulta y error de entidad inexistente, con el repositorio recibido por constructor. |
| `controllers/UnidadFuncionalController.ts` | Conversión y validación de parámetros HTTP, llamada al servicio y respuesta unificada. |
| `routes/unidad.routes.ts` | Conexión de las dos rutas GET con el controlador y sus dependencias. |

El router se registrará en `src/routes/index.ts` bajo `/unidades`. El repositorio filtrará antes de paginar, sin modificar los fixtures ni el helper compartido. La consulta individual convertirá el ID de la URL a número antes de buscarlo, porque `findMockByKey` compara con igualdad estricta.

### Listado: `GET /unidades`

| Parámetro | Valor predeterminado | Comportamiento |
| --- | --- | --- |
| `page` | `1` | Número de página, entero positivo. |
| `limit` | `10` | Cantidad de registros por página, entero positivo. |
| `sortBy` | `id` | Campo de ordenamiento: `id` o `consorcio_id`. |
| `order` | `asc` | Dirección de ordenamiento: `asc` o `desc`. |
| `consorcio_id` | Sin filtro | Coincidencia exacta con el ID numérico de un consorcio. |
| `piso_dpto` | Sin filtro | Coincidencia parcial, sin distinguir mayúsculas y minúsculas; se quitan los espacios de los extremos de la búsqueda. Un valor vacío equivale a no filtrar. |

Los filtros se combinan: una unidad debe cumplir ambos cuando están presentes. Se filtra primero, se ordena después y finalmente se aplica el recorte de página. `meta.total` cuenta los registros filtrados antes del recorte. Una página posterior a la última devuelve un array vacío y conserva ese total; si no hay coincidencias, `total` y `totalPages` son `0`.

El helper actual ordena por comparación numérica. Por eso `piso_dpto` se admite como filtro, pero no como `sortBy`; soportar ordenamiento por texto requeriría una ampliación separada del helper. Los registros con el mismo valor de ordenamiento conservan su orden de origen.

Los parámetros numéricos deben contener únicamente dígitos y representar enteros seguros mayores que cero. Un valor inválido, un campo de ordenamiento no admitido, una dirección distinta de `asc`/`desc` o un parámetro reconocido repetido o estructurado devuelve `400` con código `INVALID_QUERY`. Solo se aplican los parámetros documentados; los demás se ignoran.

La respuesta mantiene el envoltorio actual de `successResponse`: el resultado paginado, con sus propiedades `data` y `meta`, queda dentro del `data` de la respuesta HTTP. No se agrega una segunda variante al helper compartido.

Ejemplo de `GET /unidades?page=1&limit=2&sortBy=id&order=asc` con los fixtures actuales, estado `200`:

```json
{
  "success": true,
  "data": {
    "data": [
      { "id": 1, "piso_dpto": "3° A", "consorcio_id": 1 },
      { "id": 2, "piso_dpto": "5° B", "consorcio_id": 1 }
    ],
    "meta": { "page": 1, "limit": 2, "total": 3, "totalPages": 2 }
  }
}
```

### Detalle: `GET /unidades/:id`

Un ID válido existente devuelve `200` con todos los campos de la entidad:

```json
{
  "success": true,
  "data": { "id": 1, "piso_dpto": "3° A", "consorcio_id": 1 }
}
```

El ID usa las mismas reglas numéricas del listado. Un ID inválido devuelve `400` con código `INVALID_ID`. Un ID válido que no existe devuelve `404` con este cuerpo:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Unidad funcional no encontrada"
  }
}
```

### Respuestas y pruebas

La implementación usará las funciones existentes `successResponse(data)` y `errorResponse(code, message, details?)`, junto al middleware `errorHandler`. Los errores se construirán con la firma real `new AppError(statusCode, code, message, details?)`. Los ejemplos generales de arquitectura que usan `httpResponse.ok` u otra firma de `AppError` deben adaptarse a estas utilidades.

Las pruebas se incorporarán paulatinamente en `backend/tests/`, fuera de `src/`, para no incluirlas en el build de producción. Vitest y Supertest ya están instalados; cada funcionalidad seguirá el ciclo RED, GREEN y refactor cuando corresponda.

Desde la raíz del repositorio, para ejecutar un archivo cuando se incorpore:

```bash
pnpm --filter @civitas/backend test tests/models/UnidadFuncional.test.ts
```

Para ejecutar la suite del backend y comprobar su compilación:

```bash
pnpm --filter @civitas/backend test
pnpm --filter @civitas/backend build
```

Este alcance comprende únicamente los dos endpoints GET con datos en memoria. Las escrituras, los validadores de alta y edición, la persistencia con Prisma y la integración de la interfaz se implementarán en sus respectivas tareas.

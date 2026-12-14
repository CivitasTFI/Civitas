# API de residentes

El módulo usa las capas de rutas, controlador, servicio, modelo y repositorio descritas en la [guía de arquitectura](arquitectura-backend.md). Funciona en memoria; no modifica los fixtures ni utiliza una base de datos.

## Archivos

- `src/models/persona.model.ts` y `src/models/residente.model.ts`: atributos, invariantes y serialización del residente.
- `src/dtos/residente.dto.ts`: contratos de creación y actualización.
- `src/types/residente-list-query.types.ts`: consulta de listado, filtros y orden.
- `src/validators/residente.schema.ts`: esquemas Zod de los cuerpos HTTP.
- `src/repositories/residente.repository.ts` y `src/repositories/mock-residente.repository.ts`: contrato y almacenamiento en memoria con filtrado, ordenamiento y paginación.
- `src/services/residente.service.ts`: operaciones, resolución de consultas paginadas y errores por registros inexistentes.
- `src/controllers/residente.controller.ts`: respuestas con `successResponse` y delegación de errores al middleware.
- `src/routes/residente.routes.ts`: endpoints registrados en el router principal.

Las rutas validan los cuerpos con `validateBody`. El controlador valida los parámetros de consulta antes de llamar al servicio. El modelo protege también las escrituras internas para evitar guardar datos inválidos.

Las respuestas usan `successResponse` y el middleware de errores común. Los fallos de validación del cuerpo devuelven `VALIDATION_ERROR` y los parámetros inválidos devuelven `INVALID_QUERY`.

## Endpoints

En desarrollo local se usa `http://localhost:3000/api/residentes`. El prefijo `/api` se define en Express y se conserva al consultar mediante Vite o Nginx.

| Método | Ruta de la API | Resultado |
| --- | --- | --- |
| GET | `/api/residentes` | Listado paginado con filtros y ordenamiento, 200 |
| GET | `/api/residentes/:id` | Detalle, 200 |
| POST | `/api/residentes` | Crea un residente, 201 |
| PUT | `/api/residentes/:id` | Actualización parcial, 200 |
| DELETE | `/api/residentes/:id` | Elimina un residente, 200 |

### Parámetros de consulta en `GET /api/residentes`

El listado admite los siguientes parámetros opcionales por *query string*:

| Parámetro | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `page` | `number` | `1` | Número de página (entero positivo $\ge 1$). |
| `limit` | `number` | `10` | Cantidad de elementos por página (entero entre `1` y `100`). |
| `nombre` | `string` | — | Filtro parcial *case-insensitive* por nombre. |
| `apellido` | `string` | — | Filtro parcial *case-insensitive* por apellido. |
| `dni` | `string` | — | Coincidencia exacta con el DNI. |
| `order` | `"asc" \| "desc"` | `"asc"` | Ordenamiento por `personaId` ascendente o descendente. |

Si se envían valores fuera de rango o de tipo inválido (por ejemplo, `page=0`, `limit=500` o `order=random`), la API responde 400 con `INVALID_QUERY`.

El resultado paginado está dentro de `data`. Las consultas sin coincidencias devuelven un arreglo vacío, `total: 0` y `totalPages: 1`.

Ejemplo de `GET /api/residentes?dni=30123456`.

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "personaId": 1,
        "nombre": "María",
        "apellido": "González",
        "dni": "30123456",
        "email": "maria.gonzalez@email.com",
        "telefono": "+54 11 4567-8901",
        "nombreCompleto": "María González"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

### Detalle, alta, edición y baja

El ID debe contener solo dígitos y representar un entero seguro positivo. Se aceptan ceros iniciales. Un ID inválido devuelve 400 con `INVALID_ID`; un residente inexistente devuelve 404 con `NOT_FOUND`.

Para crear, enviar `nombre`, `apellido`, `dni` y `email` como textos no vacíos. `telefono` es un texto opcional. La actualización acepta esos mismos campos de forma parcial y el teléfono puede vaciarse con `""`. Los campos desconocidos se ignoran y un cuerpo inválido devuelve 400 con `VALIDATION_ERROR`.

```json
{
  "nombre": "Lucas",
  "apellido": "Pérez",
  "dni": "38123456",
  "email": "lucas@example.com",
  "telefono": "2914000111"
}
```

La representación usa `personaId`, DNI como texto y `nombreCompleto`. El repositorio une los fixtures de personas y residentes por `persona_id`; el DNI se conserva como texto desde el fixture hasta la respuesta.

Los nuevos IDs se asignan después del mayor ID de todas las personas, incluidos administradores y profesionales, y no se reutilizan tras eliminar un residente. Los cambios se pierden al reiniciar el servidor.

Ejemplo de respuesta de creación con los fixtures actuales:

```json
{
  "success": true,
  "data": {
    "personaId": 6,
    "nombre": "Lucas",
    "apellido": "Pérez",
    "dni": "38123456",
    "email": "lucas@example.com",
    "telefono": "2914000111",
    "nombreCompleto": "Lucas Pérez"
  }
}
```

La eliminación devuelve `{ "success": true, "data": { "message": "Residente eliminado correctamente." } }`. Los errores usan el formato común `{ "success": false, "error": { "code": "...", "message": "..." } }`; los fallos inesperados responden 500 sin exponer el mensaje interno.

## Verificación

Las pruebas usan Vitest y Supertest: modelos, servicios y repositorios se cubren en `backend/tests/unit/`; las rutas y validaciones HTTP, en `backend/tests/integration/`. Cubren invariantes, operaciones, fixtures, paginación, filtros combinados, validaciones HTTP y manejo de errores.

Desde la raíz del repositorio se pueden ejecutar las suites de Residentes.

```bash
pnpm --filter @civitas/backend test residente
pnpm --filter @civitas/frontend test tests/unit/pages/ResidentesPage.test.tsx tests/integration/pages/Residentes.test.tsx
pnpm --filter @civitas/frontend test:integration tests/integration/services/residentes-api.service.test.ts
```

La suite HTTP inicia un backend mock aislado. Para probar las peticiones manualmente, importá la [colección de Postman](../postman/civitas.postman_collection.json) y ejecutá la carpeta de Residentes en una instancia local.

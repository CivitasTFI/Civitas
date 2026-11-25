# API de residentes

El módulo usa las capas de rutas, controlador, servicio, modelo y repositorio descritas en la [guía de arquitectura](arquitectura-backend.md). Funciona en memoria; no modifica los fixtures ni utiliza una base de datos.

## Archivos

- `src/models/persona.model.ts` y `src/models/residente.model.ts`: atributos, invariantes y serialización del residente.
- `src/dtos/residente.dto.ts`: contratos de creación, actualización, consulta paginada y filtros.
- `src/validators/residente.schema.ts`: validación de los cuerpos HTTP y parámetros de consulta (*query params*).
- `src/repositories/residente.repository.ts` y `src/repositories/mock-residente.repository.ts`: contrato y almacenamiento en memoria con filtrado, ordenamiento y paginación.
- `src/services/residente.service.ts`: operaciones, resolución de consultas paginadas y errores por registros inexistentes.
- `src/controllers/residente.controller.ts`: respuestas con `successResponse` y delegación de errores al middleware.
- `src/routes/residente.routes.ts`: endpoints registrados en el router principal.

Las rutas validan los cuerpos mediante el middleware `validateBody` y los parámetros de búsqueda mediante esquemas de Zod antes de llamar al controlador. El modelo protege también las escrituras internas para evitar guardar datos inválidos.

Esta adaptación reutiliza `successResponse`, `AppError` y el middleware de errores existentes. Integra el validador genérico `validateBody` unificando las respuestas de error en `VALIDATION_ERROR` e `INVALID_QUERY`.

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
| `dni` | `string` | — | Filtro por DNI (coincidencia exacta o parcial). |
| `order` | `"asc" \| "desc"` | `"asc"` | Ordenamiento por `personaId` ascendente o descendente. |

Si se envían valores fuera de rango o de tipo inválido (por ejemplo, `page=0`, `limit=500` o `order=random`), la API responde 400 con `INVALID_QUERY`.

Ejemplo de respuesta de listado (`GET /api/residentes?page=1&limit=10&order=asc`):

```json
{
  "success": true,
  "data": [
    {
      "personaId": 1,
      "nombre": "María",
      "apellido": "González",
      "dni": "30123456",
      "email": "maria.gonzalez@example.com",
      "telefono": "2914123456",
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
```

### Detalle, alta, edición y baja

El ID debe contener solo dígitos y representar un entero seguro positivo. Se aceptan ceros iniciales. Un ID inválido devuelve 400 con `INVALID_ID`; un residente inexistente devuelve 404 con `NOT_FOUND`.

Para crear, enviar `nombre`, `apellido`, `dni` y `email` como textos no vacíos. `telefono` es un texto opcional. La actualización acepta esos mismos campos de forma parcial; el teléfono puede vaciarse con `""`. Los campos desconocidos se ignoran y un cuerpo inválido devuelve 400 con `VALIDATION_ERROR`. No se agregan reglas nuevas de formato de DNI, email o teléfono.

```json
{
  "nombre": "Lucas",
  "apellido": "Pérez",
  "dni": "38123456",
  "email": "lucas@example.com",
  "telefono": "2914000111"
}
```

Se conserva el formato de los datos de residentes: el identificador de salida es `personaId`, el DNI es texto y se incluye `nombreCompleto`. Los fixtures mantienen su contrato original (`persona_id` y DNI numérico); el repositorio une residentes con personas y adapta esos datos al modelo. Esta diferencia deberá conciliarse al acordar el contrato de persistencia.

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

Las pruebas usan Vitest y Supertest, con suites en `backend/tests/models/`, `services/`, `repositories/` y `routes/`. Cubren invariantes, operaciones, fixtures, paginación, filtros combinados, validaciones HTTP y manejo de errores.

Desde la raíz del repositorio:

```bash
pnpm test
pnpm build
```

Para ejecutar solo las pruebas del backend: `pnpm --filter @civitas/backend test`.

### Registro de QA (2026-11-24)

- **Entorno:** Windows 11 Pro · Node.js + pnpm workspace · Vitest (`jsdom` y `node`) · Backend Express (`http://localhost:3000/api`)
- **Backend (`@civitas/backend`):** 518 / 518 pruebas aprobadas (modelos, repositorios, servicios y rutas HTTP de paginación, filtros y CRUD).
- **Frontend Unitario (`@civitas/frontend`):** 248 / 248 pruebas aprobadas (`ResidentesPage`, `ResidenteDetailPage`, `ResidenteFormPage`, `Home`, `AppLayout`).
- **Frontend Integración (`src/services/tests`):** 10 / 10 pruebas aprobadas contra el servidor local (`4 / 4` en `ResidentesApi.service.test.ts` cubriendo listado paginado `{ data, meta }`, filtros combinados con ordenamiento, detalle, alta, actualización parcial y baja).
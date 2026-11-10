# API de residentes

El módulo usa las capas de rutas, controlador, servicio, modelo y repositorio descritas en la [guía de arquitectura](arquitectura-backend.md). Funciona en memoria; no modifica los fixtures ni utiliza una base de datos.

## Archivos

- `src/models/persona.model.ts` y `src/models/residente.model.ts`: atributos, invariantes y serialización del residente.
- `src/dtos/residente.dto.ts`: contratos de creación y actualización.
- `src/validators/residente.schema.ts`: validación de los cuerpos HTTP.
- `src/repositories/residente.repository.ts` y `src/repositories/mock-residente.repository.ts`: contrato y almacenamiento en memoria.
- `src/services/residente.service.ts`: operaciones y errores por registros inexistentes.
- `src/controllers/residente.controller.ts`: respuestas con `successResponse` y delegación de errores al middleware.
- `src/routes/residente.routes.ts`: endpoints registrados en el router principal.

Las rutas validan los cuerpos antes de llamar al controlador. Zod sigue pendiente en el proyecto: este módulo valida los tipos mediante funciones sin dependencias adicionales. El modelo protege también las escrituras internas para evitar guardar datos inválidos.

Esta adaptación reutiliza `successResponse`, `AppError` y el middleware de errores existentes. No modifica el cliente HTTP del frontend del [PR #16](https://github.com/CivitasTFI/Civitas/pull/16), ni incorpora el validador genérico o los cambios globales del [PR #19](https://github.com/CivitasTFI/Civitas/pull/19). Cuando se integre ese validador, las reglas propias de residentes podrán conectarse a él. El CRUD de residentes ya formaba parte del PR original.

## Endpoints

En desarrollo local se usa `http://localhost:3000/api/residentes`. El prefijo `/api` se define en Express y se conserva al consultar mediante Vite o Nginx.

| Método | Ruta de la API | Resultado |
| --- | --- | --- |
| GET | `/api/residentes` | Listado completo, 200 |
| GET | `/api/residentes/:id` | Detalle, 200 |
| POST | `/api/residentes` | Crea un residente, 201 |
| PUT | `/api/residentes/:id` | Actualización parcial, 200 |
| DELETE | `/api/residentes/:id` | Elimina un residente, 200 |

El ID debe contener solo dígitos y representar un entero seguro positivo. Se aceptan ceros iniciales. Un ID inválido devuelve 400 con `INVALID_ID`; un residente inexistente devuelve 404 con `NOT_FOUND`.

Para crear, enviar `nombre`, `apellido`, `dni` y `email` como textos no vacíos. `telefono` es un texto opcional. La actualización acepta esos mismos campos de forma parcial; el teléfono puede vaciarse con `""`. Los campos desconocidos se ignoran y un cuerpo inválido devuelve 400 con `INVALID_BODY`. No se agregan reglas nuevas de formato de DNI, email o teléfono.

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

Las pruebas usan Vitest y Supertest, con suites en `backend/tests/models/`, `services/`, `repositories/` y `routes/`. Cubren invariantes, operaciones, fixtures, validaciones HTTP y manejo de errores.

Desde la raíz del repositorio:

```bash
pnpm test
pnpm build
```

Para ejecutar solo las pruebas del backend: `pnpm --filter @civitas/backend test`.

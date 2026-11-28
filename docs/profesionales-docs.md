# API de profesionales

El módulo usa las capas de rutas, controlador, servicio, modelo y repositorio descritas en la [guía de arquitectura](arquitectura-backend.md). Funciona en memoria; no modifica los fixtures JSON en disco ni utiliza una base de datos.

## Archivos

- `src/models/persona.model.ts` y `src/models/profesional.model.ts`: datos de persona y campos de matrícula y especialidad.
- `src/validators/profesional.schema.ts`: validación Zod de los cuerpos HTTP (creación, reemplazo y actualización parcial).
- `src/repositories/profesional.repository.ts` y `src/repositories/mock-profesional.repository.ts`: contrato y almacenamiento en memoria con filtrado, orden y paginación.
- `src/services/profesional.service.ts`: consultas, alta, reemplazo, actualización parcial y baja.
- `src/controllers/profesional.controller.ts`: respuestas con `successResponse` y lectura del `:id` de ruta.
- `src/routes/profesional.routes.ts`: endpoints registrados en el router principal.

Las escrituras pasan por `validateBody` con los esquemas Zod antes del controlador. El modelo `Profesional` rechaza textos vacíos en nombre, apellido, DNI, email, matrícula y especialidad. Los parámetros de listado se validan en el controlador; los inválidos responden `INVALID_QUERY`.

## Endpoints

En desarrollo local: `http://localhost:3000/api/profesionales`. El prefijo `/api` lo agrega Express una sola vez; Vite y Nginx reenvían la ruta completa.

| Método | Ruta de la API | Resultado |
| --- | --- | --- |
| `GET` | `/api/profesionales` | Listado paginado con filtros y orden, `200` |
| `GET` | `/api/profesionales/:id` | Detalle, `200` |
| `POST` | `/api/profesionales` | Alta, `201` |
| `PUT` | `/api/profesionales/:id` | Reemplazo completo del registro, `200` |
| `PATCH` | `/api/profesionales/:id` | Actualización parcial, `200` |
| `DELETE` | `/api/profesionales/:id` | Baja, `200` |

### Parámetros de consulta en `GET /api/profesionales`

| Parámetro | Valor predeterminado | Descripción |
| --- | --- | --- |
| `page` | `1` | Entero seguro positivo. |
| `limit` | `10` | Entero entre `1` y `100`. |
| `sortBy` | `id` | Solo `id`. |
| `order` | `asc` | `asc` o `desc`. |
| `nombre` | (ninguno) | Filtro parcial, sin distinguir mayúsculas; trim en extremos. |
| `apellido` | (ninguno) | Igual que `nombre`. |
| `especialidad` | (ninguno) | Igual que `nombre`. |
| `matricula` | (ninguno) | Igual que `nombre`. |

Los filtros se combinan con AND. Valores de paginación u orden inválidos responden `400` con `INVALID_QUERY`. Una página sin coincidencias devuelve `200`, arreglo vacío y `meta.total` del conjunto filtrado.

### Representación JSON (`data` en respuestas exitosas)

Cada profesional expuesto por la API incluye:

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | `number` | Entero seguro positivo; coincide con `persona_id` en el ER. |
| `nombre` | `string` | No vacío (tras trim en persistencia). |
| `apellido` | `string` | No vacío. |
| `dni` | `string` | No vacío; en fixtures puede ser numérico en origen, la API lo serializa como texto. |
| `email` | `string` | No vacío. |
| `telefono` | `string` | Puede ser `""` si no se informó. |
| `matricula` | `string` | No vacío. |
| `especialidad` | `string` | No vacío. |

Ejemplo de fila en un listado:

```json
{
  "id": 5,
  "nombre": "Ana",
  "apellido": "López",
  "dni": "30123456",
  "email": "ana.lopez@profesional.com",
  "telefono": "+54 11 4567-8901",
  "matricula": "789012",
  "especialidad": "Plomería"
}
```

### Identificador en rutas con `:id`

El `:id` debe ser una cadena de solo dígitos que represente un entero seguro positivo (se aceptan ceros iniciales). Un formato inválido responde `400` con `INVALID_ID`. Un ID válido inexistente responde `404` con `NOT_FOUND` y mensaje *Profesional no encontrado*.

---

## Cuerpos de escritura (obligatorios antes de integrar el front)

### `POST /api/profesionales` — alta

Objeto **estricto**: solo las propiedades listadas; campos extra → `400` `VALIDATION_ERROR`.

| Campo | Obligatorio | Tipo | Reglas |
| --- | --- | --- | --- |
| `nombre` | Sí | `string` | Texto no vacío (no solo espacios). |
| `apellido` | Sí | `string` | Igual que `nombre`. |
| `dni` | Sí | `string` | Texto no vacío. |
| `email` | Sí | `string` | Texto no vacío (sin validación de formato de correo en Zod). |
| `matricula` | Sí | `string` | Texto no vacío. |
| `especialidad` | Sí | `string` | Texto no vacío. |
| `telefono` | No | `string` | Si se omite, el registro queda con `telefono: ""`. |

Ejemplo:

```json
{
  "nombre": "Lucas",
  "apellido": "Méndez",
  "dni": "40111222",
  "email": "lucas.prof@example.com",
  "telefono": "2914000000",
  "matricula": "990011",
  "especialidad": "Gasista"
}
```

Respuesta exitosa: `201`, `success: true`, profesional completo en `data` (incluye `id` asignado).

### `PUT /api/profesionales/:id` — reemplazo

Mismo cuerpo y mismos campos obligatorios que el alta. Sustituye todos los datos editables del profesional. Respuesta: `200` y el objeto actualizado en `data`.

### `PATCH /api/profesionales/:id` — actualización parcial

Cualquier subconjunto de los campos del alta; **al menos uno** debe estar presente. Cada campo enviado cumple las mismas reglas que en el alta (textos no vacíos). Los campos omitidos conservan su valor actual.

Ejemplo (solo matrícula):

```json
{ "matricula": "990012" }
```

Respuesta: `200` y el profesional fusionado en `data`.

Un cuerpo vacío `{}` responde `400` con `VALIDATION_ERROR`.

### `DELETE /api/profesionales/:id` — baja

Sin cuerpo. Respuesta exitosa:

```json
{
  "success": true,
  "data": { "message": "Profesional eliminado correctamente." }
}
```

Un `GET` posterior al mismo `:id` debe devolver `404`.

---

## Reglas de persistencia en memoria

- Los registros iniciales provienen de `persona.json` y `profesional.json` al arrancar el servidor.
- Los nuevos `id` se asignan como `max(id de personas) + 1` y se incrementan en cada alta; **no se reutilizan** tras una baja.
- Los cambios se pierden al reiniciar el proceso del backend.
- No se escribe en base de datos real ni se alteran los archivos mock del repositorio.

---

## Errores habituales

| Código HTTP | `error.code` | Cuándo |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Cuerpo POST/PUT/PATCH inválido o campos desconocidos (POST/PUT estrictos). |
| `400` | `INVALID_QUERY` | Parámetros de listado inválidos. |
| `400` | `INVALID_ID` | `:id` con formato no numérico o fuera de rango seguro. |
| `404` | `NOT_FOUND` | Profesional inexistente en GET/PUT/PATCH/DELETE. |

Todas las respuestas de error usan `success: false` y el objeto `error` compartido del proyecto.

---

## Cliente frontend

`frontend/src/services/profesionales-api.service.ts` expone:

- `listarProfesionales`, `obtenerProfesional`
- `crearProfesional` → `POST`
- `reemplazarProfesional` → `PUT`
- `actualizarProfesional` → `PATCH`
- `eliminarProfesional` → `DELETE`

Los tipos de cuerpo están en `frontend/src/types/profesional.types.ts` (`DatosProfesional`, `ActualizarProfesional`). El servicio valida que las respuestas de alta, lectura y edición devuelvan un `Profesional` completo con el `id` esperado.

La UI del listado, detalle y formularios se documenta en [frontend.md — Profesionales](frontend.md#profesionales).
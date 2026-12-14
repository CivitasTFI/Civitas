# API de unidades funcionales

Una unidad funcional representa un piso y departamento dentro de un consorcio. El campo `consorcio_id` identifica el consorcio al que pertenece, según el [diagrama entidad-relación](diagram-docs.md).

El módulo usa rutas, controlador, servicio, modelo y repositorios, tal como describe la [guía de arquitectura](arquitectura-backend.md). Los datos se cargan desde fixtures JSON y las escrituras se conservan en memoria durante la ejecución del backend, sin almacenarse en una base de datos ni modificar los fixtures.

## Archivos

| Archivo de `backend/` | Responsabilidad |
| --- | --- |
| [`src/models/unidad-funcional.model.ts`](../backend/src/models/unidad-funcional.model.ts) y [`src/types/entities/unidad-funcional.types.ts`](../backend/src/types/entities/unidad-funcional.types.ts) | Modelo, invariantes y tipo de la entidad. |
| [`src/validators/unidad-funcional.schema.ts`](../backend/src/validators/unidad-funcional.schema.ts) | Esquemas Zod de alta, reemplazo y actualización parcial, y tipos de entrada. |
| [`src/repositories/unidad-funcional.repository.ts`](../backend/src/repositories/unidad-funcional.repository.ts) | Contrato de consultas y escrituras, con los tipos de listado y de datos editables. |
| [`src/repositories/mock-unidad-funcional.repository.ts`](../backend/src/repositories/mock-unidad-funcional.repository.ts) | Estado en memoria, filtrado, paginación y asignación de IDs. |
| [`src/repositories/unidad-funcional-referencias.repository.ts`](../backend/src/repositories/unidad-funcional-referencias.repository.ts) y [`src/repositories/mock-unidad-funcional-referencias.repository.ts`](../backend/src/repositories/mock-unidad-funcional-referencias.repository.ts) | Contrato y consultas mock de consorcios y vínculos con residentes y reclamos. |
| [`src/repositories/mock-reclamo-unidad.repository.ts`](../backend/src/repositories/mock-reclamo-unidad.repository.ts) | Instancias compartidas de Unidades y Reclamos y cola para las escrituras que afectan sus vínculos. |
| [`src/services/unidad-funcional.service.ts`](../backend/src/services/unidad-funcional.service.ts) | Casos de uso, comprobación del consorcio y bloqueo de bajas con vínculos. |
| [`src/controllers/unidad-funcional.controller.ts`](../backend/src/controllers/unidad-funcional.controller.ts) y [`src/routes/unidad-funcional.routes.ts`](../backend/src/routes/unidad-funcional.routes.ts) | Validación de IDs y parámetros de consulta, composición de dependencias y respuestas HTTP. |
| [`src/middlewares/validate-body.middleware.ts`](../backend/src/middlewares/validate-body.middleware.ts), [`src/middlewares/error-handler.middleware.ts`](../backend/src/middlewares/error-handler.middleware.ts) y [`src/utils/http-response.ts`](../backend/src/utils/http-response.ts) | Validación del cuerpo y formato común de respuestas exitosas y de error. |

POST, PUT y PATCH pasan por `validateBody` antes del controlador. El controlador convierte los parámetros HTTP y llama al servicio, que aplica las reglas del dominio mediante las interfaces de los repositorios. El repositorio construye el modelo al guardar y el controlador devuelve el resultado con `successResponse`.

## Endpoints

En desarrollo local, la URL base del módulo es `http://localhost:3000/api/unidades`. [`src/app.ts`](../backend/src/app.ts) monta el router principal bajo `/api` y [`src/routes/index.ts`](../backend/src/routes/index.ts) registra el módulo bajo `/unidades`. Vite en desarrollo, Nginx en Docker y Vercel en el despliegue público conservan el prefijo al reenviar las peticiones.

| Método | Ruta de la API | Resultado |
| --- | --- | --- |
| `GET` | `/api/unidades` | Listado paginado con filtros y ordenamiento, `200` |
| `GET` | `/api/unidades/:id` | Detalle de la unidad, `200` |
| `POST` | `/api/unidades` | Alta con ID generado, `201` |
| `PUT` | `/api/unidades/:id` | Reemplazo de los dos campos editables, `200` |
| `PATCH` | `/api/unidades/:id` | Actualización de uno o ambos campos editables, `200` |
| `DELETE` | `/api/unidades/:id` | Baja física de una unidad sin vínculos en el repositorio mock, `200` |

### Parámetros de consulta en `GET /api/unidades`

| Parámetro | Tipo y valores admitidos | Valor predeterminado | Comportamiento |
| --- | --- | --- | --- |
| `page` | Entero seguro positivo | `1` | Página solicitada, a partir de `1`. |
| `limit` | Entero seguro positivo | `10` | Máximo de registros por página. El mayor valor admitido es `Number.MAX_SAFE_INTEGER`. |
| `sortBy` | Texto, `id` o `consorcio_id` | `id` | Campo de ordenamiento numérico. |
| `order` | Texto, `asc` o `desc` | `asc` | Dirección del orden. |
| `consorcio_id` | Entero seguro positivo | Sin filtro | Coincidencia exacta con el ID del consorcio. |
| `piso_dpto` | Texto | Sin filtro | Coincidencia parcial sin distinguir mayúsculas. Se recortan los extremos de la búsqueda y una cadena vacía o de espacios equivale a omitir el filtro. |

Los valores numéricos de la URL deben contener solo dígitos y representar enteros seguros mayores que cero. `sortBy` y `order` se comparan con sus valores exactos. Un parámetro reconocido inválido, repetido o estructurado, como `page[]=1`, devuelve `400 INVALID_QUERY`. Los parámetros desconocidos se ignoran.

Los filtros se combinan con AND y se aplican antes de ordenar y paginar con [`paginateMock`](../backend/src/utils/mock-pagination.ts). Los empates conservan el orden original. El filtro `consorcio_id` compara valores de las unidades en memoria, por lo que un ID válido sin coincidencias devuelve un listado vacío.

El cuerpo HTTP contiene las filas en `data.data` y los metadatos en `data.meta`. `page` y `limit` reflejan la consulta, `total` cuenta las filas filtradas y `totalPages` redondea hacia arriba `total / limit`. Una página fuera de rango devuelve `200` con un arreglo vacío y conserva la página solicitada y los totales. Cuando no hay coincidencias, `total` y `totalPages` son `0`.

Ejemplo de respuesta de `GET /api/unidades?page=1&limit=2` con los fixtures iniciales.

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

### Representación JSON

El detalle y las escrituras exitosas devuelven la unidad completa dentro de `data`. El listado usa la misma representación para cada fila.

| Campo | Tipo | Descripción y restricciones |
| --- | --- | --- |
| `id` | `number` | Identificador de la unidad. Entero seguro positivo, generado en el alta y conservado en las ediciones. |
| `piso_dpto` | `string` | Piso y departamento. Texto obligatorio de hasta 20 caracteres, con al menos un carácter distinto de espacio en blanco. |
| `consorcio_id` | `number` | ID del consorcio asociado. Entero seguro positivo. |

Los tres campos están siempre presentes. Las referencias se exponen como identificadores, sin expandir los objetos relacionados.

Ejemplo del contenido de `data` en `GET /api/unidades/1`.

```json
{
  "id": 1,
  "piso_dpto": "3° A",
  "consorcio_id": 1
}
```

### Identificador en rutas con `:id`

El controlador acepta una cadena de solo dígitos que represente un entero seguro positivo. Convierte el valor a número antes de buscarlo y admite ceros iniciales, por lo que `/api/unidades/001` consulta la unidad `1`. Cero, signos, decimales, notación exponencial, espacios y valores fuera de rango producen `400 INVALID_ID`. Si el ID es válido y la unidad no existe, responde `404 NOT_FOUND` con el mensaje `Unidad funcional no encontrada`.

---

## Cuerpos de escritura

POST, PUT y PATCH reciben JSON con `Content-Type: application/json`. Los esquemas son estrictos y rechazan `id` y cualquier otro campo adicional con `400 VALIDATION_ERROR`. Los campos enviados se almacenan sin recortar el texto ni convertir cadenas a números.

### `POST /api/unidades` — alta

| Campo | Obligatorio | Tipo | Reglas |
| --- | --- | --- | --- |
| `piso_dpto` | Sí | `string` | Entre 1 y 20 caracteres, con al menos un carácter distinto de espacio en blanco. |
| `consorcio_id` | Sí | `number` | Entero seguro positivo. El servicio comprueba que figure en el fixture de consorcios. |

El alta exige ambos campos y no les asigna valores predeterminados.

```json
{
  "piso_dpto": "PB D",
  "consorcio_id": 1
}
```

En una instancia recién iniciada, este cuerpo devuelve `201 Created` con la unidad creada.

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB D", "consorcio_id": 1 }
}
```

### `PUT /api/unidades/:id` — reemplazo

`reemplazarUnidadSchema` reutiliza el esquema de alta. Ambos campos siguen siendo obligatorios y omitir uno devuelve `400 VALIDATION_ERROR`. PUT reemplaza los dos campos editables de una unidad existente, conserva su `id` y responde `200` con la unidad completa en `data`. Una unidad inexistente devuelve `404`.

```json
{
  "piso_dpto": "PB E",
  "consorcio_id": 2
}
```

### `PATCH /api/unidades/:id` — actualización parcial

`actualizarUnidadSchema` admite `piso_dpto`, `consorcio_id` o ambos. Cada campo enviado debe cumplir las mismas reglas del alta. Se exige al menos uno, por lo que un cuerpo vacío como `{}` devuelve `400 VALIDATION_ERROR`. Los campos omitidos conservan su valor.

```json
{
  "piso_dpto": "PB F"
}
```

La respuesta es `200` con la unidad completa en `data`. Si este PATCH se aplica después del PUT del ejemplo, `consorcio_id` conserva el valor `2`.

### `DELETE /api/unidades/:id` — baja

La petición no requiere cuerpo. El servicio comprueba la existencia de la unidad y bloquea la baja con `409 CONFLICT` si tiene residentes o reclamos vinculados. Los residentes se consultan en `residentes-unidades.json` y los reclamos en el repositorio de Reclamos en memoria.

Si la baja se permite, la unidad sale del array y la respuesta es `200 OK` con el objeto eliminado. Un GET posterior por ese ID devuelve `404 NOT_FOUND` y el listado refleja la baja.

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB F", "consorcio_id": 2 }
}
```

---

## Relación con Consorcios

- `consorcio_id` almacena la referencia a `CONSORCIOS.id` del ER. El alta y el reemplazo comprueban el consorcio indicado. La actualización parcial lo comprueba cuando el cuerpo incluye ese campo. Un ID bien formado que no figura en el fixture devuelve `404 NOT_FOUND` con el mensaje `Consorcio no encontrado`.
- `UnidadFuncionalService` recibe `UnidadFuncionalReferenciasRepository` por constructor. La implementación mock de `existeConsorcio` busca en [`consorcio.json`](../backend/src/mocks/consorcio.json). Los endpoints del [CRUD de Consorcios](backend.md#contrato-de-consorcios) escriben en una instancia separada de `MockConsorcioRepository`.
- Un consorcio creado por el CRUD de Consorcios no habilita su ID para las escrituras de Unidades. Un consorcio del fixture sigue siendo aceptado por Unidades aunque se lo haya dado de baja del CRUD de Consorcios. Esa baja tampoco elimina las unidades asociadas ni modifica su `consorcio_id`.

## Reglas de persistencia en memoria

- `MockUnidadFuncionalRepository` construye los registros iniciales a partir de [`unidad-funcional.json`](../backend/src/mocks/unidad-funcional.json). Las peticiones en el mismo proceso comparten la instancia que usa el router, incluso si se crean varias aplicaciones con `crearApp()`.
- `save` incrementa un contador que se inicializa en el mayor ID del fixture. Con los fixtures actuales, la primera alta recibe el ID `4`. Los IDs eliminados no se reutilizan durante la ejecución y las altas concurrentes en la misma instancia reciben IDs distintos. Las validaciones HTTP y la comprobación del consorcio ocurren antes de reservar el ID.
- `update` aplica los campos recibidos sobre el registro vigente al momento de escribir. Si ambos prosperan, dos PATCH sobre campos distintos de la misma unidad conservan los dos cambios. Si el registro se eliminó entre la comprobación inicial y la escritura, el repositorio devuelve `null` y el servicio responde `404`.
- `delete` quita el elemento del array. La baja de Unidades y el alta, edición y baja de Reclamos comparten una cola en el router HTTP. Así la comprobación del vínculo y la escritura se ejecutan por turno dentro del proceso.
- El ID identifica un registro único. El repositorio admite repetir `piso_dpto` dentro de un consorcio. Reiniciar el proceso restaura el fixture y la secuencia de IDs inicial porque las escrituras afectan únicamente el estado en memoria.

---

## Errores habituales

| Código HTTP | `error.code` | Cuándo ocurre |
| --- | --- | --- |
| `400` | `INVALID_QUERY` | Un parámetro reconocido del listado es inválido, repetido o estructurado. |
| `400` | `INVALID_ID` | El controlador recibe un `:id` con formato o rango inválido. |
| `400` | `VALIDATION_ERROR` | El cuerpo no cumple el esquema de POST, PUT o PATCH, por ejemplo por campos faltantes, extras o un PATCH vacío. |
| `400` | `INVALID_JSON` | El parser de Express rechaza el JSON, por ejemplo por sintaxis inválida. |
| `404` | `NOT_FOUND` | La unidad no existe o dejó de existir antes de completar una escritura. |
| `404` | `NOT_FOUND` | El consorcio indicado en una escritura no figura en el fixture. |
| `409` | `CONFLICT` | Una baja tiene residentes o reclamos vinculados. `error.details` contiene los booleanos `residentes` y `reclamos`. |
| `413` | `PAYLOAD_TOO_LARGE` | El cuerpo supera el límite del parser JSON. |
| `500` | `INTERNAL_SERVER_ERROR` | Un fallo inesperado llega al manejador de errores. La respuesta incluye un mensaje genérico. |

`successResponse` devuelve `{ success: true, data }`. El middleware procesa los `AppError` con `errorResponse` para devolver `{ success: false, error: { code, message, details? } }`. En los errores de Zod, `details` es un arreglo de pares `{ path, message }`.

En PUT y PATCH, el parser JSON y el esquema se ejecutan antes de validar el ID de la ruta. Con un ID válido y un cuerpo válido, el servicio comprueba primero la existencia de la unidad y luego revisa el consorcio enviado. En DELETE comprueba la existencia antes de buscar vínculos.

Ejemplo de respuesta al intentar eliminar la unidad `1` con los fixtures iniciales.

```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "La unidad funcional tiene residentes o reclamos vinculados",
    "details": { "residentes": true, "reclamos": true }
  }
}
```

---

## Cliente frontend

[`frontend/src/services/unidades-api.service.ts`](../frontend/src/services/unidades-api.service.ts) usa el cliente Axios compartido con base `/api`. Extrae `data` del envoltorio HTTP y trabaja con los tipos de [`unidad-funcional.types.ts`](../frontend/src/types/unidad-funcional.types.ts).

| Función | Solicitud | Entrada | Resultado |
| --- | --- | --- | --- |
| `listarUnidades` | `GET /api/unidades` | `UnidadesQuery` opcional | `UnidadesPaginadas` |
| `obtenerUnidad` | `GET /api/unidades/:id` | `id: number` | `UnidadFuncional` |
| `crearUnidad` | `POST /api/unidades` | `DatosUnidadFuncional` | `UnidadFuncional` creada |
| `reemplazarUnidad` | `PUT /api/unidades/:id` | `id: number` y `DatosUnidadFuncional` | `UnidadFuncional` actualizada |
| `actualizarUnidad` | `PATCH /api/unidades/:id` | `id: number` y `ActualizarUnidadFuncional` | `UnidadFuncional` actualizada |
| `eliminarUnidad` | `DELETE /api/unidades/:id` | `id: number` | `UnidadFuncional` eliminada |

Todas las funciones devuelven promesas y aceptan una señal de cancelación opcional. `DatosUnidadFuncional` contiene los dos campos editables. `ActualizarUnidadFuncional` representa un cuerpo parcial y el backend exige que contenga al menos un campo.

El servicio verifica los campos de la unidad y, en operaciones por ID, exige que el resultado corresponda al ID solicitado. En el listado verifica los metadatos y la cantidad esperada de filas, incluidos los listados vacíos y las páginas fuera de rango. Un JSON exitoso con datos incompatibles produce `ApiError` con código `INVALID_RESPONSE`. Los errores HTTP del backend conservan estado, código, mensaje y detalles en `ApiError`.

`UnidadesPage` usa `listarUnidades` con filtros y paginación de la URL. `UnidadDetailPage` y la precarga de `UnidadFormPage` usan `obtenerUnidad`. El formulario usa `crearUnidad` para el alta y `reemplazarUnidad` para editar, confirma el guardado tras una respuesta válida y conserva el borrador si falla. PATCH y DELETE están disponibles en la API y el servicio, mientras que estas pantallas guardan por POST o PUT. [Guía del frontend de Unidades Funcionales](frontend.md#unidades-funcionales)

## Pruebas

- [`backend/tests/unit/models/`](../backend/tests/unit/models), [`backend/tests/unit/validators/`](../backend/tests/unit/validators), [`backend/tests/unit/repositories/`](../backend/tests/unit/repositories) y [`backend/tests/unit/services/`](../backend/tests/unit/services) cubren las invariantes, los esquemas, la persistencia y las reglas de vínculos. Los archivos del módulo incluyen `unidad-funcional` en su nombre.
- [`backend/tests/integration/routes/unidad-funcional.routes.test.ts`](../backend/tests/integration/routes/unidad-funcional.routes.test.ts) y las suites de creación, reemplazo, actualización y baja en la misma carpeta prueban el contrato HTTP con Supertest.
- El [test unitario del cliente](../frontend/tests/unit/services/unidades-api.service.validacion.test.ts) comprueba respuestas válidas e incompatibles. La [integración del cliente](../frontend/tests/integration/services/unidades-api.service.test.ts) recorre consultas y CRUD con un backend mock aislado. Las [pruebas de rutas](../frontend/tests/integration/routes/unidades.routes.test.tsx) y las [de páginas](../frontend/tests/integration/pages) cubren la navegación, los filtros, la paginación, el detalle y los formularios.

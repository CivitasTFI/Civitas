# Backend de Civitas

## Requisitos

Las versiones de Node.js y pnpm y la instalación de dependencias están en el [README](../README.md). Los comandos de esta guía se ejecutan desde la raíz del repositorio.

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

La compilación genera `backend/dist/` y copia los fixtures JSON a `dist/mocks/` para que la API compilada pueda consultarlos. El backend separa rutas, controladores, servicios, repositorios, modelos, middlewares, tipos y utilidades dentro de `src`.

## Arquitectura y Guía de Desarrollo

Para consultar la especificación completa del patrón arquitectónico, el flujo de datos, la separación de responsabilidades (SRP) y los ejemplos paso a paso para cada integrante del equipo, consultar la [Guía de Arquitectura del Backend](./arquitectura-backend.md).

## Contrato de Unidades Funcionales

El CRUD de Residentes también está disponible en memoria. Sus rutas, cuerpos y respuestas están documentados en [API de residentes](residentes-docs.md).

Está implementado el CRUD mock completo de Unidades Funcionales. Puede probarse iniciando solo el backend, sin levantar PostgreSQL ni el frontend. Las rutas locales no llevan el prefijo `/api`; en producción, Nginx recibe `/api/unidades` y lo reenvía a `/unidades`.

| Método y ruta | Operación | Respuesta exitosa |
| --- | --- | --- |
| `GET /unidades` | Listar con filtros, ordenamiento y paginación. | `200`, resultado paginado dentro de `data`. |
| `GET /unidades/:id` | Consultar una unidad. | `200`, unidad dentro de `data`. |
| `POST /unidades` | Crear con ID generado por el backend. | `201`, unidad creada dentro de `data`. |
| `PUT /unidades/:id` | Reemplazar los dos campos editables. | `200`, unidad actualizada dentro de `data`. |
| `PATCH /unidades/:id` | Actualizar uno o ambos campos editables. | `200`, unidad actualizada dentro de `data`. |
| `DELETE /unidades/:id` | Eliminar una unidad sin vínculos. | `200`, unidad eliminada dentro de `data`. |

### Entidad y arquitectura

La representación de una unidad funcional conserva los campos de los fixtures y del tipo existente en `src/types/entities/unidad-funcional.types.ts`:

```json
{
  "id": 1,
  "piso_dpto": "3° A",
  "consorcio_id": 1
}
```

`id` y `consorcio_id` son números enteros seguros positivos. `piso_dpto` es un texto obligatorio de hasta 20 caracteres que no puede contener solo espacios. El nombre `piso_dpto` se mantiene también en el [diccionario del ER](./diagram-docs.md), sin agregar un alias `piso_depto`. Las relaciones con residentes y consorcios no se expanden en estas respuestas.

Los archivos de la entidad dentro de `backend/src/` son:

| Archivo | Responsabilidad |
| --- | --- |
| `models/unidad-funcional.model.ts` | Modelo de dominio puro, con sus atributos y validaciones básicas. |
| `repositories/unidad-funcional.repository.ts` | Contrato asíncrono de consulta, reserva de ID (`nextId`) y persistencia (`save`, `update`, `delete`), sin dependencias de Express. |
| `repositories/mock-unidad-funcional.repository.ts` | Inicialización desde el fixture, estado y secuencia de IDs por instancia, consultas con `paginateMock` y `findMockByKey`, y escrituras en el array en memoria. |
| `repositories/unidad-funcional-referencias.repository.ts` | Contrato de consulta de consorcios y vínculos con residentes y reclamos. |
| `repositories/mock-unidad-funcional-referencias.repository.ts` | Consulta de solo lectura a los fixtures de consorcios, residentes-unidades y reclamos. |
| `validators/unidad-funcional.schema.ts` | Esquemas Zod estrictos de creación, reemplazo y actualización parcial, junto a sus tipos de entrada. |
| `middlewares/validate-body.middleware.ts` | Valida el cuerpo con el esquema recibido y entrega sus errores al manejador HTTP. |
| `services/unidad-funcional.service.ts` | Casos de uso del CRUD, existencia del consorcio y bloqueo de bajas con vínculos, mediante las interfaces recibidas por constructor. |
| `controllers/unidad-funcional.controller.ts` | Conversión y validación de parámetros HTTP, llamada al servicio y respuesta unificada. |
| `routes/unidad-funcional.routes.ts` | Factoría `crearUnidadRouter`, composición de dependencias y registro de los seis endpoints y sus validadores. |

El router está registrado en `src/routes/index.ts` bajo `/unidades`. El repositorio filtra antes de paginar, sin modificar los fixtures ni el helper compartido. La consulta individual convierte el ID de la URL a número antes de buscarlo, porque `findMockByKey` compara con igualdad estricta. El servicio recibe las interfaces de los repositorios por constructor y no depende de Express ni de Prisma.

### Persistencia y aislamiento

`crearApp()` construye una aplicación Express con su propio router, repositorio y secuencia de IDs. Las peticiones a una misma instancia comparten los cambios; dos aplicaciones creadas por separado no comparten estado. El servidor mantiene una instancia durante su ejecución.

Los fixtures se usan para inicializar el estado. `save`, `update` y `delete` modifican únicamente el array del repositorio: no reescriben los JSON de `src/mocks/` ni los de `dist/mocks/`, y no usan PostgreSQL, Prisma ni migraciones. Las consultas de consorcios y vínculos también se resuelven desde fixtures.

Los IDs nuevos se reservan de forma creciente a partir del mayor ID del fixture; con los datos actuales, el primero es `4`. No se reutilizan IDs eliminados y las altas concurrentes reciben IDs distintos. Los rechazos por validación o consorcio inexistente no consumen un ID.

Reiniciar el proceso, recrear el contenedor o recargar el servidor con `tsx watch` restaura los registros originales y la secuencia inicial. La persistencia real queda para una etapa posterior.

### Validación de los cuerpos

Enviar los cuerpos de POST, PUT y PATCH como JSON con `Content-Type: application/json`.

| Campo | POST y PUT | PATCH | Regla |
| --- | --- | --- | --- |
| `piso_dpto` | Obligatorio. | Opcional. | Texto de hasta 20 caracteres, no vacío ni compuesto solo por espacios. |
| `consorcio_id` | Obligatorio. | Opcional. | Número entero seguro positivo y consorcio existente en el fixture. |
| `id` y cualquier otro campo | Rechazados. | Rechazados. | El ID lo administra el backend; solo se admiten los dos campos editables. |

`crearUnidadSchema` valida POST y `reemplazarUnidadSchema` reutiliza ese esquema para PUT. `actualizarUnidadSchema` permite omitir un campo en PATCH, pero exige al menos uno: `{}` no es válido.

Los esquemas no convierten cadenas a números ni recortan el texto almacenado. Por ejemplo, `"consorcio_id": "1"` se rechaza; `piso_dpto` conserva los espacios y mayúsculas recibidos si cumple las restricciones. Se permite repetir `piso_dpto` dentro de un consorcio porque el ER no define esa unicidad. No se agrega un campo `activo`.

Los cuerpos inválidos devuelven `400 VALIDATION_ERROR` con detalles `{ path, message }` en español. Un consorcio numéricamente válido que no existe devuelve `404 NOT_FOUND`, con mensaje `Consorcio no encontrado`. La validación del body se ejecuta antes del controlador; el parser JSON se ejecuta antes de esa validación.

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

La respuesta mantiene el envoltorio actual de `successResponse`: el resultado paginado, con sus propiedades `data` y `meta`, queda dentro del `data` de la respuesta HTTP. El cliente encuentra los registros en `data.data` y los metadatos en `data.meta`.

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

El ID usa las mismas reglas numéricas del listado. Se aceptan ceros iniciales: `/unidades/001` consulta la unidad `1`. Un ID inválido devuelve `400` con código `INVALID_ID`. Un ID válido que no existe devuelve `404` con este cuerpo:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Unidad funcional no encontrada"
  }
}
```

### Alta: `POST /unidades`

Ejemplo de cuerpo:

```json
{
  "piso_dpto": "PB D",
  "consorcio_id": 1
}
```

El servicio comprueba el consorcio, reserva un ID, construye el modelo y lo guarda en el repositorio mock. Con una instancia recién iniciada, responde `201 Created`:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB D", "consorcio_id": 1 }
}
```

La unidad creada aparece inmediatamente en el detalle y en el listado, con sus filtros y totales actualizados.

### Reemplazo: `PUT /unidades/:id`

PUT requiere los dos campos editables. Para reemplazar la unidad recién creada:

```json
{
  "piso_dpto": "PB E",
  "consorcio_id": 2
}
```

`PUT /unidades/4` responde `200 OK`:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB E", "consorcio_id": 2 }
}
```

Se conserva el ID y la cantidad de registros. Repetir el mismo PUT mantiene el resultado; si la unidad no existe, devuelve `404` y no crea otra.

### Edición parcial: `PATCH /unidades/:id`

PATCH admite uno o ambos campos editables. Por ejemplo:

```json
{
  "piso_dpto": "PB F"
}
```

Continuando el ejemplo anterior, `PATCH /unidades/4` responde `200 OK` y conserva el consorcio omitido:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB F", "consorcio_id": 2 }
}
```

También se puede enviar únicamente `consorcio_id` o enviar ambos campos. Cada PATCH trabaja sobre la versión actual de la unidad, conserva los campos omitidos y no reserva IDs nuevos. Se comprueba el consorcio cuando se envía ese campo.

### Baja: `DELETE /unidades/:id`

DELETE no requiere body. El servicio comprueba la existencia de la unidad y consulta si tiene residentes o reclamos vinculados. Si no tiene ninguno, retira la unidad del array y responde `200 OK` con el objeto eliminado:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB F", "consorcio_id": 2 }
}
```

La unidad deja de aparecer en las consultas y se actualizan los totales. Consultarla o eliminarla otra vez devuelve `404 NOT_FOUND`; su ID no se reutiliza.

Si existe al menos un residente **o** un reclamo vinculado, responde `409 Conflict` sin eliminar la unidad ni sus relaciones. Por ejemplo, `DELETE /unidades/1`:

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

Las unidades `1` y `2` tienen ambos tipos de vínculo; la `3` tiene residentes. Por eso las tres bajas originales están bloqueadas. Para probar una baja exitosa, crear primero una unidad nueva. La baja no elimina residentes ni reclamos en cascada.

### Respuestas HTTP

La implementación usa las funciones `successResponse(data)` y `errorResponse(code, message, details?)` de `src/utils/http-response.ts`, junto al middleware `errorHandler`. Los errores se construyen con la firma `new AppError(statusCode, code, message, details?)`. Los ejemplos de la guía de arquitectura siguen estas mismas utilidades.

| Situación | Estado | Código de error |
| --- | --- | --- |
| Listado válido, incluso vacío o fuera del rango de páginas | `200` | — |
| Unidad existente | `200` | — |
| Alta válida | `201` | — |
| Reemplazo, edición parcial o baja válida | `200` | — |
| Parámetro de consulta inválido | `400` | `INVALID_QUERY` |
| ID con formato inválido, cero o fuera del rango de enteros seguros | `400` | `INVALID_ID` |
| Cuerpo ausente, campos inválidos, adicionales o PATCH vacío | `400` | `VALIDATION_ERROR` |
| JSON malformado o valor primitivo rechazado por el parser | `400` | `INVALID_JSON` |
| ID válido sin unidad asociada o consorcio indicado inexistente | `404` | `NOT_FOUND` |
| Baja de una unidad con residentes o reclamos vinculados | `409` | `CONFLICT` |
| Cuerpo JSON que supera el límite del parser de Express | `413` | `PAYLOAD_TOO_LARGE` |
| Fallo interno inesperado | `500` | `INTERNAL_SERVER_ERROR` |

Ejemplo de POST o PUT sin `consorcio_id`:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos",
    "details": [
      {
        "path": ["consorcio_id"],
        "message": "El ID de consorcio debe ser un entero seguro positivo"
      }
    ]
  }
}
```

`express.json()` mantiene su límite de 100 KiB (102400 bytes). Cuando rechaza un cuerpo por tamaño, el manejador conserva el estado `413` y devuelve:

```json
{
  "success": false,
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "El cuerpo de la petición supera el tamaño permitido"
  }
}
```

Los errores internos conservan un mensaje genérico; no se exponen trazas ni errores del repositorio en el cuerpo HTTP.

### Comprobación manual

Con el backend recién iniciado, estas consultas usan los tres registros de `src/mocks/unidad-funcional.json`:

| Petición | Resultado esperado |
| --- | --- |
| `GET /unidades` | `200`, unidades `1`, `2` y `3`; página `1`, límite `10`, total `3`. |
| `GET /unidades?page=2&limit=2` | `200`, unidad `3`; total `3`, dos páginas. |
| `GET /unidades?sortBy=consorcio_id&order=desc` | `200`, unidades en orden `3`, `1`, `2`. |
| `GET /unidades?consorcio_id=1&piso_dpto=%20b%20` | `200`, unidad `2`; total filtrado `1`. |
| `GET /unidades?consorcio_id=1&sortBy=id&order=desc&page=2&limit=1` | `200`, unidad `1`; total filtrado `2`, dos páginas. |
| `GET /unidades?consorcio_id=999` | `200`, listado vacío, `total: 0` y `totalPages: 0`. |
| `GET /unidades/1` | `200`, unidad `1` con sus tres campos. |
| `GET /unidades/999` | `404`, `NOT_FOUND` y mensaje de unidad no encontrada. |
| `GET /unidades/1abc` | `400`, `INVALID_ID`. |
| `GET /unidades?page=0` | `400`, `INVALID_QUERY`. |
| `GET /unidades?page=1&page=1` | `400`, `INVALID_QUERY` por parámetro repetido. |
| `GET /unidades?page%5Bvalor%5D=1` | `400`, `INVALID_QUERY` por parámetro estructurado. |

Se pueden ejecutar desde Postman o, para consultas exitosas en PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/unidades?consorcio_id=1&sortBy=id&order=desc&page=2&limit=1' | ConvertTo-Json -Depth 6
Invoke-RestMethod -Uri 'http://localhost:3000/unidades/1' | ConvertTo-Json -Depth 6
```

En desarrollo local, la API se consulta directamente en el puerto `3000`, sin prefijo `/api`. La pantalla `/unidades` del frontend consume estos endpoints; su adaptador, navegación y formularios se describen en la [guía de Unidades Funcionales del frontend](./frontend.md#unidades-funcionales).

#### Recorrido de escritura en PowerShell

Con una instancia de prueba del backend iniciada, ejecutar el recorrido completo. Se usa el ID recibido para que también funcione si hubo altas anteriores:

```powershell
$api = 'http://localhost:3000'

$alta = Invoke-RestMethod -Method Post -Uri "$api/unidades" -ContentType 'application/json' -Body (@{ piso_dpto = 'PB D'; consorcio_id = 1 } | ConvertTo-Json)
$unidadId = $alta.data.id
$alta | ConvertTo-Json -Depth 6

Invoke-RestMethod -Uri "$api/unidades/$unidadId" | ConvertTo-Json -Depth 6

Invoke-RestMethod -Method Put -Uri "$api/unidades/$unidadId" -ContentType 'application/json' -Body (@{ piso_dpto = 'PB E'; consorcio_id = 2 } | ConvertTo-Json) | ConvertTo-Json -Depth 6

Invoke-RestMethod -Method Patch -Uri "$api/unidades/$unidadId" -ContentType 'application/json' -Body (@{ piso_dpto = 'PB F' } | ConvertTo-Json) | ConvertTo-Json -Depth 6

Invoke-RestMethod -Uri "$api/unidades?piso_dpto=PB&consorcio_id=2" | ConvertTo-Json -Depth 6

Invoke-RestMethod -Method Delete -Uri "$api/unidades/$unidadId" | ConvertTo-Json -Depth 6
```

El alta responde `201`; el resto, `200`. PUT cambia ambos campos, PATCH conserva `consorcio_id: 2` y DELETE devuelve la unidad retirada. Un GET posterior al ID eliminado devuelve `404`.

Para repetirlo mediante Nginx, usar `$api = 'http://localhost:5173/api'` con el entorno de producción del apartado Docker iniciado. Para los errores, se pueden enviar estas peticiones desde Postman con `Content-Type: application/json`:

| Petición | Body JSON | Resultado esperado |
| --- | --- | --- |
| `POST /unidades` | `{"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, falta el consorcio. |
| `POST /unidades` | `{"piso_dpto":"PB D","consorcio_id":"1"}` | `400 VALIDATION_ERROR`, no se convierte texto a número. |
| `POST /unidades` | `{"piso_dpto":"PB D","consorcio_id":999}` | `404 NOT_FOUND`, consorcio inexistente. |
| `PUT /unidades/1` | `{"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, PUT requiere ambos campos. |
| `PATCH /unidades/1` | `{}` | `400 VALIDATION_ERROR`, se exige algún campo editable. |
| `PATCH /unidades/1` | `{"id":99,"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, no se admite cambiar el ID. |
| `PATCH /unidades/999` | `{"piso_dpto":"PB D"}` | `404 NOT_FOUND`, unidad inexistente. |
| `DELETE /unidades/1` | Sin body. | `409 CONFLICT`, conserva la unidad y sus vínculos. |
| `DELETE /unidades/999` | Sin body. | `404 NOT_FOUND`. |

Los casos de escritura se prueban mediante HTTP: la interfaz sigue ofreciendo **Validar datos** y todavía no envía POST, PUT, PATCH ni DELETE.

## Pruebas

Se utiliza Vitest para modelo, esquemas, repositorios y servicio, y Supertest para comprobar los endpoints a través de la aplicación Express y sus middlewares reales. Las pruebas están en `backend/tests/`, fuera de `src/`, y no se incluyen en el build de producción. La implementación se desarrolló con ciclos RED y GREEN por funcionalidad y refactores cuando aportaban una mejora concreta. Los tests usan repositorios mock y no necesitan PostgreSQL.

Para ejecutar un archivo específico:

```bash
pnpm --filter @civitas/backend test tests/models/unidad-funcional.model.test.ts
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts
pnpm --filter @civitas/backend test tests/services/unidad-funcional.service.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.test.ts
```

Para comprobar las validaciones y cada endpoint de escritura por separado:

```bash
pnpm --filter @civitas/backend test tests/validators/unidad-funcional.schema.test.ts
pnpm --filter @civitas/backend test tests/validators/unidad-funcional.schema.edicion.test.ts
pnpm --filter @civitas/backend test tests/middlewares/validate-body.middleware.test.ts
pnpm --filter @civitas/backend test tests/middlewares/error-handler.middleware.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.creacion.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.reemplazo.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.actualizacion.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.baja.test.ts
```

Los tests de creación, edición y baja de repositorio y servicio están separados en archivos `.creacion.test.ts`, `.edicion.test.ts` y `.baja.test.ts`. También se pueden ejecutar todas las pruebas de una capa:

```bash
pnpm --filter @civitas/backend test tests/repositories
pnpm --filter @civitas/backend test tests/services
```

Para comprobar una parte del repositorio:

```bash
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts -t "findById"
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: paginación"
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: ordenamiento"
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: filtros"
```

Para ejecutar la suite del backend y comprobar su compilación:

```bash
pnpm --filter @civitas/backend test
pnpm --filter @civitas/backend build
```

Para mantener Vitest abierto al editar:

```bash
pnpm --filter @civitas/backend test:watch
```

El build comprueba los tipos de `src`, pero no los de `tests`. Para comprobar también los tests en PowerShell:

```powershell
Push-Location backend
try {
  $archivosBackend = @(rg --files src tests -g '*.ts')
  pnpm exec tsc --ignoreConfig --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --strict --esModuleInterop --skipLibCheck --resolveJsonModule @archivosBackend
} finally {
  Pop-Location
}
```

Este comando requiere `rg` (ripgrep), además de las dependencias instaladas. `--ignoreConfig` permite enumerar los archivos explícitamente con la versión de TypeScript usada por el proyecto; el comando repite sus opciones de compilación sin emitir archivos.

## Docker

### Desarrollo

Con Docker Desktop iniciado y el motor Linux activo:

```bash
docker compose up --build --detach --wait
docker compose ps
docker compose exec -T backend pnpm test
```

Para ejecutar solo las pruebas HTTP dentro del contenedor:

```bash
docker compose exec -T backend pnpm test tests/routes
```

El Compose levanta PostgreSQL, backend y frontend. Tanto las consultas como las escrituras del CRUD se resuelven en memoria; estos endpoints no usan PostgreSQL aunque el contenedor esté iniciado. Los archivos locales de `backend/` se montan para el desarrollo y las dependencias se mantienen en volúmenes internos. Con los puertos predeterminados, la API está disponible en `http://localhost:3000/unidades`.

Para consultar los logs y retirar los contenedores conservando el volumen de PostgreSQL:

```bash
docker compose logs --tail 100 backend
docker compose down
```

### Comprobación local de producción

La imagen de producción compila TypeScript, incluye los fixtures y ejecuta `node dist/server.js` con el usuario `node`, sin montar el código local. La suite se ejecuta en desarrollo; la imagen de producción se comprueba mediante peticiones HTTP.

Para reproducir la comprobación con los valores locales de `.env.example`, detener primero el entorno de desarrollo y usar un proyecto separado:

```bash
docker compose down
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml up --build --detach --wait
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml ps
```

Esto no modifica el `.env` de la raíz. Los comandos suponen que no hay variables de entorno de la terminal que sobrescriban los valores del ejemplo. La API directa queda en `http://localhost:3000/unidades`; Nginx queda en el puerto `5173` y reenvía `http://localhost:5173/api/unidades` al backend quitando el prefijo `/api`. Lo mismo aplica a `/api/unidades/1` y a los parámetros del listado.

Se pueden repetir las consultas y el recorrido de escritura contra ambas direcciones. Por ejemplo, en PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades?consorcio_id=1&order=desc' | ConvertTo-Json -Depth 6
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades/1' | ConvertTo-Json -Depth 6
```

Para consultar los logs y finalizar la comprobación:

```bash
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml logs --tail 100 backend
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml down
```

Los volúmenes de PostgreSQL de desarrollo y producción quedan separados y se conservan al ejecutar `down`. Esto no conserva las escrituras del mock: su estado está en el proceso del backend y se reinicia al volver a levantarlo.

### Reconexión del proxy y prueba de integración

[frontend/nginx.conf](../frontend/nginx.conf) define un upstream compartido por `/api/` y `/health`. Usa `resolve`, una zona de memoria compartida y el DNS interno de Docker (`127.0.0.11`), con una vigencia de 5 segundos para las respuestas DNS. Cuando el servicio `backend` cambia de IP, Nginx actualiza el destino sin requerir un reinicio ni una recarga manual.

Esta configuración requiere Nginx 1.27.3 o superior; se verificó con Nginx 1.31.8 en la imagen `nginx:alpine` del Dockerfile. `/api/` conserva la eliminación del prefijo, las rutas y los parámetros de consulta; `/health` sigue llegando al endpoint de salud del backend.

Con Node y Docker Desktop iniciado en modo Linux, ejecutar desde la raíz:

```bash
node --test tests/docker/nginx-backend.test.mjs
```

La prueba versionada usa `node:test` y se ejecuta por separado de Vitest y de `pnpm test`. Construye las imágenes de producción de backend y frontend, inicia contenedores en una red exclusiva y publica Nginx en un puerto temporal de `127.0.0.1`. No requiere un `.env`, PostgreSQL ni volúmenes.

Primero verifica `/api/health`, `/health`, listado con filtros, orden y paginado, búsqueda con espacios codificados, detalle, acceso directo a una ruta SPA y un recurso JavaScript compilado. Después inicia otro backend con IP distinta, retira el original y repite las comprobaciones sin recargar Nginx. Las peticiones HTTP tienen un timeout explícito que mantiene Node activo hasta leer la respuesta completa; la reconexión se espera mediante reintentos durante 15 segundos.

El resultado esperado es una prueba aprobada, sin fallos ni cancelaciones. Al finalizar se retiran los contenedores, la red y las etiquetas de imágenes creadas por esa ejecución. No modifica ni detiene los servicios de Compose existentes. Esta prueba cubre la reconexión y las rutas; las validaciones y escrituras del CRUD se cubren con las suites del backend y el recorrido HTTP anterior.

## Verificación y alcance

La revisión del CRUD del 6 de noviembre de 2026 incluyó:

- **390 tests del backend en 20 archivos y 224 del frontend en 19 archivos aprobados localmente**: 614 en total. La prueba Docker de reconexión se ejecuta por separado.
- Compilación de ambos paquetes y comprobación estricta de tipos de las fuentes y tests del backend.
- Construcción de las imágenes de desarrollo y producción, comprobación de la suite del backend en el contenedor de desarrollo y revisión de `nginx -t`. El backend de producción corre como usuario `node`, con fixtures compilados y sin montar el código local.
- Recorridos HTTP completos en el compilado local, Docker de desarrollo, producción directa y producción mediante Nginx, también con PostgreSQL detenido. Cada recorrido verificó 154 peticiones y 901 aserciones, incluyendo concurrencia, validaciones, errores, búsquedas y conservación del estado. Después de corregir el proxy se repitió el recorrido completo mediante Nginx.
- Respuestas `413 PAYLOAD_TOO_LARGE` en POST, PUT y PATCH con cuerpos de 110000 caracteres, verificadas mediante el proxy de producción. Se conservaron los registros y la secuencia de IDs, y un alta válida posterior funcionó.
- Reinicio de los backends con restauración de los fixtures y la secuencia inicial; conservación de los diez archivos JSON y ausencia de operaciones sobre la base de datos real.
- **57 comprobaciones de navegador en desarrollo y 57 en producción**, en anchos de 320 a 1280 px, sin errores de JavaScript ni peticiones de escritura desde los formularios.
- Prueba automatizada de cambio de IP del backend aprobada sin recargar Nginx. La espera HTTP también se verificó con una primera petición bloqueada simulada; la configuración anterior de Nginx siguió fallando por reconexión, sin cancelaciones del test.

Los recorridos HTTP y de navegador fueron comprobaciones puntuales; la prueba versionada de Docker es la indicada arriba. Los entornos de revisión se cerraron conservando los volúmenes de PostgreSQL; los recursos temporales de la prueba de reconexión se retiraron.

Este alcance completa el CRUD **del backend mock**. La interfaz integra listado, detalle y precarga de edición, y permite validar formularios sin guardar; conectar sus acciones de escritura a los endpoints existentes queda pendiente de integración frontend/backend. La persistencia real con Prisma y la autenticación real quedan fuera de esta tarea. La revisión de la implementación por **Martín Alcaraz sigue pendiente**.

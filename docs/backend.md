# Backend de Civitas

## Requisitos

Las versiones de Node.js y pnpm y la instalación de dependencias están en el [README](../README.md). Los comandos de esta guía se ejecutan desde la raíz del repositorio.

## Desarrollo

Desde la raíz del repositorio:

```bash
pnpm --filter @civitas/backend dev
```

El servidor queda disponible en `http://localhost:3000`.

## Puertos del backend

`PORT` indica en qué puerto escucha Express. Si no se configura, usa `3000`.

- **Con pnpm:** se configura en `backend/.env`. Con `PORT=3000`, la API está en `http://localhost:3000/api`.
- **Con Docker Compose:** Express escucha en el puerto `3000` del contenedor. `BACKEND_PORT`, en el `.env` de raíz, elige por qué puerto de tu computadora accedés a él. Docker conecta ambos puertos.
- **En Render:** se usa `PORT=10000`. Se accede mediante la URL HTTPS pública del servicio, sin agregar ese puerto. Allí no se usa `BACKEND_PORT`.

Por ejemplo, con `BACKEND_PORT=4000`, Docker recibe la consulta en `http://localhost:4000/api/health` y la envía a Express en el puerto `3000` del contenedor. No hay que cambiar `PORT` para cambiar el puerto de entrada de Docker.

## Cómo llega una consulta del frontend al backend

El frontend consulta rutas que empiezan con `/api`, como `/api/unidades`. El servidor que entrega la página recibe esas consultas y las reenvía al backend. Ese reenvío se llama **proxy**.

- **En desarrollo, Vite ya hace el reenvío.** Una consulta a `http://localhost:5173/api/unidades` llega al backend en `http://localhost:3000/api/unidades`. Para cambiar el backend de destino, se configura `API_PROXY_TARGET` antes de iniciar Vite.
- **En Docker de producción, Nginx ya hace el reenvío** al servicio `backend:3000`, manteniendo la ruta `/api/unidades`.
- **En Vercel, el reenvío está configurado** en [`frontend/vercel.json`](../frontend/vercel.json). La regla `/api/:path*` reenvía las solicitudes a Render; la regla `/(.*)` sirve `index.html` para las rutas de React Router. El proyecto de Vercel usa `frontend` como directorio raíz.

Así, el navegador consulta la API en la misma dirección desde la que abrió el frontend y no necesita permisos CORS para ese recorrido. CORS sigue habilitado en el backend; su retiro está pendiente. Si el frontend consulta directamente otra dirección, como la URL de Render, sí necesita que el backend permita ese origen mediante CORS.

## Base de datos

La API usa datos de prueba en memoria y los cambios se pierden al reiniciarla. Todavía no se conecta a PostgreSQL ni a Supabase. `DATABASE_URL` es un ejemplo reservado para la Fase 2; completar esa variable por sí solo no conecta la aplicación a una base de datos.

## Bienvenida de la API

`GET /` responde `200` con una bienvenida en JSON:

```json
{
  "success": true,
  "data": {
    "servicio": "Civitas API",
    "mensaje": "El servidor está en ejecución",
    "health": "/api/health"
  }
}
```

Esta respuesta identifica al servicio al abrir su URL principal. Render sigue usando `/api/health` para comprobar su salud.

## Verificación de salud

```text
GET http://localhost:3000/api/health
```

La respuesta exitosa tiene estado HTTP `200` y devuelve un objeto JSON con el estado del servidor.

## Despliegue en Render

**Verificado el 20/11/2026.** API pública: [https://civitas-api-75xq.onrender.com](https://civitas-api-75xq.onrender.com/). Salud: [/api/health](https://civitas-api-75xq.onrender.com/api/health).

Configuración usada para publicar el prototipo:

| Opción | Valor |
| --- | --- |
| Repositorio y rama | `CivitasTFI/Civitas`, rama `develop`. |
| Construcción | Docker, con `backend/Dockerfile` y contexto `.` (raíz del repositorio). Root Directory vacío. |
| Arranque | Docker Command vacío: se usa `node dist/server.js`, definido en el Dockerfile. |
| Variables | `NODE_ENV=production` y `PORT=10000`. No se necesitan credenciales de Supabase ni `DATABASE_URL` para esta API mock. |
| Salud | Health Check Path: `/api/health`. |
| Publicación automática | `On Commit`, desde la rama `develop`. |

**Despliegue confirmado en Render:** 20/11/2026, commit [`54512f0`](https://github.com/CivitasTFI/Civitas/commit/54512f00061f1298067c9f3795edb5d503f7cb9b) (`docs: documenta la respuesta de bienvenida de la api`), marcado como **Live** en `develop`. El evento indica que se publicó automáticamente al recibir el commit.

Resultados de las consultas a la URL pública:

| Comprobación | Resultado |
| --- | --- |
| `GET /` | `200`, JSON con `success: true` y bienvenida de Civitas API. |
| `GET /api/health` | `200`, JSON con `success: true` y estado `Funcionando correctamente`. |
| `GET /api/consorcios`, `/api/unidades`, `/api/residentes`, `/api/profesionales` y `/api/reclamos` | Los cinco listados respondieron `200`, con JSON y `success: true`. |
| `GET /api/no-existe` | `404`, JSON con `success: false` y código `NOT_FOUND`. |

También se probó el frontend local con el proxy de Vite apuntando a Render mediante `API_PROXY_TARGET=https://civitas-api-75xq.onrender.com`. Se abrió el listado y un detalle de Unidades; desde los formularios se creó la unidad `4`, del consorcio `1`, con `piso_dpto: "Prueba Render 1747"`, y se cambió a `"Render 1747 editada"`. Ambas acciones mostraron confirmación. Las consultas posteriores desde Vite y directamente a Render devolvieron la misma unidad actualizada con estado `200`. Esto confirma que el guardado llegó al backend publicado. Al terminar se detuvo Vite.

La API guarda los cambios en memoria: la unidad de prueba puede desaparecer al reiniciar o volver a desplegar el servicio. Supabase todavía no participa en este recorrido. En el plan Free, Render suspende el servicio después de 15 minutos sin tráfico y puede tardar alrededor de un minuto en reactivarlo. Si la primera consulta del frontend agota su tiempo de espera, esperar a que responda la salud y reintentar. [Límites del plan Free](https://render.com/docs/free).

## Despliegue en Vercel

La aplicación está publicada en [https://civitas-navy.vercel.app/](https://civitas-navy.vercel.app/). Vercel sirve el frontend y aplica las reglas de [`frontend/vercel.json`](../frontend/vercel.json): primero reenvía `/api/...` a Render y luego envía las demás rutas a `index.html`, para que se puedan abrir o recargar rutas internas.

**Comprobación realizada el 10/12/2026:** la página principal respondió `200`; `/api/health` respondió `200` con `success: true`; `/profesionales/1` respondió `200` con HTML; y `/api/profesionales?page=1&limit=1` respondió `200` con JSON. Esto confirma el acceso al frontend, la recarga de una ruta interna, el proxy de salud y una consulta de lectura. No se repitió en esta comprobación el recorrido CRUD completo a través de Vercel.

El despliegue se configura desde el proyecto de Vercel conectado a la rama `develop`. Para revisar o cambiar el destino de la API, editar `frontend/vercel.json` y desplegar nuevamente. La aprobación del revisor de la tarea no está registrada en esta guía.

## Build y ejecución

```bash
pnpm --filter @civitas/backend build
pnpm --filter @civitas/backend start
```

La compilación genera `backend/dist/` y copia los fixtures JSON a `dist/mocks/` para que la API compilada pueda consultarlos. El backend separa rutas, controladores, servicios, repositorios, modelos, middlewares, tipos y utilidades dentro de `src`.

## Arquitectura y Guía de Desarrollo

Para consultar la especificación completa del patrón arquitectónico, el flujo de datos, la separación de responsabilidades (SRP) y los ejemplos paso a paso para cada integrante del equipo, consultar la [Guía de Arquitectura del Backend](./arquitectura-backend.md).

## Contrato de Profesionales

La API de Profesionales ofrece listado paginado con filtros, detalle y CRUD mock completo en memoria. Las rutas, **cuerpos obligatorios** de POST/PUT/PATCH, respuestas y reglas de ID están en la [guía de Profesionales](profesionales-docs.md).

| Método y ruta | Operación | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/profesionales` | Listar con filtros y orden por `id`. | `200`, `{ data, meta }` dentro de `data`. |
| `GET /api/profesionales/:id` | Consultar un profesional. | `200`, profesional dentro de `data`. |
| `POST /api/profesionales` | Alta; cuerpo con `nombre`, `apellido`, `dni`, `email`, `matricula`, `especialidad` (y `telefono` opcional). | `201`, profesional en `data`. |
| `PUT /api/profesionales/:id` | Reemplazo completo con el mismo cuerpo que el alta. | `200`, profesional en `data`. |
| `PATCH /api/profesionales/:id` | Actualización parcial; al menos un campo. | `200`, profesional en `data`. |
| `DELETE /api/profesionales/:id` | Baja sin cuerpo. | `200`, `data.message` de confirmación. |

## Contrato de Residentes

La API de Residentes ofrece detalle, alta, edición parcial mediante PUT, baja y un listado paginado con filtros. Las rutas, cuerpos y respuestas están documentados en la [guía de Residentes](residentes-docs.md).

## Contrato de Unidades Funcionales

Está implementado el CRUD mock completo de Unidades Funcionales. Puede probarse iniciando solo el backend, sin levantar PostgreSQL ni el frontend. Todas las rutas públicas llevan el prefijo `/api`, tanto al consultar el backend directamente como a través de Vite o Nginx. Las páginas del frontend mantienen sus rutas sin ese prefijo.

| Método y ruta | Operación | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/unidades` | Listar con filtros, ordenamiento y paginación. | `200`, resultado paginado dentro de `data`. |
| `GET /api/unidades/:id` | Consultar una unidad. | `200`, unidad dentro de `data`. |
| `POST /api/unidades` | Crear con ID generado por el backend. | `201`, unidad creada dentro de `data`. |
| `PUT /api/unidades/:id` | Reemplazar los dos campos editables. | `200`, unidad actualizada dentro de `data`. |
| `PATCH /api/unidades/:id` | Actualizar uno o ambos campos editables. | `200`, unidad actualizada dentro de `data`. |
| `DELETE /api/unidades/:id` | Eliminar una unidad sin vínculos. | `200`, unidad eliminada dentro de `data`. |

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
| `repositories/unidad-funcional.repository.ts` | Contrato asíncrono de consulta y persistencia (`save`, `update`, `delete`), sin dependencias de Express. |
| `repositories/mock-unidad-funcional.repository.ts` | Inicialización desde el fixture, estado y secuencia de IDs del singleton, consultas con `paginateMock` y `findMockByKey`, y escrituras en el array en memoria. |
| `repositories/unidad-funcional-referencias.repository.ts` | Contrato de consulta de consorcios y vínculos con residentes y reclamos. |
| `repositories/mock-unidad-funcional-referencias.repository.ts` | Consulta los datos iniciales de consorcios y residentes, y los reclamos vigentes en memoria. |
| `repositories/mock-reclamo-unidad.repository.ts` | Comparte las instancias en memoria de Reclamos y Unidades entre sus routers. |
| `validators/unidad-funcional.schema.ts` | Esquemas Zod estrictos de creación, reemplazo y actualización parcial, junto a sus tipos de entrada. |
| `middlewares/validate-body.middleware.ts` | Valida el cuerpo con el esquema recibido y entrega sus errores al manejador HTTP. |
| `services/unidad-funcional.service.ts` | Casos de uso del CRUD, existencia del consorcio y bloqueo de bajas con vínculos, mediante las interfaces recibidas por constructor. |
| `controllers/unidad-funcional.controller.ts` | Conversión y validación de parámetros HTTP, llamada al servicio y respuesta unificada. |
| `routes/unidad-funcional.routes.ts` | Router singleton, composición de dependencias y registro de los seis endpoints y sus validadores. |

El router de la entidad está registrado en `src/routes/index.ts` bajo `/unidades`. `src/app.ts` monta el router principal con `app.use("/api", crearRouter())`, por lo que su dirección pública es `/api/unidades`. Los demás módulos heredan ese mismo prefijo. El repositorio filtra antes de paginar, sin modificar los fixtures ni el helper compartido. La consulta individual convierte el ID de la URL a número antes de buscarlo, porque `findMockByKey` compara con igualdad estricta. El servicio recibe las interfaces de los repositorios por constructor y no depende de Express ni de Prisma.

### Persistencia y aislamiento

`crearApp()` construye una aplicación Express con su propio router principal, mientras que las dependencias de Unidades Funcionales se crean una sola vez en el módulo de rutas. Por eso, las peticiones comparten el estado del repositorio singleton aunque se creen varias aplicaciones dentro del mismo proceso. El servidor mantiene ese estado durante su ejecución.

Los fixtures se usan para inicializar el estado. `save`, `update` y `delete` modifican únicamente el array del repositorio: no reescriben los JSON de `src/mocks/` ni los de `dist/mocks/`, y no usan PostgreSQL, Prisma ni migraciones. Las consultas de consorcios y vínculos con residentes leen los fixtures. Los vínculos con reclamos se consultan en el repositorio en memoria.

Al actualizar una unidad, el repositorio aplica los campos recibidos sobre el registro vigente y conserva su ID.

Los IDs nuevos se reservan de forma creciente a partir del mayor ID del fixture; con los datos actuales, el primero es `4`. No se reutilizan IDs eliminados y las altas concurrentes reciben IDs distintos. Los rechazos por validación o consorcio inexistente no consumen un ID.

Reiniciar el proceso, recrear el contenedor o recargar el servidor con `tsx watch` restaura los registros originales y la secuencia inicial.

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

### Listado: `GET /api/unidades`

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

Ejemplo de `GET /api/unidades?page=1&limit=2&sortBy=id&order=asc` con los fixtures actuales, estado `200`:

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

### Detalle: `GET /api/unidades/:id`

Un ID válido existente devuelve `200` con todos los campos de la entidad:

```json
{
  "success": true,
  "data": { "id": 1, "piso_dpto": "3° A", "consorcio_id": 1 }
}
```

El ID usa las mismas reglas numéricas del listado. Se aceptan ceros iniciales: `/api/unidades/001` consulta la unidad `1`. Un ID inválido devuelve `400` con código `INVALID_ID`. Un ID válido que no existe devuelve `404` con este cuerpo:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Unidad funcional no encontrada"
  }
}
```

### Alta: `POST /api/unidades`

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

### Reemplazo: `PUT /api/unidades/:id`

PUT requiere los dos campos editables. Para reemplazar la unidad recién creada:

```json
{
  "piso_dpto": "PB E",
  "consorcio_id": 2
}
```

`PUT /api/unidades/4` responde `200 OK`:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB E", "consorcio_id": 2 }
}
```

Se conserva el ID y la cantidad de registros. Repetir el mismo PUT mantiene el resultado; si la unidad no existe, devuelve `404` y no crea otra.

### Edición parcial: `PATCH /api/unidades/:id`

PATCH admite uno o ambos campos editables. Por ejemplo:

```json
{
  "piso_dpto": "PB F"
}
```

Continuando el ejemplo anterior, `PATCH /api/unidades/4` responde `200 OK` y conserva el consorcio omitido:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB F", "consorcio_id": 2 }
}
```

También se puede enviar únicamente `consorcio_id` o enviar ambos campos. Cada PATCH trabaja sobre la versión actual de la unidad, conserva los campos omitidos y no reserva IDs nuevos. Se comprueba el consorcio cuando se envía ese campo.

### Baja: `DELETE /api/unidades/:id`

DELETE no requiere body. El servicio comprueba la existencia de la unidad y consulta si tiene residentes o reclamos vinculados. Si no tiene ninguno, retira la unidad del array y responde `200 OK` con el objeto eliminado:

```json
{
  "success": true,
  "data": { "id": 4, "piso_dpto": "PB F", "consorcio_id": 2 }
}
```

La unidad deja de aparecer en las consultas y se actualizan los totales. Consultarla o eliminarla otra vez devuelve `404 NOT_FOUND`; su ID no se reutiliza.

Si existe al menos un residente **o** un reclamo vinculado, responde `409 Conflict` sin eliminar la unidad ni sus relaciones. Por ejemplo, `DELETE /api/unidades/1`:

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

Las unidades `1` y `2` tienen ambos tipos de vínculo al iniciar el backend. La unidad `3` tiene residentes. Por eso las tres bajas originales están bloqueadas.

La comprobación usa el estado actual de Reclamos en memoria. Para probarla, creá una unidad nueva y asociá un reclamo. El intento de borrar la unidad devuelve `409` con `reclamos: true` en `error.details`. Después de eliminar o reasignar el reclamo, la baja devuelve `200` si la unidad queda sin vínculos.

El backend procesa por turno las escrituras de Reclamos y las bajas de Unidades. Cada operación completa la comprobación y la escritura antes de que empiece la siguiente.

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
| `GET /api/unidades` | `200`, unidades `1`, `2` y `3`; página `1`, límite `10`, total `3`. |
| `GET /api/unidades?page=2&limit=2` | `200`, unidad `3`; total `3`, dos páginas. |
| `GET /api/unidades?sortBy=consorcio_id&order=desc` | `200`, unidades en orden `3`, `1`, `2`. |
| `GET /api/unidades?consorcio_id=1&piso_dpto=%20b%20` | `200`, unidad `2`; total filtrado `1`. |
| `GET /api/unidades?consorcio_id=1&sortBy=id&order=desc&page=2&limit=1` | `200`, unidad `1`; total filtrado `2`, dos páginas. |
| `GET /api/unidades?consorcio_id=999` | `200`, listado vacío, `total: 0` y `totalPages: 0`. |
| `GET /api/unidades/1` | `200`, unidad `1` con sus tres campos. |
| `GET /api/unidades/999` | `404`, `NOT_FOUND` y mensaje de unidad no encontrada. |
| `GET /api/unidades/1abc` | `400`, `INVALID_ID`. |
| `GET /api/unidades?page=0` | `400`, `INVALID_QUERY`. |
| `GET /api/unidades?page=1&page=1` | `400`, `INVALID_QUERY` por parámetro repetido. |
| `GET /api/unidades?page%5Bvalor%5D=1` | `400`, `INVALID_QUERY` por parámetro estructurado. |

Se pueden ejecutar desde Postman o, para consultas exitosas en PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/unidades?consorcio_id=1&sortBy=id&order=desc&page=2&limit=1' | ConvertTo-Json -Depth 6
Invoke-RestMethod -Uri 'http://localhost:3000/api/unidades/1' | ConvertTo-Json -Depth 6
```

En desarrollo local, la API se consulta directamente en el puerto `3000` con el prefijo `/api`. Vite y Nginx conservan ese prefijo al reenviar las consultas. Las peticiones al backend sin `/api` reciben `404`. La pantalla `/unidades` consume estos endpoints. Su navegación y sus formularios se describen en la [guía de Unidades Funcionales del frontend](./frontend.md#unidades-funcionales).

#### Recorrido de escritura en PowerShell

Con una instancia de prueba del backend iniciada, ejecutar el recorrido completo. Se usa el ID recibido para que también funcione si hubo altas anteriores:

```powershell
$api = 'http://localhost:3000/api'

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
| `POST /api/unidades` | `{"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, falta el consorcio. |
| `POST /api/unidades` | `{"piso_dpto":"PB D","consorcio_id":"1"}` | `400 VALIDATION_ERROR`, no se convierte texto a número. |
| `POST /api/unidades` | `{"piso_dpto":"PB D","consorcio_id":999}` | `404 NOT_FOUND`, consorcio inexistente. |
| `PUT /api/unidades/1` | `{"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, PUT requiere ambos campos. |
| `PATCH /api/unidades/1` | `{}` | `400 VALIDATION_ERROR`, se exige algún campo editable. |
| `PATCH /api/unidades/1` | `{"id":99,"piso_dpto":"PB D"}` | `400 VALIDATION_ERROR`, no se admite cambiar el ID. |
| `PATCH /api/unidades/999` | `{"piso_dpto":"PB D"}` | `404 NOT_FOUND`, unidad inexistente. |
| `DELETE /api/unidades/1` | Sin body. | `409 CONFLICT`, conserva la unidad y sus vínculos. |
| `DELETE /api/unidades/999` | Sin body. | `404 NOT_FOUND`. |

Los formularios del frontend ya permiten crear y editar mediante POST y PUT. La baja y la edición parcial se pueden probar por HTTP; ver la [guía de formularios](./frontend.md#alcance-de-los-formularios).

## Contrato de Consorcios

Consorcios tiene un CRUD en memoria. Cada registro contiene `id`, `nombre`, `calle`, `numero` y `ciudad`. El repositorio asigna IDs crecientes a partir del mayor ID del fixture, sin reutilizar los eliminados. Con los fixtures iniciales, la primera alta recibe el ID `3`. Reiniciar el backend restaura los datos y la secuencia originales.

| Método y ruta | Operación | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/consorcios` | Listar con filtros, ordenamiento y paginación. | `200`, resultado paginado dentro de `data`. |
| `GET /api/consorcios/:id` | Consultar un consorcio. | `200`, consorcio dentro de `data`. |
| `POST /api/consorcios` | Crear con ID generado por el backend. | `201`, consorcio creado dentro de `data`. |
| `PUT /api/consorcios/:id` | Reemplazar los cuatro campos editables. | `200`, consorcio actualizado dentro de `data`. |
| `PATCH /api/consorcios/:id` | Actualizar uno o más campos editables. | `200`, consorcio actualizado dentro de `data`. |
| `DELETE /api/consorcios/:id` | Eliminar el registro. | `200`, `data: { "mensaje": "Consorcio eliminado" }`. |

### Consultas de Consorcios

| Parámetro | Valor predeterminado | Comportamiento |
| --- | --- | --- |
| `page` | `1` | Entero seguro positivo. |
| `limit` | `10` | Entero seguro positivo, sin un máximo adicional configurado. |
| `sortBy` | `id` | Campo numérico: `id` o `numero`. |
| `order` | `asc` | Dirección: `asc` o `desc`. |
| `nombre`, `calle`, `ciudad` | Sin filtro | Coincidencia parcial sin distinguir mayúsculas; se recortan los extremos de la búsqueda. |

Los filtros se combinan antes de ordenar y paginar. Un filtro de texto vacío equivale a no filtrar. El resultado tiene el formato `{ "success": true, "data": { "data": [], "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } } }`; los metadatos reflejan los registros filtrados. Una página posterior a la última devuelve una lista vacía.

Los parámetros reconocidos deben tener un único valor de texto. Los valores inválidos, repetidos o enviados como arrays u objetos responden `400 INVALID_QUERY`. Las claves de consulta desconocidas se ignoran. Por ejemplo: `GET /api/consorcios?ciudad=Buenos%20Aires&sortBy=numero&order=desc&page=1&limit=10`.

### Escrituras de Consorcios

Enviar JSON con `Content-Type: application/json`:

| Campo | POST y PUT | PATCH | Regla |
| --- | --- | --- | --- |
| `nombre`, `calle`, `ciudad` | Obligatorios. | Opcionales. | Textos no vacíos; se recortan sus espacios exteriores antes de guardar. |
| `numero` | Obligatorio. | Opcional. | Entero entre `1` y `9999`, ambos inclusive. No se convierte desde texto. |
| `id` y otros campos desconocidos | POST los ignora; PUT los rechaza. | Rechazados. | El ID lo administra el backend. |

`crearConsorcioSchema` valida POST. `reemplazarConsorcioSchema` exige los cuatro campos y rechaza claves desconocidas en PUT. `actualizarConsorcioSchema` permite omitir campos en PATCH, pero exige al menos uno: `{}` no es válido. Los tres esquemas exigen que `numero` sea un entero entre `1` y `9999`, ambos inclusive. Ambos métodos de edición conservan el ID y comparten el caso de uso `ConsorcioService.actualizar`; sus diferencias se validan en las rutas.

Ejemplo de cuerpo para POST o PUT:

```json
{ "nombre": "Torre Sol", "calle": "Av. Mitre", "numero": 500, "ciudad": "Buenos Aires" }
```

La respuesta de creación es `{ "success": true, "data": { "id": 3, "nombre": "Torre Sol", "calle": "Av. Mitre", "numero": 500, "ciudad": "Buenos Aires" } }` si no hubo altas previas. Para una edición parcial puede enviarse únicamente `{ "nombre": "Torre Sol renovada" }` mediante PATCH.

Los IDs de la URL deben contener solo dígitos y representar enteros seguros positivos; se aceptan ceros iniciales. Un ID inválido devuelve `400 INVALID_ID`. Consultar, editar o eliminar un registro inexistente devuelve `404 NOT_FOUND`, con mensaje `Consorcio no encontrado`. Los cuerpos inválidos responden `400 VALIDATION_ERROR` con detalles `{ path, message }`.

La baja elimina el registro del array de Consorcios. Actualmente no comprueba relaciones ni elimina unidades vinculadas. Las consultas de existencia de consorcios del módulo de Unidades siguen usando el fixture, como se describe en su apartado de persistencia.

## Contrato de Reclamos

La API de Reclamos permite listar y consultar por ID con `GET`, crear con `POST /api/reclamos` y dar de baja con `DELETE /api/reclamos/:id`. La edición usa únicamente `PATCH /api/reclamos/:id`, que admite uno o todos los campos editables. Los cambios se guardan en memoria hasta que se reinicia el backend.

Cada reclamo requiere un `consorcio_id` existente. `unidad_funcional_id` es opcional; se omite o envía como `null` para reclamos generales sobre espacios comunes. Si se informa una unidad, la API comprueba que exista y pertenezca al consorcio indicado; devuelve `404 NOT_FOUND` si no existe y `400 INVALID_RELATION` si pertenece a otro consorcio.

### Consultas de Reclamos

| Parámetro | Valor predeterminado | Comportamiento |
| --- | --- | --- |
| `page`, `limit` | `1`, `10` | Enteros seguros positivos, sin un máximo adicional configurado para `limit`. |
| `sortBy` | `id` | Campo numérico: `id` o `unidad_funcional_id`. |
| `order` | `asc` | Dirección: `asc` o `desc`. |
| `titulo` | Sin filtro | Coincidencia parcial sin distinguir mayúsculas; se recortan los extremos de la búsqueda. |
| `estado` | Sin filtro | Uno de los estados exactos enumerados debajo. |
| `tipo_reclamo` | Sin filtro | `Mantenimiento` o `Convivencia`. |
| `unidad_funcional_id` | Sin filtro | Coincidencia exacta con un entero seguro positivo. |
| `consorcio_id` | Sin filtro | Coincidencia exacta con el ID numérico del consorcio. |
| `fecha_desde` | Sin filtro | Fecha mínima incluida, interpretada con `new Date(valor)`. |
| `fecha_hasta` | Sin filtro | Incluye hasta las 23:59:59.999 UTC del día indicado. |

Los estados admitidos son `Abierto`, `En Licitacion`, `Adjudicado`, `En Tramite Admin`, `Resuelto` y `Cancelado`, con esa escritura exacta. Para las fechas, usar un formato ISO, por ejemplo `2026-10-01`; el controlador rechaza los valores que no puede convertir a una fecha válida. No valida que `fecha_desde` sea anterior a `fecha_hasta`.

Los filtros se combinan antes de ordenar y paginar. La respuesta de listado usa el envoltorio `{ "success": true, "data": { "data": [...], "meta": { "page": 1, "limit": 10, "total": 2, "totalPages": 1 } } }`. Los parámetros reconocidos repetidos, estructurados o con valores inválidos devuelven `400 INVALID_QUERY`; las claves desconocidas se ignoran.

Ejemplo: `GET /api/reclamos?estado=Abierto&tipo_reclamo=Mantenimiento&fecha_desde=2026-10-01&fecha_hasta=2026-10-31&page=1&limit=10`.

### Detalle y errores de Reclamos

`GET /api/reclamos/1` devuelve `200` con esta representación del fixture:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "titulo": "Filtración en baño",
    "descripcion": "Humedad en techo del baño principal, posible rotura de cañería del piso superior.",
    "estado": "En Licitacion",
    "fecha_creacion": "2026-10-15T10:30:00.000Z",
    "consorcio_id": 1,
    "unidad_funcional_id": 1,
    "presupuesto_id": 1,
    "tipo_reclamo": "Mantenimiento"
  }
}
```

`fecha_creacion` es un `Date` en el backend y se serializa como texto ISO en JSON. `presupuesto_id` puede ser un número, `null` o estar ausente. Los IDs de la URL deben contener solo dígitos y representar enteros seguros positivos; un ID inválido devuelve `400 INVALID_ID` y uno inexistente devuelve `404 NOT_FOUND`, con mensaje `Reclamo no encontrado`.

### Edición parcial de Reclamos

`PATCH /api/reclamos/:id` recibe un objeto JSON con al menos un campo editable. Podés enviar `titulo`, `descripcion`, `estado`, `consorcio_id`, `unidad_funcional_id`, `tipo_reclamo` o `presupuesto_id`. Los campos omitidos conservan el valor anterior, incluido el presupuesto. El servidor conserva el ID y la fecha de creación. Un cuerpo vacío, con campos desconocidos o con valores inválidos devuelve `400 VALIDATION_ERROR`.

Para quitar la asignación del presupuesto del reclamo 1, enviá `{ "presupuesto_id": null }` a `PATCH /api/reclamos/1`. Para asignar otro, enviá un ID entero seguro positivo. La API devuelve `200 OK` con el reclamo actualizado en `data`. Consultá el mismo reclamo con `GET /api/reclamos/1` para comprobar el valor guardado.

## Pruebas

Se utiliza Vitest para pruebas unitarias de modelos, esquemas, repositorios y servicios, y Supertest para pruebas de integración de la aplicación Express, sus middlewares y endpoints. Las pruebas están en `backend/tests/unit/` y `backend/tests/integration/`, fuera del build de producción. Los tests usan repositorios mock y se ejecutan sin PostgreSQL. Actualmente no hay una suite E2E de backend.

Para ejecutar un archivo específico:

```bash
pnpm --filter @civitas/backend test tests/unit/models/unidad-funcional.model.test.ts
pnpm --filter @civitas/backend test tests/unit/repositories/mock-unidad-funcional.repository.test.ts
pnpm --filter @civitas/backend test tests/unit/services/unidad-funcional.service.test.ts
pnpm --filter @civitas/backend test tests/integration/routes/unidad-funcional.routes.test.ts
```

Para comprobar las validaciones y cada endpoint de escritura por separado:

```bash
pnpm --filter @civitas/backend test tests/unit/validators/unidad-funcional.schema.test.ts
pnpm --filter @civitas/backend test tests/unit/validators/unidad-funcional.schema.edicion.test.ts
pnpm --filter @civitas/backend test tests/integration/middlewares/validate-body.middleware.test.ts
pnpm --filter @civitas/backend test tests/integration/middlewares/error-handler.middleware.test.ts
pnpm --filter @civitas/backend test tests/integration/routes/unidad-funcional.routes.creacion.test.ts
pnpm --filter @civitas/backend test tests/integration/routes/unidad-funcional.routes.reemplazo.test.ts
pnpm --filter @civitas/backend test tests/integration/routes/unidad-funcional.routes.actualizacion.test.ts
pnpm --filter @civitas/backend test tests/integration/routes/unidad-funcional.routes.baja.test.ts
```

Los tests de creación, edición y baja de repositorio y servicio están separados en archivos `.creacion.test.ts`, `.edicion.test.ts` y `.baja.test.ts`. También se pueden ejecutar todas las pruebas de una capa:

```bash
pnpm --filter @civitas/backend test tests/unit/repositories
pnpm --filter @civitas/backend test tests/unit/services
```

Para comprobar una parte del repositorio:

```bash
pnpm --filter @civitas/backend test tests/unit/repositories/mock-unidad-funcional.repository.test.ts -t "findById"
pnpm --filter @civitas/backend test tests/unit/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: paginación"
pnpm --filter @civitas/backend test tests/unit/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: ordenamiento"
pnpm --filter @civitas/backend test tests/unit/repositories/mock-unidad-funcional.repository.test.ts -t "findAll: filtros"
```

Para ejecutar la suite del backend y comprobar su compilación:

```bash
pnpm --filter @civitas/backend test
pnpm --filter @civitas/backend build
```

Las suites se pueden ejecutar por categoría:

```bash
pnpm --filter @civitas/backend test:unit
pnpm --filter @civitas/backend test:integration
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
docker compose exec -T backend pnpm test tests/integration/routes
```

El Compose levanta PostgreSQL, backend y frontend. Tanto las consultas como las escrituras del CRUD se resuelven en memoria; estos endpoints no usan PostgreSQL aunque el contenedor esté iniciado. Los archivos locales de `backend/` se montan para el desarrollo y las dependencias se mantienen en volúmenes internos. Con los puertos predeterminados, la API está disponible en `http://localhost:3000/api/unidades`.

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

Esto no modifica el `.env` de la raíz. Los comandos suponen que no hay variables de entorno de la terminal que sobrescriban los valores del ejemplo. La API directa queda en `http://localhost:3000/api/unidades`; Nginx queda en el puerto `5173` y reenvía `http://localhost:5173/api/unidades` al backend conservando la ruta `/api/unidades`. Lo mismo aplica a `/api/unidades/1` y a los parámetros del listado.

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

[frontend/nginx.conf](../frontend/nginx.conf) define el upstream `civitas_backend` para las peticiones a `/api/`, incluida `/api/health`. Usa `resolve`, una zona de memoria compartida y el DNS interno de Docker (`127.0.0.11`), con una vigencia de 5 segundos para las respuestas DNS. Cuando el servicio `backend` cambia de IP, Nginx actualiza el destino sin requerir un reinicio ni una recarga manual.

Esta configuración requiere Nginx 1.27.3 o superior; se verificó con Nginx 1.31.8 en la imagen `nginx:alpine` del Dockerfile. `proxy_pass http://civitas_backend` no lleva una barra final: conserva el prefijo `/api`, la ruta y los parámetros de consulta. La consulta de salud se realiza en `/api/health`; no hay un proxy separado para `/health`.

Con Node y Docker Desktop iniciado en modo Linux, ejecutar desde la raíz:

```bash
node --test tests/docker/nginx-backend.test.mjs
```

La prueba versionada usa `node:test` y se ejecuta por separado de Vitest y de `pnpm test`. Construye las imágenes de producción de backend y frontend, inicia contenedores en una red exclusiva y publica Nginx en un puerto temporal de `127.0.0.1`. No requiere un `.env`, PostgreSQL ni volúmenes.

Primero verifica `/api/health`, listado con filtros, orden y paginado, búsqueda con espacios codificados, detalle, acceso directo a una ruta SPA y un recurso JavaScript compilado. Después inicia otro backend con IP distinta, retira el original y repite las comprobaciones sin recargar Nginx. Las peticiones HTTP tienen un timeout explícito que mantiene Node activo hasta leer la respuesta completa; la reconexión se espera mediante reintentos durante 15 segundos.

El resultado esperado es una prueba aprobada, sin fallos ni cancelaciones. Al finalizar se retiran los contenedores, la red y las etiquetas de imágenes creadas por esa ejecución. No modifica ni detiene los servicios de Compose existentes. Esta prueba cubre la reconexión y las rutas; las validaciones y escrituras del CRUD se cubren con las suites del backend y el recorrido HTTP anterior.

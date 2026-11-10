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
GET http://localhost:3000/api/health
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

## Contrato de lectura de Unidades Funcionales

El CRUD de Residentes también está disponible en memoria. Sus rutas, cuerpos y respuestas están documentados en [API de residentes](residentes-docs.md).

Están implementados `GET /api/unidades` y `GET /api/unidades/:id`, con datos mock en memoria. Pueden probarse iniciando solo el backend, sin levantar PostgreSQL ni el frontend.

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
| `repositories/unidad-funcional.repository.ts` | Contrato asíncrono de listado y búsqueda por ID, sin dependencias de Express. |
| `repositories/mock-unidad-funcional.repository.ts` | Lectura de `mocks/unidad-funcional.json`, filtros en memoria y uso de `paginateMock` y `findMockByKey`. |
| `services/unidad-funcional.service.ts` | Casos de uso de consulta y error de entidad inexistente, con el repositorio recibido por constructor. |
| `controllers/unidad-funcional.controller.ts` | Conversión y validación de parámetros HTTP, llamada al servicio y respuesta unificada. |
| `routes/unidad-funcional.routes.ts` | Conexión de las dos rutas GET con el controlador y sus dependencias. |

El router de la entidad está registrado en `src/routes/index.ts` bajo `/unidades`. `src/app.ts` monta el router principal una sola vez con `app.use("/api", router)`, por lo que su dirección pública es `/api/unidades`. Los demás módulos heredan ese mismo prefijo. El repositorio filtra antes de paginar, sin modificar los fixtures ni el helper compartido. La consulta individual convierte el ID de la URL a número antes de buscarlo, porque `findMockByKey` compara con igualdad estricta. El servicio recibe la interfaz del repositorio por constructor y no depende de Express ni de Prisma.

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

### Respuestas HTTP

La implementación usa las funciones `successResponse(data)` y `errorResponse(code, message, details?)` de `src/utils/http-response.ts`, junto al middleware `errorHandler`. Los errores se construyen con la firma `new AppError(statusCode, code, message, details?)`. Los ejemplos de la guía de arquitectura siguen estas mismas utilidades.

| Situación | Estado | Código de error |
| --- | --- | --- |
| Listado válido, incluso vacío o fuera del rango de páginas | `200` | — |
| Unidad existente | `200` | — |
| Parámetro de consulta inválido | `400` | `INVALID_QUERY` |
| ID con formato inválido, cero o fuera del rango de enteros seguros | `400` | `INVALID_ID` |
| ID válido sin unidad asociada | `404` | `NOT_FOUND` |

### Comprobación manual

Con el backend iniciado, estas consultas usan los tres registros de `src/mocks/unidad-funcional.json`:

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

En desarrollo local, la API se consulta directamente en el puerto `3000` con el prefijo `/api`. Vite y Nginx conservan ese mismo prefijo al reenviar las consultas. Las antiguas rutas del backend sin `/api` devuelven `404`. La pantalla `/unidades` del frontend consume estos endpoints; su adaptador, navegación y formularios se describen en la [guía de Unidades Funcionales del frontend](./frontend.md#unidades-funcionales).

## Pruebas

Se utiliza Vitest para modelo, repositorio y servicio, y Supertest para comprobar los endpoints a través de la aplicación Express y sus middlewares reales. Las pruebas están en `backend/tests/`, fuera de `src/`, y no se incluyen en el build de producción. La implementación se desarrolló con ciclos RED y GREEN por funcionalidad.

Para ejecutar un archivo específico:

```bash
pnpm --filter @civitas/backend test tests/models/unidad-funcional.model.test.ts
pnpm --filter @civitas/backend test tests/repositories/mock-unidad-funcional.repository.test.ts
pnpm --filter @civitas/backend test tests/services/unidad-funcional.service.test.ts
pnpm --filter @civitas/backend test tests/routes/unidad-funcional.routes.test.ts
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
docker compose exec -T backend pnpm test tests/routes/unidad-funcional.routes.test.ts
```

El Compose levanta PostgreSQL, backend y frontend. El backend sigue consultando fixtures en memoria; no usa PostgreSQL para estos endpoints. Los archivos locales de `backend/` se montan para el desarrollo y las dependencias se mantienen en volúmenes internos. Con los puertos predeterminados, la API está disponible en `http://localhost:3000/api/unidades`.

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

Se pueden repetir las consultas de la tabla anterior contra ambas direcciones. Por ejemplo, en PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades?consorcio_id=1&order=desc' | ConvertTo-Json -Depth 6
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades/1' | ConvertTo-Json -Depth 6
```

Para consultar los logs y finalizar la comprobación:

```bash
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml logs --tail 100 backend
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml down
```

Los volúmenes de PostgreSQL de desarrollo y producción quedan separados y se conservan al ejecutar `down`.

## Verificación y alcance

La revisión de esta implementación incluyó:

- **147 tests aprobados en cuatro archivos**, tanto en el entorno local como dentro del contenedor de desarrollo.
- Compilación del backend y comprobación de tipos de los archivos de pruebas.
- **30 comprobaciones HTTP** contra la API compilada localmente, incluyendo casos de borde.
- **69 comprobaciones HTTP en Docker**: 23 en desarrollo, 23 contra producción y 23 mediante Nginx, con los mismos cuerpos JSON en los tres accesos.
- Construcción y arranque de las imágenes de producción y revisión de logs. Para mantener los dos entornos activos durante esa revisión se usaron los puertos `3001` y `5180` en producción; el procedimiento anterior los ejecuta por separado con los valores del ejemplo.

Este alcance comprende únicamente los dos endpoints GET con datos en memoria. La interfaz ya integra las consultas de listado, detalle y precarga de edición, y permite validar los formularios en el navegador sin guardar. Las escrituras, sus validadores del backend y la persistencia con Prisma siguen pendientes de sus respectivas tareas. La revisión de la implementación por Martín Alcaraz queda pendiente.

<img src="frontend/src/assets/civitas-logo.svg" alt="Logo de CIVITAS" width="64" />

# CIVITAS

Sistema de gestión de consorcios desarrollado en equipo como **Trabajo Final Integrador**.

- **Frontend** · React, TypeScript, Vite y Tailwind CSS
- **Backend** · Node.js, Express y TypeScript
- **Monorepo** · pnpm workspaces

[Repositorio de CIVITAS en GitHub](https://github.com/CivitasTFI/Civitas)

## Despliegues en producción

| Servicio | Plataforma | Acceso |
| --- | --- | --- |
| **Aplicación web** | Vercel | [Abrir CIVITAS](https://civitas-navy.vercel.app/) |
| **API REST** | Render | [Abrir la API](https://civitas-api-75xq.onrender.com/) |
| **Salud de la API** | Render | [Consultar `/api/health`](https://civitas-api-75xq.onrender.com/api/health) |

### Arquitectura del despliegue

Vercel sirve el frontend estático que genera Vite. Con `frontend` como directorio raíz, `frontend/vercel.json` reenvía las solicitudes relativas bajo `/api` a Render y configura el fallback a `index.html` para abrir o recargar rutas internas de React Router.

Render ejecuta la API de Express desde `develop` con datos de prueba en memoria. [Despliegue en Render](docs/backend.md#despliegue-en-render)

### Verificar el despliegue

Ejecutá el smoke test de producción desde la raíz del repositorio.

```powershell
node tests/deploy/vercel-smoke.mjs "https://civitas-navy.vercel.app/"
```

El script hace consultas `GET` y comprueba la carga de Home y de una ruta interna, el health check de Render, la respuesta JSON ante un `404` de la API y la disponibilidad de JavaScript y CSS. Las pruebas habituales de Vitest validan las reglas de `vercel.json` sin consultar el despliegue.

## Requisitos previos

- [Node.js](https://nodejs.org/): usar la rama 22, versión `22.22.0` o superior. Entorno verificado con `22.23.4`.
- [pnpm](https://pnpm.io/) `12.10.1`, versión declarada en `package.json`.

Después de seleccionar la versión de Node, habilitar pnpm y comprobar las versiones:

```bash
corepack enable pnpm
node --version
pnpm --version
```

## Instalación de dependencias

Desde la raíz del proyecto:

```bash
pnpm install
```

## Variables de entorno y acceso a la API

| Entorno | Dónde se configura | Puerto |
| --- | --- | --- |
| pnpm local | `backend/.env` | `PORT=3000`: Express escucha en ese puerto de tu computadora. |
| Docker Compose | `.env` de raíz y `docker-compose.yml` | `BACKEND_PORT` elige el puerto de entrada desde tu computadora. Compose lo reenvía a Express, que recibe `PORT=3000` dentro del contenedor. |
| Render con Docker | Panel Environment de Render | `PORT=10000`: puerto donde escucha Express. No usa `BACKEND_PORT`. |

Para ejecutar con pnpm, copiar `backend/.env.example` a `backend/.env` si este último no existe. Para personalizar los puertos de Compose, copiar `.env.example` de raíz a `.env` si no existe. Los `.env` privados están ignorados por Git; los ejemplos contienen valores locales de prueba. `DATABASE_URL` queda reservada para la Fase 2: la API mock no la utiliza ni necesita conectarse a PostgreSQL o Supabase.

El frontend consulta `/api` desde su propia dirección. Un proxy recibe esas consultas y las reenvía al backend:

- **Desarrollo con Vite:** el destino predeterminado es `http://localhost:3000`; se puede cambiar con `API_PROXY_TARGET`.
- **Docker de producción:** Nginx reenvía `/api/` al backend y conserva ese prefijo.
- **Vercel:** el reenvío a Render se define en `frontend/vercel.json`. [Arquitectura del despliegue](#arquitectura-del-despliegue)

Con ese recorrido bajo el mismo origen no hace falta CORS. Por ahora se conserva `app.use(cors())`; su retiro queda pendiente de evaluación. Las consultas directas desde una página de otro origen sí requieren una política CORS que las permita.

## Ejecución en desarrollo

### Levantar todo el monorepo (Backend + Frontend)

```bash
pnpm dev
```

### Levantar únicamente el Backend (Express)

```bash
pnpm --filter @civitas/backend dev
```

El servidor queda disponible en `http://localhost:3000`. Al abrir esa dirección, `GET /` devuelve una bienvenida en JSON con el nombre de la API y la ruta de salud `/api/health`. Las rutas de datos y salud comienzan con `/api`, tanto al consultar el backend directamente como a través de Vite o Nginx. Las pantallas del frontend, como `/unidades`, mantienen sus rutas sin ese prefijo.

- **Verificación de salud (Health check):**
  `GET http://localhost:3000/api/health`
  Devuelve `200 OK` con `{"success": true, "data": {"status": "Funcionando correctamente"}}`.

La API ofrece el CRUD mock de Unidades Funcionales: `GET /api/unidades`, `GET /api/unidades/:id`, `POST /api/unidades`, `PUT/PATCH /api/unidades/:id` y `DELETE /api/unidades/:id`. Valida los cuerpos con Zod y bloquea la baja con `409` si existen residentes o reclamos vinculados. Consultar el [contrato de Unidades Funcionales](docs/backend.md#contrato-de-unidades-funcionales) para paginación, filtros, reglas de negocio y ejemplos de peticiones y respuestas.

Los datos se cargan desde fixtures JSON y los cambios se mantienen únicamente en memoria. Al reiniciar el backend se restauran los fixtures y la secuencia inicial de IDs; estos endpoints no leen ni escriben en PostgreSQL.

### Levantar únicamente el Frontend (Vite + React)

```bash
pnpm --filter @civitas/frontend dev
```

La aplicación queda disponible en `http://localhost:5173`.

La sección `/unidades` incluye listado, búsqueda por piso/departamento, filtro por consorcio, paginación, detalle y formularios de alta y edición. Para probarla con los fixtures de la API, iniciar ambos paquetes con `pnpm dev`; no se necesita PostgreSQL en la ejecución local.

Los formularios guardan mediante `POST` y `PUT`. Después de una respuesta exitosa, abren el detalle con la confirmación; ante errores, conservan el borrador para corregirlo o reintentar. Consultar la [guía de Unidades Funcionales](docs/frontend.md#unidades-funcionales) y la [comprobación visual](docs/frontend.md#comprobación-visual).

Los estilos usan Tailwind CSS y un tema compartido de Civitas. Consultar la [guía de estilos del frontend](docs/frontend.md#estilos-con-tailwind-css) para reutilizar la paleta y la tipografía.

Desde **Ingresar** se accede al login, registro y recuperación de contraseña simulados. Estos flujos funcionan sin backend, sin crear cuentas ni sesiones reales. Las rutas, validaciones y pasos para probarlos están en la [guía de autenticación simulada](docs/frontend.md#autenticación-simulada).

## Pruebas

Las pruebas habituales del frontend simulan el transporte HTTP y se ejecutan sin iniciar el backend.

Desde la raíz del proyecto:

```bash
pnpm --filter @civitas/frontend test
pnpm --filter @civitas/backend test
```

Con las dependencias de ambos paquetes instaladas, podés probar los servicios del frontend contra un backend mock aislado desde la raíz.

```bash
pnpm --filter @civitas/frontend test:integration
```

Para ejecutar un archivo específico del frontend, agregar su ruta relativa a `frontend/`:

```bash
pnpm --filter @civitas/frontend test tests/unit/components/common/FormLayout.test.tsx
```

Los comandos por funcionalidad están en las guías del [frontend](docs/frontend.md#pruebas) y del [backend](docs/backend.md#pruebas).

Para ejecutar las pruebas habituales de ambos paquetes, usá el comando de la raíz.

```bash
pnpm test
```

Para comprobar el alta, la edición y la baja de Unidades desde la terminal, usá el [recorrido HTTP en PowerShell](docs/backend.md#recorrido-de-escritura-en-powershell).

## Compilación para producción

```bash
pnpm build
```

Compila los paquetes de TypeScript y empaqueta la aplicación de frontend y backend.

Para compilar únicamente el frontend:

```bash
pnpm --filter @civitas/frontend build
```

## Desarrollo con Docker

Con Docker Desktop iniciado y el motor Linux activo, ejecutar desde la raíz:

```bash
docker compose up --build --detach --wait
```

Con los valores predeterminados, el frontend queda en `http://localhost:5173`, el backend en `http://localhost:3000` y PostgreSQL en el puerto `5432`. El Compose de desarrollo incluye valores locales predeterminados y puede iniciarse sin crear un `.env`.

Para detener y retirar los contenedores conservando el volumen de la base de datos:

```bash
docker compose down
```

Consultar la [guía de Docker del frontend](docs/frontend.md#docker) para pruebas dentro del contenedor y ejecución de la imagen de producción.

La [guía de Docker del backend](docs/backend.md#docker) incluye los tests en el contenedor y la comprobación de la API directa y mediante Nginx.

En producción con Docker, Nginx reenvía `/api/` al backend conservando el prefijo, incluida la consulta de salud `/api/health`, y actualiza su dirección mediante el DNS interno de Docker cuando cambia la IP del contenedor, sin requerir una recarga manual. La prueba de integración se ejecuta desde la raíz, con Docker Desktop abierto:

```bash
node --test tests/docker/nginx-backend.test.mjs
```

Esta prueba construye ambas imágenes de producción, comprueba las rutas y reemplaza el backend por otro con distinta IP. Utiliza una red y puertos temporales, sin PostgreSQL ni volúmenes, y retira sus contenedores, red e imágenes al finalizar. Se ejecuta por separado de `pnpm test`; el detalle está en la [guía de reconexión del proxy](docs/backend.md#reconexión-del-proxy-y-prueba-de-integración).

## Documentación

Los módulos del backend y del frontend usan kebab-case (`consorcio.model.ts`, `unidades-api.service.ts` y `unidad-funcional.types.ts`). Los servicios del frontend se separan por entidad y usan `httpClient`, configurado en `http-client.service.ts`. Los componentes React y sus archivos usan PascalCase (`ConsorcioForm.tsx`). Las clases mantienen PascalCase y las variables y funciones, camelCase. La regla completa está en [Convenciones de nombres](CONTRIBUTING.md#convenciones-de-nombres).

- [Frontend: Home, Residentes, Unidades, Reclamos, pruebas y Docker](docs/frontend.md).
- [Backend: CRUD mock de Unidades Funcionales, arquitectura, pruebas y Docker](docs/backend.md).
- [Contrato HTTP de Residentes](docs/residentes-docs.md).
- [Contrato HTTP de Profesionales](docs/profesionales-docs.md).
- [Colección de Postman de Civitas](postman/civitas.postman_collection.json).
- [Guía de contribución y convenciones de nombres](CONTRIBUTING.md#convenciones-de-nombres).

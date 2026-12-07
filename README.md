<div align="center">
  <a href="https://github.com/CivitasTFI/Civitas">
    <img src="frontend/src/assets/civitas-logo.svg" alt="Logo de Civitas" width="180" />
  </a>
  <h1>Civitas</h1>
  <p><strong>Sistema de gestión integral de consorcios</strong></p>
  <p>Trabajo Final Integrador · Tecnicatura Universitaria en Programación · 2026</p>
  <p>
    <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" />
    <img src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22" />
    <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Vitest-5-729B1B?logo=vitest&logoColor=white" alt="Vitest 5" />
    <img src="https://img.shields.io/badge/PostgreSQL-16%20(Fase%202)-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16 (Fase 2)" />
  </p>
</div>

## Índice

- [Descripción](#descripción)
- [Estado actual y funcionalidades](#estado-actual-y-funcionalidades)
- [Despliegues en producción](#despliegues-en-producción)
- [Requisitos previos](#requisitos-previos)
- [Inicio rápido](#inicio-rápido)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Variables de entorno y acceso a la API](#variables-de-entorno-y-acceso-a-la-api)
- [Scripts y flujo de trabajo](#scripts-y-flujo-de-trabajo)
- [Pruebas](#pruebas)
- [Desarrollo con Docker](#desarrollo-con-docker)
- [Documentación de referencia](#documentación-de-referencia)
- [Equipo](#equipo)
- [Licencia](#licencia)

---

## Descripción

**Civitas** es una aplicación web diseñada para facilitar la administración ágil y transparente de consorcios. Centraliza la gestión de unidades funcionales, residentes, reclamos, proveedores y comunicaciones.

> [!NOTE]
> **Estado actual del proyecto (Fase 1):** La API funciona con datos de prueba (*fixtures* JSON) en memoria y no requiere base de datos para ejecutarse. La integración con PostgreSQL, Supabase y Prisma está prevista para la Fase 2.

---

## Estado actual y funcionalidades

El repositorio está organizado como un **monorepo** con `pnpm` que separa la interfaz web (`frontend/`) del servidor (`backend/`):

- **Módulos de gestión (Frontend + Backend):** CRUD completo conectado entre React y la API REST para las cinco entidades principales: **Consorcios**, **Unidades Funcionales**, **Residentes**, **Profesionales** y **Reclamos**. Cada módulo cuenta con listado (búsqueda, filtros y paginación), vista de detalle y formularios de alta y edición con validaciones con Zod en el backend.
- **Autenticación simulada:** Desde **Ingresar** se accede a flujos de inicio de sesión, registro y recuperación de contraseña simulados en el frontend (no crean cuentas ni sesiones reales en el backend).
- **Persistencia en memoria:** Al reiniciar el backend, los datos vuelven al estado inicial definido en los *fixtures* JSON (`backend/src/mocks`). Los cambios realizados durante la ejecución no se escriben en PostgreSQL.

### Endpoints disponibles de la API

Todas las rutas responden bajo el prefijo `/api`:

| Recurso | Ruta base | Métodos soportados | Documentación |
| --- | --- | --- | --- |
| **Salud** | `/api/health` | `GET` | [Contrato HTTP](docs/backend.md#verificación-de-salud) |
| **Unidades Funcionales** | `/api/unidades` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | [Contrato HTTP](docs/unidades-docs.md) |
| **Consorcios** | `/api/consorcios` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | [Contrato HTTP](docs/backend.md#contrato-de-consorcios) |
| **Residentes** | `/api/residentes` | `GET`, `POST`, `PUT`, `DELETE` | [Contrato HTTP](docs/residentes-docs.md) |
| **Profesionales** | `/api/profesionales` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | [Contrato HTTP](docs/profesionales-docs.md) |
| **Reclamos** | `/api/reclamos` | `GET`, `POST`, `PATCH`, `DELETE` | [Contrato HTTP](docs/backend.md#contrato-de-reclamos) |

---

## Despliegues en producción

| Servicio | Plataforma | Acceso |
| --- | --- | --- |
| **Aplicación web** | Vercel | [Abrir Civitas](https://civitas-navy.vercel.app/) |
| **API REST** | Render | [Abrir la API](https://civitas-api-75xq.onrender.com/) |
| **Salud de la API** | Render | [Consultar `/api/health`](https://civitas-api-75xq.onrender.com/api/health) |

### Cómo se conectan en producción

Vercel sirve el frontend estático generado por Vite desde la carpeta `frontend/`. El archivo `frontend/vercel.json` cumple dos funciones:
1. Reenvía las peticiones relativas hacia `/api` al backend desplegado en Render.
2. Redirige el resto de las rutas a `index.html` para que React Router funcione al abrir o recargar enlaces internos.

Render ejecuta la API de Express desde la rama `develop` con datos de prueba en memoria. Más detalles en [Despliegue en Render](docs/backend.md#despliegue-en-render).

### Verificar el despliegue

Para comprobar que producción responde correctamente, ejecutá el *smoke test* (prueba rápida de humo) desde la raíz del repositorio:

```powershell
node tests/deploy/vercel-smoke.mjs "https://civitas-navy.vercel.app/"
```

El script realiza peticiones `GET` para validar la carga de la página principal, una ruta interna, el *health check* de Render, la respuesta JSON ante un error `404` y la disponibilidad de los archivos JS y CSS.

---

## Requisitos previos

- **[Node.js](https://nodejs.org/):** rama `22`, versión `22.22.0` o superior (entorno verificado con `22.23.4`).
- **[pnpm](https://pnpm.io/):** versión `12.10.1` (declarada en `package.json`).

> [!IMPORTANT]
> Este proyecto utiliza **exclusivamente `pnpm`** como gestor de paquetes. No uses `npm` ni `yarn` para instalar dependencias o ejecutar scripts.

Para habilitar `pnpm` mediante Corepack y verificar las versiones instaladas:

```bash
corepack enable pnpm
node --version
pnpm --version
```

---

## Inicio rápido

### 1. Clonar el repositorio

```bash
git clone https://github.com/CivitasTFI/Civitas.git
cd Civitas
```

### 2. Instalar dependencias

Desde la raíz del repositorio:

```bash
pnpm install
```

### 3. Configurar variables de entorno (opcional en local)

Si necesitás personalizar el puerto del backend, copiá `backend/.env.example` a `backend/.env`. Para personalizar los puertos de Docker Compose, copiá `.env.example` de la raíz a `.env`.

### 4. Levantar el entorno de desarrollo

Para iniciar **backend y frontend en paralelo** desde la raíz:

```bash
pnpm dev
```

- **Frontend (Vite + React):** disponible en `http://localhost:5173`.
- **Backend (Express):** disponible en `http://localhost:3000`.
- **Verificación de salud:** `GET http://localhost:3000/api/health` responde `200 OK` con `{"success": true, "data": {"status": "Funcionando correctamente"}}`.

Si querés levantar solo uno de los paquetes:

```bash
pnpm --filter @civitas/backend dev
pnpm --filter @civitas/frontend dev
```

---

## Estructura del proyecto

```text
Civitas/
├── backend/                # API REST con Express 5, TypeScript y Zod
│   └── src/
│       ├── controllers/    # Manejo de peticiones y respuestas HTTP
│       ├── services/       # Reglas de negocio
│       ├── repositories/   # Acceso a datos (actualmente sobre fixtures en memoria)
│       ├── validators/     # Esquemas de validación con Zod
│       ├── routes/         # Definición de rutas bajo /api
│       └── mocks/          # Fixtures JSON iniciales
├── frontend/               # SPA con React 19, Vite 8, React Router y Tailwind CSS
│   └── src/
│       ├── components/     # Componentes reutilizables de interfaz
│       ├── pages/          # Pantallas principales de la aplicación
│       ├── services/       # Comunicación HTTP con la API (axios)
│       └── routes/         # Configuración de navegación
├── docs/                   # Guías técnicas, arquitectura y contratos HTTP
├── postman/                # Colección de Postman para probar los endpoints
├── tests/                  # Smoke tests de despliegue y pruebas de Docker/Nginx
├── package.json            # Scripts globales del monorepo
└── docker-compose.yml      # Entorno de desarrollo con Docker
```

---

## Variables de entorno y acceso a la API

| Entorno | Archivo de configuración | Puerto |
| --- | --- | --- |
| **pnpm local** | `backend/.env` | `PORT=3000`: puerto en el que escucha Express en tu equipo. |
| **Docker Compose** | `.env` en la raíz y `docker-compose.yml` | `BACKEND_PORT` define el puerto expuesto en tu equipo; Compose lo redirige al puerto `3000` dentro del contenedor. |
| **Render (Docker)** | Panel *Environment* de Render | `PORT=10000`: puerto donde escucha Express (no utiliza `BACKEND_PORT`). |

> [!NOTE]
> La variable `DATABASE_URL` queda reservada para la Fase 2. La API actual no la utiliza ni requiere conexión a PostgreSQL o Supabase.

### Cómo se comunica el frontend con el backend

El frontend realiza todas las peticiones a rutas relativas bajo `/api` desde su mismo origen. Un *proxy* (intermediario) las redirige al backend según el entorno:

```mermaid
flowchart LR
    Browser["Navegador (SPA React)"] -->|"/api/*"| Proxy{"Proxy según entorno"}
    Proxy -->|"Desarrollo: Vite"| Local["Backend local (:3000)"]
    Proxy -->|"Docker prod: Nginx"| Container["Contenedor Express"]
    Proxy -->|"Vercel: vercel.json"| Render["API en Render"]
```

- **Desarrollo con Vite:** redirige por defecto a `http://localhost:3000` (se puede cambiar con `API_PROXY_TARGET`).
- **Docker de producción:** Nginx reenvía `/api/` al contenedor del backend conservando el prefijo.
- **Vercel:** el reenvío hacia Render se configura en `frontend/vercel.json`.

Gracias a este esquema bajo un mismo origen no se requiere CORS en condiciones normales, aunque se mantiene `app.use(cors())` temporalmente hasta evaluar su retiro.

---

## Scripts y flujo de trabajo

Todos los comandos se ejecutan desde la raíz del proyecto:

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Inicia backend y frontend en paralelo con recarga automática. |
| `pnpm build` | Compila TypeScript y genera los archivos de producción de ambos paquetes. |
| `pnpm test` | Ejecuta las pruebas unitarias de backend y frontend. |
| `pnpm test:watch` | Ejecuta las pruebas en modo observación mientras editás código. |
| `pnpm lint` | Analiza el código con ESLint en todo el monorepo. |
| `pnpm lint:fix` | Corrige automáticamente los problemas de lint que ESLint pueda resolver. |
| `pnpm format` | Formatea todo el repositorio con Prettier. |
| `pnpm format:check` | Verifica que el formato cumpla con las reglas de Prettier. |
| `pnpm docker:dev` | Levanta el entorno de desarrollo con Docker Compose. |
| `pnpm docker:prod` | Levanta las imágenes de producción con Docker Compose. |
| `pnpm docker:down` | Detiene y elimina los contenedores conservando los volúmenes de datos. |

Para compilar únicamente el frontend:

```bash
pnpm --filter @civitas/frontend build
```

---

## Pruebas

Las pruebas habituales del frontend simulan las respuestas HTTP, por lo que no necesitan que el backend esté encendido.

```bash
# Ejecutar todas las pruebas unitarias (backend y frontend)
pnpm test

# Ejecutar pruebas de un solo paquete
pnpm --filter @civitas/backend test
pnpm --filter @civitas/frontend test

# Ejecutar un archivo de prueba específico en el frontend
pnpm --filter @civitas/frontend test tests/unit/components/common/FormLayout.test.tsx

# Probar los servicios del frontend contra una instancia mock aislada del backend
pnpm --filter @civitas/frontend test:integration
```

Para probar manualmente las operaciones de escritura (`POST`, `PUT`, `DELETE`) desde la terminal, consultá el [recorrido HTTP en PowerShell](docs/backend.md#recorrido-de-escritura-en-powershell).

---

## Desarrollo con Docker

Con **Docker Desktop** abierto y el motor Linux activo, ejecutá desde la raíz:

```bash
docker compose up --build --detach --wait
```

Con la configuración predeterminada (no requiere crear un `.env` previo), los servicios quedan disponibles en:
- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:3000`
- **PostgreSQL:** puerto `5432`

Para detener y eliminar los contenedores conservando los datos de la base:

```bash
docker compose down
```

### Prueba de integración de Nginx y Docker

En producción con Docker, Nginx reenvía `/api/` al backend y resuelve dinámicamente cambios de IP del contenedor mediante el DNS interno de Docker. Para validar este comportamiento (requiere Docker Desktop abierto):

```bash
node --test tests/docker/nginx-backend.test.mjs
```

Esta prueba construye las imágenes de producción, verifica las rutas, reemplaza el contenedor del backend por otro con distinta IP y limpia sus recursos temporales al finalizar.

---

## Documentación de referencia

Antes de crear o modificar código, revisá las guías del proyecto y sus convenciones (archivos de módulos y servicios en `kebab-case`, componentes React en `PascalCase`):

- **Guía del proyecto y contribución:** [Convenciones de nombres y contribución](CONTRIBUTING.md#convenciones-de-nombres)
- **Frontend:** [Home, Residentes, Unidades, Reclamos, pruebas y Docker](docs/frontend.md)
- **Backend:** [CRUD mock de Unidades Funcionales, arquitectura, pruebas y Docker](docs/backend.md)
- **Arquitectura del backend:** [Arquitectura y capas del backend](docs/arquitectura-backend.md)
- **Contratos HTTP:** [Unidades Funcionales](docs/unidades-docs.md) · [Residentes](docs/residentes-docs.md) · [Profesionales](docs/profesionales-docs.md)
- **Colección de pruebas:** [Colección de Postman de Civitas](postman/civitas.postman_collection.json)

---

## Equipo

| Integrante | Módulo principal | GitHub |
| --- | --- | --- |
| **Federico Heinrich** | Consorcios | [@fedeheinrich](https://github.com/fedeheinrich) |
| **Homero Colombo** | Unidades Funcionales | [@HomeroColomboArg](https://github.com/HomeroColomboArg) |
| **Martín Alcaraz** | Residentes | [@Tincho2319](https://github.com/Tincho2319) |
| **Matías Oviedo** | Profesionales | [@Oviedo-Matias](https://github.com/Oviedo-Matias) |
| **Nicolás Espulef** | Reclamos | [@nicc-essp](https://github.com/nicc-essp) |

---

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consultá el archivo [LICENSE](LICENSE) para más detalles.


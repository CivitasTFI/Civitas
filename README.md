# Civitas - Sistema de Gestión de Consorcios

Monorepo de desarrollo para Civitas (Trabajo Final Integrador).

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

## Ejecución en desarrollo

### Levantar todo el monorepo (Backend + Frontend)

```bash
pnpm dev
```

### Levantar únicamente el Backend (Express)

```bash
pnpm --filter @civitas/backend dev
```

El servidor queda disponible en `http://localhost:3000`. Todas las rutas de la API comienzan con `/api`, tanto al consultar el backend directamente como a través de Vite o Nginx. Las pantallas del frontend, como `/unidades`, mantienen sus rutas sin ese prefijo.

- **Verificación de salud (Health check):**
  `GET http://localhost:3000/api/health`
  Devuelve `200 OK` con `{"success": true, "data": {"status": "Funcionando correctamente"}}`.

La API también ofrece `GET /api/unidades` y `GET /api/unidades/:id` con fixtures en memoria, sin requerir PostgreSQL para su ejecución local. Consultar el [contrato de Unidades Funcionales](docs/backend.md#contrato-de-lectura-de-unidades-funcionales) para paginación, ordenamiento, filtros y ejemplos de respuestas.

### Levantar únicamente el Frontend (Vite + React)

```bash
pnpm --filter @civitas/frontend dev
```

La aplicación queda disponible en `http://localhost:5173`.

La sección `/unidades` incluye listado, búsqueda por piso/departamento, filtro por consorcio, paginación, detalle y formularios de alta y edición. Para probarla con los fixtures de la API, iniciar ambos paquetes con `pnpm dev`; no se necesita PostgreSQL en la ejecución local.

Los formularios permiten completar y validar los datos. El guardado está pendiente de los endpoints de escritura del CRUD y no se simula una creación o modificación exitosa. Consultar la [guía de Unidades Funcionales](docs/frontend.md#unidades-funcionales) y la [comprobación visual](docs/frontend.md#comprobación-visual).

Los estilos usan Tailwind CSS y un tema compartido de Civitas. Consultar la [guía de estilos del frontend](docs/frontend.md#estilos-con-tailwind-css) para reutilizar la paleta y la tipografía.

Desde **Ingresar** se accede al login, registro y recuperación de contraseña simulados. Estos flujos funcionan sin backend, sin crear cuentas ni sesiones reales. Las rutas, validaciones y pasos para probarlos están en la [guía de autenticación simulada](docs/frontend.md#autenticación-simulada).

## Pruebas del frontend

Desde la raíz del proyecto:

```bash
pnpm --filter @civitas/frontend test
```

Para ejecutar un archivo específico, agregar su ruta relativa a `frontend/`:

```bash
pnpm --filter @civitas/frontend test src/components/common/FormLayout.test.tsx
```

Los comandos por funcionalidad están en la [guía del frontend](docs/frontend.md#pruebas).

La revisión de Unidades dejó **188 pruebas del frontend y 147 del backend aprobadas** (335 en total), tanto localmente como dentro de Docker de desarrollo. Para ejecutar todas las pruebas del monorepo:

```bash
pnpm test
```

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

## Documentación

- [Frontend: Unidades Funcionales, rutas, componentes reutilizables, pruebas y Docker](docs/frontend.md).
- [Backend: arquitectura, API de Unidades Funcionales, pruebas y Docker](docs/backend.md).
- [Frontend: estructura, rutas, autenticación simulada, componentes reutilizables y pruebas](docs/frontend.md).
- [Backend: desarrollo y arquitectura](docs/backend.md).
- [Guía de contribución y convenciones de nombres](CONTRIBUTING.md#convenciones-de-nombres).

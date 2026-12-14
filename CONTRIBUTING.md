# Guía de contribución - Civitas

## Convenciones de nombres

Estas reglas se aplican al backend, al frontend y a sus pruebas. Los módulos de ambas capas usan nombres en minúsculas con guiones (`kebab-case`). Los archivos que definen componentes React usan `PascalCase`. Los sufijos de responsabilidad y de pruebas se escriben en minúsculas después de un punto.

### Archivos y carpetas

En el **backend y en los módulos del frontend**, usar **minúsculas y guiones para separar palabras** (`kebab-case`). En los módulos con una responsabilidad definida, agregarla después de un punto: `<nombre-en-kebab-case>.<responsabilidad>.ts`.

Esta regla incluye servicios, tipos, modelos, configuración, helpers y hooks: `unidades-api.service.ts`, `http-client.service.ts`, `unidad-funcional.types.ts`, `api.config.ts`, `mock-listado-unidades.ts` y `use-consorcios.ts`. Se aplica al archivo; sus clases e interfaces mantienen PascalCase y las funciones y variables, camelCase. Por ejemplo, `unidades-api.service.ts` exporta `listarUnidades` y `http-client.service.ts` exporta `httpClient`.

Los **componentes de React**, incluidas páginas, layouts y el componente de rutas, usan **PascalCase** en el archivo y en la declaración exportada: `FormLayout.tsx`, `LoginPage.tsx`, `AppLayout.tsx`, `AppRoutes.tsx` y `App.tsx`. No agregar los sufijos `.component`, `.page` ni `.routes` a estos archivos: el nombre debe coincidir con el componente.

| Responsabilidad | Ejemplo de archivo | Declaración dentro del código |
| --- | --- | --- |
| Modelo de dominio | `consorcio.model.ts` | `class Consorcio` |
| Servicio | `unidad-funcional.service.ts` | `class UnidadFuncionalService` |
| Controlador | `consorcio.controller.ts` | `class ConsorcioController` |
| Rutas del backend | `consorcio.routes.ts` | `const router` |
| Contrato del repositorio | `consorcio.repository.ts` | `interface ConsorcioRepository` |
| Repositorio mock | `mock-consorcio.repository.ts` | `class MockConsorcioRepository` |
| Repositorio Prisma (cuando se implemente) | `prisma-consorcio.repository.ts` | `class PrismaConsorcioRepository` |
| Tipos de datos | `consorcio.types.ts` | `interface Consorcio` |
| Middleware | `error-handler.middleware.ts` | `function errorHandler` |
| Error de aplicación | `app.error.ts` | `class AppError` |
| Componente de React | `FormLayout.tsx` | `function FormLayout` |
| Página de React | `LoginPage.tsx` | `function LoginPage` |
| Rutas de React | `AppRoutes.tsx` | `function AppRoutes` |
| Servicio del frontend | `unidades-api.service.ts` | `function listarUnidades` |
| Cliente HTTP del frontend | `http-client.service.ts` | `const httpClient` |
| Tipos del frontend | `unidad-funcional.types.ts` | `interface UnidadFuncional` |
| Helper del frontend | `mock-listado-unidades.ts` | `function mockListadoUnidadesVacio` |

- Los prefijos de implementaciones van al principio y se separan con un guion: `mock-consorcio.repository.ts`, `prisma-consorcio.repository.ts` y `mock-listado-unidades.ts`.
- Usar `.types.ts` en plural para los módulos de tipos y `.routes.ts` para los routers del backend. Los servicios mantienen el sufijo `.service.ts` en ambas capas: `consorcio.service.ts` y `consorcios-api.service.ts`.
- Los helpers pueden llevar un nombre descriptivo sin sufijo de responsabilidad: `mock-pagination.ts`, `http-response.ts` y `mock-listado-unidades.ts`.
- Las carpetas, los fixtures JSON, las imágenes y los documentos propios también usan minúsculas y guiones: `entities-relations/`, `residentes-unidades.json`, `diagrama-base-datos-civitas.png`, `diagram-docs.md`.
- Se conservan los nombres de configuración, integración y entrada ya establecidos: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `vite-env.d.ts`, `vitest.d.ts`, `setup.ts`, `main.tsx`, `global.css`, `app.ts`, `server.ts` e `index.ts`. También los nombres convencionales del repositorio: `Dockerfile`, `README.md`, `CONTRIBUTING.md`, `LICENSE` y los archivos ocultos como `.env.example` y `.gitkeep`.
- El nombre del archivo debe coincidir exactamente con sus imports, incluidas las mayúsculas y minúsculas. Al renombrarlo, actualizar también mocks de módulos, pruebas, comandos y enlaces de la documentación.

### Nombres dentro del código

- Usar **PascalCase** para clases, interfaces, alias de tipos y componentes de React: `Consorcio`, `ConsorcioRepository`, `UnidadesQuery`, `LoginPage`.
- Las interfaces se nombran sin el prefijo `I`: `ConsorcioRepository`. La implementación expresa su variante: `MockConsorcioRepository`.
- Usar **camelCase** para funciones que no son componentes, métodos, variables y parámetros: `listarUnidades`, `obtenerPorId`, `successResponse`.
- Conservar los nombres de campos definidos por los contratos HTTP, los fixtures y la base de datos, como `consorcio_id` y `piso_dpto`. Esta convención de archivos y declaraciones no cambia esos contratos.

Por ejemplo, el servicio importa el contrato y el modelo desde archivos en minúsculas, pero los usa con PascalCase:

```ts
// services/consorcio.service.ts
import type { Consorcio } from "../models/consorcio.model";
import type { ConsorcioRepository } from "../repositories/consorcio.repository";

export class ConsorcioService {
  constructor(private repository: ConsorcioRepository) {}

  obtenerPorId(id: number): Promise<Consorcio | null> {
    return this.repository.findById(id);
  }
}
```

### Pruebas

Conservar el nombre completo del módulo y agregar `.test` antes de la extensión: `unidad-funcional.service.test.ts`, `mock-unidad-funcional.repository.test.ts`, `LoginPage.test.tsx` y `unidades-api.service.test.ts`. Si se divide una suite por comportamiento, agregar el escenario en minúsculas antes de `.test`: `UnidadFormPage.edit.test.tsx` o `unidades-api.service.detail.test.ts`.

Las pruebas de componentes conservan PascalCase en el nombre base. Las suites que no prueban un componente concreto usan kebab-case, aunque necesiten JSX: `auth.routes.test.tsx`, `unidades.routes.test.tsx` y `api-proxy.test.ts`.

Las pruebas del backend se ubican en `backend/tests/`, fuera de `src/`, agrupadas por alcance: `unit/` para módulos probados de forma aislada e `integration/` para colaboraciones entre capas o el contrato HTTP. Las pruebas del frontend se ubican en `frontend/tests/` con la misma clasificación; por ejemplo, montar `HomePage` directamente va en `unit/pages/` y comprobar cómo una página responde a los cambios de ruta va en `integration/pages/`. Reservar `e2e/` para recorridos completos del sistema.

Antes de abrir un Pull Request, comprobar que los archivos nuevos respeten estas reglas, que las referencias y la documentación estén actualizadas, y ejecutar desde la raíz:

```bash
pnpm test
pnpm build
```

## Ramas principales

El proyecto utiliza las siguientes ramas principales:

- `main`: contiene las versiones estables del proyecto.
- `develop`: rama de integración del desarrollo.

No se realizarán desarrollos directamente sobre `main` o `develop`.

## Ramas de trabajo

Cada tarea se desarrollará en una rama propia creada a partir de `develop`.

Formato:

`tipo/descripcion`

Tipos utilizados:

- `feature/`: nuevas funcionalidades.
- `fix/`: corrección de errores.
- `docs/`: documentación.
- `refactor/`: refactorizaciones.
- `test/`: pruebas.
- `chore/`: configuración o mantenimiento.

Ejemplos:

- `feature/unidades-api`
- `feature/login-mock`
- `fix/paginacion-unidades`
- `docs/git-workflow`

Una vez terminada la tarea se abrirá un Pull Request hacia `develop`.

## Commits

Los commits deben ser pequeños, descriptivos e identificables.

Formato recomendado:

`tipo: descripción breve`

Ejemplos:

- `feat: agregar listado mock de unidades`
- `fix: corregir paginación de unidades`
- `docs: documentar estrategia de ramas`
- `refactor: unificar respuestas HTTP`
- `test: agregar casos de prueba de reclamos`
- `chore: configurar eslint`

Cada integrante deberá realizar los commits utilizando su propia cuenta de GitHub y su identidad real.

## Pull Requests

Todo cambio destinado a `develop` deberá realizarse mediante Pull Request.

El Pull Request deberá:

- indicar qué tarea/ticket resuelve;
- resumir los cambios realizados;
- identificar al implementador;
- tener asignado el revisor correspondiente;
- ser aprobado antes del merge.

No se realizarán merges del propio Pull Request sin la revisión acordada.

## Revisiones cruzadas

Se utilizará la siguiente rotación:

Federico → Homero → Martín → Matías → Nicolás → Federico

Esto significa que:

- Homero revisa a Federico.
- Martín revisa a Homero.
- Matías revisa a Martín.
- Nicolás revisa a Matías.
- Federico revisa a Nicolás.

El revisor debe comprobar que el cambio cumpla los criterios de aceptación antes de aprobar el Pull Request.

## Flujo de trabajo

1. Actualizar `develop`.
2. Crear una rama para la tarea.
3. Realizar cambios y commits.
4. Publicar la rama en GitHub.
5. Crear un Pull Request hacia `develop`.
6. Solicitar revisión al integrante correspondiente.
7. Corregir observaciones si existen.
8. Obtener aprobación.
9. Realizar merge a `develop`.

## Trazabilidad

Cada integrante debe trabajar utilizando su propia cuenta e identidad de Git.

Las ramas, commits y Pull Requests deben permitir identificar claramente:

- quién realizó el cambio;
- qué tarea corresponde;
- qué cambios fueron realizados;
- quién revisó el trabajo.

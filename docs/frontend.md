# Frontend de Civitas

El frontend usa React, TypeScript, Vite, React Router y Tailwind CSS 4, integrado mediante `@tailwindcss/vite`. Los comandos de esta guía se ejecutan desde la raíz del repositorio, salvo indicación contraria. Los requisitos de Node y pnpm y la instalación inicial están en el [README](../README.md).

## Alcance actual

La estructura global incluye header, footer, menú de navegación y contenido principal compartidos por todas las pantallas, incluida la página de ruta inexistente. La navegación se adapta a pantallas pequeñas y señala la sección activa.

Unidades Funcionales incluye listado, búsqueda, filtro por consorcio, paginación, detalle y formularios de alta y edición conectados a la API mock. Los formularios validan y guardan los datos; los cambios se mantienen en memoria hasta reiniciar el backend.

Consorcios incluye listado con filtros y paginación, detalle y formularios conectados a la API mock. El alta envía POST; la edición envía PATCH solo con los campos que cambiaron y no envía nada si no hay cambios. Ambos formularios validan `numero` como entero entre 1 y 9999, muestran la espera, conservan los valores si falla la API y confirman el guardado después de una respuesta exitosa. Las escrituras siguen en memoria hasta reiniciar el backend.

Reclamos, Residentes y Profesionales incluyen listado, filtros, paginación, detalle y formularios de alta y edición. Unidades, Consorcios, Reclamos, Residentes y Profesionales reutilizan `ListLayout` y `FormLayout`.

El Home presenta indicadores mock y accesos rápidos. El perfil muestra datos ficticios de solo lectura. Profesionales incluye listado, filtros, detalle y formularios de alta (`POST`) y edición (`PUT`) conectados al backend mock mediante `profesionales-api.service.ts`.

Las pantallas de login, registro y recuperación de contraseña reutilizan `FormLayout` y ofrecen flujos simulados. La interfaz funciona sin sesión.

El header muestra el isotipo animado y el nombre **Civitas** mediante `Brand.tsx`. Los colores compartidos se configuran en el tema de `global.css`.

## Desarrollo y compilación

```bash
pnpm --filter @civitas/frontend dev
```

Abre el frontend en `http://localhost:5173`. Para consultar y guardar Unidades, también debe estar iniciado el backend en `http://localhost:3000`. Se pueden levantar ambos desde la raíz con:

```bash
pnpm dev
```

Abrir `http://localhost:5173/unidades`. La API local usa fixtures en memoria, por lo que no requiere PostgreSQL. El shell y el perfil pueden recorrerse sin la API; las consultas y el guardado muestran un error recuperable si no logran conectarse.

```bash
pnpm --filter @civitas/frontend build
```

Comprueba TypeScript y genera los archivos estáticos de producción en `frontend/dist/`.

## Estructura

Los módulos del frontend usan kebab-case, igual que los del backend: `unidades-api.service.ts`, `http-client.service.ts`, `unidad-funcional.types.ts` y `mock-listado-unidades.ts`. Los archivos que definen componentes React usan PascalCase y coinciden con el componente exportado: `App.tsx`, `FormLayout.tsx`, `LoginPage.tsx` y `AppRoutes.tsx`, sin sufijos `.component` o `.page`. Las pruebas conservan el nombre del módulo o componente: `LoginPage.test.tsx` y `unidades-api.service.test.ts`. Las suites de rutas que no definen componentes se nombran en kebab-case: `auth.routes.test.tsx` y `unidades.routes.test.tsx`. Dentro del código, las clases e interfaces mantienen PascalCase y las funciones y variables, camelCase. Se conservan los archivos de entrada, estilos e integración con herramientas, como `main.tsx`, `global.css`, `setup.ts`, `vitest.d.ts` y `vite-env.d.ts`. Ver [Convenciones de nombres](../CONTRIBUTING.md#convenciones-de-nombres).

Las rutas de esta tabla son relativas a `frontend/`:

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `src/main.tsx` | Monta la aplicación React. |
| `src/App.tsx` | Conecta `BrowserRouter`, `AppLayout`, `AppRoutes` y los estilos globales. |
| `src/routes/AppRoutes.tsx` | Define las rutas y normaliza las barras finales. |
| `src/components/layout/` | Contiene `AppLayout`, `Header`, `Footer` y `Navigation`. |
| `src/components/layout/Navigation.tsx` | Mantiene activa la sección correspondiente al navegar por las subrutas de cada entidad. |
| `src/components/common/Brand.tsx` | Muestra la marca del header y enlaza al inicio. |
| `src/components/common/ListLayout.tsx` | Presenta tablas con columnas, registros y acciones configurables. |
| `src/components/common/FormLayout.tsx` | Presenta formularios con campos y acciones proporcionados por cada pantalla. |
| `src/components/common/Paginacion.tsx` | Presenta el rango, el total y los controles genéricos de paginación. |
| `src/pages/` | Contiene Home, portal del residente, perfil, autenticación simulada, Consorcios, Unidades, Residentes, Profesionales, Reclamos y otras pantallas. |
| `src/pages/ConsorciosPage.tsx` | Consulta el listado, filtros, paginación y estados de carga, error y lista vacía. Conserva la consulta en la URL. |
| `src/pages/ConsorcioDetailPage.tsx` | Consulta un consorcio por ID, confirma altas y ediciones exitosas y permite volver al listado o abrir la edición. |
| `src/pages/ConsorcioFormPage.tsx` | Comparte los formularios de alta y edición, valida los campos, guarda el alta mediante POST y la edición mediante PATCH parcial, y precarga los datos mediante GET. Controla la espera, los errores recuperables y el envío duplicado. |
| `src/pages/UnidadesPage.tsx` | Gestiona la consulta del listado, los filtros, la URL y los estados de carga, vacío y error. |
| `src/pages/UnidadDetailPage.tsx` | Consulta una unidad por ID y permite volver al listado o abrir edición. |
| `src/pages/UnidadFormPage.tsx` | Comparte los campos, validaciones y guardado de alta y edición; precarga la edición desde la API. |
| `src/pages/ReclamosPage.tsx` | Muestra el listado paginado, los filtros y la acción de baja con confirmación. |
| `src/pages/ReclamoDetailPage.tsx` | Consulta un reclamo por ID y permite abrir su edición. |
| `src/pages/ReclamoFormPage.tsx` | Inicia el alta con campos vacíos y precarga la edición. Confirma el guardado cuando la API devuelve un reclamo válido. |
| `src/components/unidades/UnidadesPagination.tsx` | Muestra el rango de registros, la página y los controles de paginación. |
| `src/services/http-client.service.ts` | Configura `httpClient` con Axios y centraliza la lectura de respuestas y los errores mediante `solicitar` y `ApiError`. |
| `src/services/unidades-api.service.ts` | Exporta las funciones de consulta, alta, reemplazo, edición parcial y baja de Unidades. |
| `src/services/consorcios-api.service.ts` | Exporta las funciones de consulta y CRUD de Consorcios. |
| `src/services/residentes-api.service.ts` | Exporta las funciones de consulta, alta, edición y baja de Residentes. |
| `src/pages/ProfesionalesPage.tsx` | Listado con filtros, paginación y enlace al detalle. |
| `src/pages/ProfesionalDetailPage.tsx` | Detalle por ID y acceso a edición. |
| `src/pages/ProfesionalFormPage.tsx` | Alta y edición compartidas; validación local; guardado mediante POST y PUT. |
| `src/components/profesionales/ProfesionalesPagination.tsx` | Controles de paginación del listado. |
| `src/services/profesionales-api.service.ts` | Exporta listado, detalle, alta, reemplazo, actualización parcial y baja de Profesionales. |
| `src/types/profesional.types.ts` | Define `Profesional`, `DatosProfesional`, `ActualizarProfesional` y la consulta del listado. |
| `src/services/reclamos-api.service.ts` | Exporta las consultas, el alta, la edición con PATCH y la baja de Reclamos. |
| `src/services/health-api.service.ts` | Consulta el estado de la API. |
| `src/config/api.config.ts` | Define `/api` como base de las peticiones. |
| `src/types/unidad-funcional.types.ts` | Define la unidad, la consulta del listado y el resultado paginado. |
| `src/pages/LoginPage.tsx` | Simula el ingreso y redirige al inicio. |
| `src/pages/RegisterPage.tsx` | Valida los campos del registro y muestra su confirmación simulada. |
| `src/pages/PasswordRecoveryPage.tsx` | Muestra el formulario y la confirmación de recuperación simulada. |
| `src/styles/global.css` | Importa Tailwind con Preflight y define la paleta y la tipografía de Civitas mediante `@theme`. |
| `tests/setup.ts` | Registra los matchers de Testing Library sobre el `expect` de Vitest del frontend y configura la limpieza entre pruebas. |
| `tests/vitest.d.ts` | Extiende los tipos de `Matchers<R, T>` de Vitest con los matchers de jest-dom. |
| `vite.config.ts` | Configura React, el plugin de Tailwind y el servidor de desarrollo. |
| `vitest.config.ts` | Integra la configuración de Vite con Vitest y el entorno jsdom. |
| `vitest.integration.config.ts` | Ejecuta las suites HTTP en Node con un backend mock iniciado por `vitest.integration.setup.mjs`. |

Los componentes definen sus estilos mediante clases de Tailwind en `className`. El único archivo CSS propio es `src/styles/global.css`. Las pruebas unitarias, de integración y de servicios se agrupan fuera de `src/`, en `tests/unit/` y `tests/integration/`.

### Servicios de API por entidad

Cada servicio define las rutas y los datos de su entidad y exporta funciones en camelCase, como `listarConsorcios`, `crearUnidad` u `obtenerResidente`. Todas usan la misma instancia `httpClient` y el helper `solicitar`, que retira el envoltorio `success`/`data`, conserva los errores HTTP y sus detalles y propaga las cancelaciones. Las opciones de cada función permiten pasar una señal de `AbortController`.

Las validaciones específicas de una respuesta, como comprobar el ID devuelto al guardar una unidad, permanecen en el servicio de esa entidad. Las reglas de negocio se ejecutan en el backend. El servicio de Profesionales expone las mismas operaciones que el contrato HTTP (GET, POST, PUT, PATCH y DELETE). Los tipos JSON se definen en `src/types/`. La `fecha_creacion` de un reclamo, por ejemplo, llega como texto ISO.

Las pantallas de Unidades, Residentes y Reclamos usan sus respectivos servicios. El formulario de Reclamos usa `POST` para el alta y `PATCH` para la edición. Los campos omitidos al editar conservan su valor, incluido el presupuesto. El contrato de la edición está en la guía del backend. [Edición parcial de Reclamos](backend.md#edición-parcial-de-reclamos)

El cliente HTTP de Reclamos comprueba los registros y los datos de paginación antes de mostrarlos. Si abrís `/reclamos?limit=0`, usá **Limpiar filtros** para volver a la página 1 con 10 registros por página.

## Estilos con Tailwind CSS

El bloque `@theme` de [global.css](../frontend/src/styles/global.css) define los colores y las familias tipográficas del frontend. El azul del isotipo (`#003B72`) se usa para las acciones principales, los enlaces y la marca. La cabecera, el menú y los paneles usan una superficie blanca sobre un fondo gris azulado.

| Uso | Ejemplos de clases |
| --- | --- |
| Acción principal | `bg-civitas-primary`, `text-civitas-on-primary`, `hover:bg-civitas-primary-hover` |
| Página y superficies | `bg-civitas-background`, `bg-civitas-surface`, `bg-civitas-chrome` |
| Selección sobre fondo claro | `bg-civitas-selected`, `text-civitas-primary` |
| Barra lateral | `bg-civitas-nav`, `text-civitas-nav-text`, `aria-[current=page]:bg-civitas-nav-active` |
| Texto y bordes | `text-civitas-text`, `text-civitas-text-muted`, `border-civitas-border`, `border-civitas-control-border` |
| Tipografía | `font-display` para títulos y marca, `font-sans` para el resto y `tabular-nums` para importes y conteos |

Usá [Boton](../frontend/src/components/common/Boton.tsx) para acciones con variantes `primary`, `secondary`, `ghost` y `danger`. En formularios, indicá `type="submit"` para enviar y pasá `cargando` mientras la solicitud está pendiente. Para enlaces de navegación con aspecto de botón, usá `civitas-btn` con su clase de variante.

[FormLayout](../frontend/src/components/common/FormLayout.tsx) aplica el estilo de campos a los formularios. Para filtros fuera de ese layout, usá `civitas-control` en el campo y `civitas-toolbar` en el formulario. [ListLayout](../frontend/src/components/common/ListLayout.tsx) organiza el encabezado, los filtros, la tabla y la paginación. Las pantallas pasan un mensaje de vacío según haya filtros activos.

Los mensajes usan `civitas-feedback`, con `data-tone="success"` para confirmaciones y `data-tone="danger"` para errores. En las etiquetas `civitas-badge`, el texto identifica el estado y `data-tone` le asigna el color. Por ejemplo, **Resuelto** usa verde y **Cancelado** usa gris.

Importá los iconos desde `lucide-react`. Usá 16 px en acciones y 20 px para el menú. Si ya hay una etiqueta visible, marcá el icono con `aria-hidden="true"`. Si el control solo tiene un icono, dale un nombre accesible con `aria-label`.

En escritorio, el menú lateral muestra los iconos y se expande al pasar el mouse o al navegar con el teclado. Hasta 760 px, el botón flotante abre y cierra el menú.

Las pruebas con jsdom comprueban el comportamiento de los componentes. Para verificar colores, medidas, foco y adaptación a pantallas pequeñas, complementar las pruebas con una revisión en el navegador.

## Rutas

| Ruta | Pantalla actual |
| --- | --- |
| `/` | Dashboard con indicadores mock y accesos rápidos. |
| `/login` | Formulario de ingreso simulado. |
| `/registro` | Formulario de creación de cuenta simulada. |
| `/recuperar-contrasena` | Formulario de solicitud de recuperación simulada. |
| `/consorcios` | Listado conectado a la API, filtros, paginación y acceso al alta. |
| `/consorcios/nuevo` | Alta validada y conectada mediante POST. |
| `/consorcios/:id` | Detalle conectado a la API. |
| `/consorcios/:id/editar` | Formulario precargado mediante GET y conectado mediante PATCH; envía solo los campos modificados. |
| `/unidades` | Listado conectado a la API, búsqueda, filtro y paginación. |
| `/unidades/nueva` | Formulario de alta con validación y guardado mediante POST. |
| `/unidades/:id` | Detalle conectado a la API. |
| `/unidades/:id/editar` | Formulario precargado desde la API, con guardado mediante PUT. |
| `/residentes` | Listado paginado de residentes con filtros y orden por ID. |
| `/residentes/nuevo` | Alta de residente mediante POST. |
| `/residentes/:id` | Detalle de residente. |
| `/residentes/:id/editar` | Edición de residente mediante PUT. |
| `/profesionales` | Listado con filtros y paginación. |
| `/profesionales/nueva` | Alta de profesional mediante POST. |
| `/profesionales/:id` | Detalle. |
| `/profesionales/:id/editar` | Edición de profesional mediante PUT. |
| `/reclamos` | Listado paginado de reclamos con filtros. |
| `/reclamos/nuevo` | Alta de reclamo mediante POST. |
| `/reclamos/:id` | Detalle de reclamo. |
| `/reclamos/:id/editar` | Edición de reclamo mediante PATCH. |
| `/perfil` | Perfil con datos ficticios de contacto y rol. |
| `/portal-residente` | Portal con resumen mock de expensas y accesos rápidos. |
| `/mis-expensas`, `/reservas`, `/avisos` | Pantallas temporales del portal. |
| Cualquier ruta no definida | Página no encontrada. |

## Consorcios

El listado consume `GET /api/consorcios` mediante `consorcios-api.service.ts`. Permite filtrar por nombre, calle y ciudad; la API combina coincidencias parciales sin distinguir mayúsculas. La página, el límite y los filtros se conservan en la URL. Al aplicar o limpiar filtros, el listado vuelve a la página 1. El orden inicial lo define la API por ID ascendente.

La paginación presenta el total y los metadatos recibidos de la API. El detalle consume `GET /api/consorcios/:id`; muestra estados de carga, ID inválido, registro inexistente, error recuperable y confirmación tras un alta o edición exitosa. Los enlaces al detalle, a la edición y de regreso conservan la consulta del listado.

El alta comienza vacía y la edición se precarga con GET. Ambos formularios exigen `nombre`, `calle` y `ciudad` no vacíos al recortar espacios y `numero` como entero entre `1` y `9999` inclusive. El alta envía `POST /api/consorcios`; la edición calcula los cambios respecto de los datos precargados, envía `PATCH /api/consorcios/:id` solo con los campos modificados y muestra **No hay cambios para guardar.** sin enviar peticiones si no hubo modificaciones. Mientras se guarda, bloquea envíos duplicados; ante errores, conserva el borrador y permite reintentar. Las escrituras permanecen en memoria hasta reiniciar el backend.

`Navigation` usa `NavLink`. Las secciones de Consorcios, Unidades, Residentes, Reclamos y Profesionales se mantienen activas en sus rutas de alta, detalle y edición. Una ruta desconocida como `/unidades/1/otra-seccion` muestra la página de error sin activar Unidades. Al agregar una sección al menú, se debe definir su ruta en `AppRoutes.tsx` y su enlace en `Navigation.tsx`. `AppLayout` proporciona el header, el menú y el footer de todas las pantallas.

Las URLs con barra final se normalizan: `/perfil/` pasa a `/perfil`. Se conservan los parámetros de consulta, el fragmento y el estado de navegación; la redirección reemplaza la entrada del historial. Una ruta desconocida sigue mostrando la página de error aunque tenga barra final.

## Home y portal del residente

`HomePage.tsx` presenta tarjetas con estadísticas de ejemplo y enlaces a las cinco secciones. El selector de modo en la barra lateral permite alternar entre los menús de administrador y residente. El portal muestra un resumen simulado de expensas y ofrece un acceso directo al formulario de reclamos.

## Residentes

El listado filtra por nombre, apellido y DNI, permite ordenar por ID y obtiene la paginación de la API. **Buscar** aplica los filtros y reinicia la página. El enlace de un nombre abre el detalle del residente.

Los formularios de alta y edición usan POST y PUT. El detalle muestra la confirmación del guardado. Las operaciones HTTP, incluida la baja, se describen en el [contrato de Residentes](residentes-docs.md).

## Profesionales

El listado filtra por nombre, apellido, especialidad y matrícula, ordena por ID y obtiene la paginación de la API. **Buscar** aplica los filtros y reinicia la página. El enlace de un nombre abre el detalle.

Los formularios de alta y edición usan POST y PUT (`crearProfesional` / `reemplazarProfesional`). El detalle confirma el guardado con un mensaje de éxito. El contrato HTTP está en la [guía de Profesionales](profesionales-docs.md).

### Contrato de datos y escritura

La entidad y los cuerpos obligatorios de alta/reemplazo están en la [guía de la API de Profesionales](profesionales-docs.md). En el front, `DatosProfesional` coincide con POST y PUT:

| Campo | Obligatorio en formulario / POST / PUT | Notas |
| --- | --- | --- |
| `nombre` | Sí | Texto no vacío. |
| `apellido` | Sí | Igual que `nombre`. |
| `dni` | Sí | Texto no vacío. |
| `email` | Sí | Texto no vacío. |
| `matricula` | Sí | Texto no vacío. |
| `especialidad` | Sí | Texto no vacío. |
| `telefono` | No | Opcional; si falta, la API puede persistir `""`. |

`src/services/profesionales-api.service.ts` mapea:

- `GET /api/profesionales` → `listarProfesionales` (`data` + `meta`).
- `GET /api/profesionales/:id` → `obtenerProfesional`.
- `POST /api/profesionales` → `crearProfesional` (`201`).
- `PUT /api/profesionales/:id` → `reemplazarProfesional`.
- `PATCH /api/profesionales/:id` → `actualizarProfesional` (al menos un campo).
- `DELETE /api/profesionales/:id` → `eliminarProfesional`.

El servicio valida la forma del `Profesional` devuelto y que el `id` coincida con el solicitado en operaciones por ID.

### Pruebas

Las pruebas de listado, filtros, detalle y formularios están en `tests/integration/pages/`. La navegación se verifica en `tests/integration/routes/`, las validaciones de respuesta en `tests/unit/services/` y el contrato HTTP contra un backend temporal en `tests/integration/services/`.

## Unidades Funcionales

La interfaz consulta y guarda Unidades mediante las funciones de `unidades-api.service.ts`, que utilizan el cliente Axios compartido. No importa fixtures del backend en el código de las pantallas y no requiere autenticación. La baja está disponible mediante la API, sin un botón de eliminación en estas pantallas.

### Listado, filtros y paginación

El listado usa `ListLayout` para mostrar ID, piso/departamento y consorcio. El enlace del piso/departamento abre el detalle de esa unidad. Los controles de búsqueda se envían al pulsar **Buscar**; escribir un borrador no dispara consultas. El ID de consorcio es opcional como filtro, pero, si se ingresa, debe ser un entero seguro positivo.

| Parámetro | Valor inicial | Uso |
| --- | --- | --- |
| `piso_dpto` | Sin filtro | Búsqueda parcial; se quitan espacios de los extremos y la API ignora mayúsculas/minúsculas. |
| `consorcio_id` | Sin filtro | Coincidencia exacta con el ID del consorcio. |
| `page` | `1` | Página solicitada. |
| `limit` | `10` | Registros por página; el selector ofrece `2`, `5` y `10`, y conserva un límite distinto recibido en la URL. |
| `sortBy` | `id` | Ordenamiento por `id` o `consorcio_id`. |
| `order` | `asc` | Orden ascendente o descendente. |

Los filtros aplicados, la página, el límite y el ordenamiento se leen de la URL. El ordenamiento se configura mediante `sortBy` y `order` y se conserva al navegar. La API filtra, ordena y pagina los resultados. El frontend muestra los registros y metadatos recibidos.

Buscar, limpiar filtros o cambiar el límite reinicia la página a `1`. Los controles **Anterior** y **Siguiente** respetan los límites de las páginas. El indicador muestra el rango de registros y el total filtrado. Si no hay coincidencias, informa el listado vacío y **Sin páginas**; una página posterior a la última conserva el total y permite regresar a una página válida.

Las consultas presentan estados de carga y error con reintento. Al cambiar la consulta o abandonar la pantalla se cancela la petición pendiente y se ignoran sus respuestas atrasadas. Volver con el historial restaura los filtros aplicados.

### Detalle y navegación

El detalle consulta el ID de la ruta y muestra `id`, `piso_dpto` y `consorcio_id`. Mientras carga no ofrece edición. Distingue un ID inválido, una unidad inexistente (`404`) y un fallo recuperable de servidor o conexión. Un ID inválido se rechaza sin consultar la API.

**Volver al listado**, **Editar unidad** y **Cancelar** conservan filtros, página, límite y ordenamiento. Las consultas de detalle y precarga de edición se cancelan al salir o cambiar de unidad.

### Contrato de datos y consultas

La entidad conserva `id`, `piso_dpto` y `consorcio_id`, según la [guía de la API de Unidades](./backend.md#contrato-de-unidades-funcionales). `src/services/unidades-api.service.ts` define sus consultas y escrituras mediante el cliente compartido de `src/services/http-client.service.ts`.

- `GET /api/unidades` devuelve los registros en `data.data` y los metadatos en `data.meta` (`page`, `limit`, `total` y `totalPages`).
- `GET /api/unidades/:id` devuelve la unidad en `data`.
- `POST /api/unidades` recibe `piso_dpto` y `consorcio_id` y devuelve la unidad creada en `data` con estado `201`.
- `PUT /api/unidades/:id` recibe ambos campos editables. `PATCH /api/unidades/:id` recibe uno o ambos. Los dos devuelven la unidad actualizada en `data` con estado `200`.
- `DELETE /api/unidades/:id` devuelve la unidad eliminada en `data` con estado `200`.
- Los errores tienen `success: false` y un objeto `error`. `ApiError` conserva el estado HTTP, código, mensaje y los detalles de validación. Las cancelaciones se propagan y las pantallas ignoran las respuestas de consultas canceladas.

El servicio comprueba los campos de cada unidad y la coherencia de las filas con los metadatos de paginación. En las operaciones por ID, verifica que la unidad devuelta corresponda al ID solicitado. Un JSON exitoso con datos inválidos produce un `ApiError` con código `INVALID_RESPONSE`.

`listarUnidades(query, { signal })` devuelve directamente `{ data, meta }` y `obtenerUnidad(id, { signal })` devuelve la unidad, retirando el envoltorio HTTP `success`/`data`. La señal es opcional y permite cancelar las peticiones con `AbortController`.

`crearUnidad(datos)` y `reemplazarUnidad(id, datos)` devuelven la unidad confirmada por la API.

### URL de la API

El navegador consulta `/api` en el mismo origen que sirve el frontend. `src/config/api.config.ts` define esa base, utilizada por el cliente Axios compartido.

En desarrollo, Vite reenvía `/api/unidades` al backend conservando la dirección `/api/unidades`, incluidos sus parámetros. Su destino predeterminado es `http://localhost:3000`. Para usar otro puerto, copiar `frontend/.env.example` a `frontend/.env`, ignorado por Git, y ajustar:

```dotenv
API_PROXY_TARGET=http://localhost:4000
```

Reiniciar Vite después de cambiarla y comprobar que el backend escuche en ese puerto. `API_PROXY_TARGET` se lee en la configuración del servidor Vite y no se expone al navegador. Vite carga los archivos de entorno de `frontend/`, no el `.env` de la raíz. Docker Compose proporciona `http://backend:3000`, que utiliza el puerto interno del backend aunque cambie `BACKEND_PORT` en el host.

En producción, Nginx realiza el mismo reenvío con `frontend/nginx.conf`. `proxy_pass http://civitas_backend` no lleva una barra final, para conservar la ruta completa. El prefijo `/api` se agrega una sola vez en Express. La imagen se compila sin necesitar una URL del backend. Para cambiar el destino de producción, actualizar el proxy de Nginx; `API_PROXY_TARGET` solo configura Vite. El navegador mantiene `/api`, por lo que no depende del nombre interno del contenedor ni del dominio publicado.

Para verificar el recorrido completo, iniciar frontend y backend y consultar `http://localhost:5173/api/health`. La suite `tests/integration/proxy/api-proxy.test.ts` comprueba el reenvío real de Vite, incluidos los parámetros, las escrituras y los errores JSON. `pnpm preview` permite revisar el build local con el proxy de Vite; el despliegue utiliza Nginx.

### Alcance de los formularios

Alta y edición comparten un formulario basado en `FormLayout`. `piso_dpto` es obligatorio, admite hasta 20 caracteres y no acepta solo espacios. `consorcio_id` es obligatorio, se ingresa como número y debe ser un entero seguro positivo. El backend comprueba que el consorcio exista. El ID de la unidad no se ingresa manualmente.

El alta comienza con campos vacíos. La edición los precarga mediante `GET /api/unidades/:id`. **Cancelar**, antes de guardar, descarta el borrador y regresa al detalle. Cambiar de unidad o regresar al alta no arrastra el borrador ni los errores anteriores.

**Guardar unidad** envía el alta por POST y **Guardar cambios** envía la edición por PUT. Se puede enviar con el botón o con Enter. Mientras guarda, se bloquean los campos y el botón para evitar envíos duplicados. Los mensajes nativos de campos inválidos dependen del idioma del navegador.

El guardado se confirma cuando la API devuelve una unidad válida. Se abre el detalle del ID devuelto, se consultan sus datos y se mantienen los parámetros del listado. Ante errores, se informa el problema y se conserva el borrador para corregirlo o reintentar.

Al abandonar el formulario, sus respuestas tardías no redirigen ni alteran otro borrador. Una petición ya enviada puede completar el guardado en el backend. Los cambios se mantienen en memoria y se pierden al reiniciarlo.

### Comprobación visual

Ejecutar `pnpm dev` y abrir `http://localhost:5173/unidades`. Con el backend recién iniciado:

| Acción | Resultado esperado |
| --- | --- |
| Abrir el listado | Unidades `1` (`3° A`), `2` (`5° B`) y `3` (`1° C`); indicador `Mostrando 1–3 de 3 unidades`. |
| Elegir 2 por página y pulsar Siguiente | Unidad `3`, página 2 de 2 e indicador `Mostrando 3–3 de 3 unidades`; Siguiente queda deshabilitado. |
| Buscar `B` y filtrar por consorcio `1` | Solo `5° B`; la página vuelve a 1 y los parámetros aparecen en la URL. |
| Buscar texto sin coincidencias y luego limpiar filtros | Primero aparece el mensaje de listado vacío; al limpiar, vuelven los registros desde la página 1. |
| Abrir un piso/departamento y entrar en edición | Se consultan los datos de esa unidad y se mantienen los parámetros del listado. |
| Modificar datos y cancelar antes de guardar | El detalle conserva los valores originales. |
| Abrir Nueva unidad funcional | Campos vacíos; exige ambos datos y rechaza espacios, consorcios cero, negativos, decimales o fuera del rango seguro. |
| Crear `PB D` con consorcio `1` | Abre el detalle del nuevo ID y muestra la confirmación de creación. |
| Editar esa unidad y guardar | El detalle y las consultas posteriores muestran los cambios confirmados. |
| Guardar con consorcio `999` | Informa que el consorcio no existe y conserva los campos para corregirlos. |
| Abrir `/unidades/999` o `/unidades/999/editar` | Mensaje de unidad inexistente, sin formulario de edición disponible. |
| Abrir `/unidades/abc` o `/unidades/0/editar` | Mensaje de ID inválido, sin consultar la API. |
| Detener el backend e intentar guardar un alta | Muestra un error y conserva el borrador; al reiniciar la API, permite guardar nuevamente. |
| Reducir el ancho de la ventana o activar el modo móvil | Menú y formularios se adaptan; la tabla permite desplazamiento horizontal si hace falta. |

La pestaña Network permite comprobar los parámetros de las consultas y los cuerpos de POST y PUT. Los formularios inválidos no deben enviar escrituras. Para detener los servidores locales, pulsar `Ctrl+C`.

### Registro de QA y Aprobación — Unidades Funcionales

- **Fecha:** 2026-11-30
- **Responsable / Revisor:** Homero / Martín Alcaraz
- **Entorno verificado:** Local (`http://localhost:5173` → proxy `/api` a `http://localhost:3000`) y API pública Render (`https://civitas-api-75xq.onrender.com/api`)
- **Suites automatizadas:** `8` archivos de test / `183` pruebas aprobadas en frontend (`pnpm --filter @civitas/frontend test unidad`)
- **Estado:** Aprobado

#### Casos verificados y resultados

| Caso de prueba | Comprobación realizada | Resultado |
| --- | --- | --- |
| **Listado y paginación** | Carga inicial en `/unidades`, cambio de `limit` (`2`, `5`, `10`), navegación entre páginas, total filtrado y conservación de parámetros en URL. | `200 OK`, renderizado correcto de `{ data, meta }` y controles de paginación. |
| **Filtros combinados y lista vacía** | Búsqueda por `piso_dpto` y `consorcio_id` desde página `> 1`, búsqueda sin coincidencias y **Limpiar filtros**. | Reinicio automático a `page=1`, mensaje de vacío contextual y restauración del listado. |
| **Detalle y manejo de errores** | Consulta en `/unidades/1`, ID inválido (`/unidades/abc`, `/unidades/0`) e ID inexistente (`/unidades/999`). | `200 OK` en válido; rechazo local sin request en ID inválido y manejo controlado de `404 NOT_FOUND`. |
| **Alta, edición y cancelación** | Alta en `/unidades/nueva` (`POST`, `201`), precarga en `/unidades/:id/editar` (`GET`), modificación y **Cancelar** vs **Guardar cambios** (`PUT`, `200`). | **Cancelar** descarta cambios sin mutar estado; **Guardar** bloquea doble envío y redirige con confirmación. |
| **Validación y fallo de red** | Envío con consorcio inexistente (`999`) y simulación de corte de backend durante el guardado. | `404 NOT_FOUND` / error de red mostrado con `role="alert"` conservando los datos del formulario. |
| **Baja por API (`DELETE`)** | Baja de unidad sin vínculos (`DELETE /api/unidades/:id`), verificación posterior con `GET` y prueba de baja sobre unidad con vínculos (`DELETE /api/unidades/1`). | `200 OK` en unidad libre y `404 NOT_FOUND` posterior; `409 CONFLICT` protegiendo unidades con residentes o reclamos vinculados. |
| **Consola y Network** | Inspección en DevTools durante todo el recorrido CRUD y ejecución de suites Vitest (`unit`, `routes` e `integration`). | Sin errores en consola ni advertencias no controladas; códigos HTTP (`200`, `201`, `400`, `404`, `409`) conformes al contrato. |

## Profesionales

La interfaz consulta y guarda Profesionales mediante `profesionales-api.service.ts`. El alta usa POST y la edición PUT; los cambios se mantienen en memoria hasta reiniciar el backend.

### Listado, filtros, orden y paginación

El listado usa `ListLayout` para mostrar ID, nombre y apellido, especialidad y matrícula. El enlace del nombre abre el detalle. Los filtros de texto se aplican con **Buscar**; escribir un borrador no dispara consultas.

| Parámetro | Valor inicial | Uso |
| --- | --- | --- |
| `nombre` | Sin filtro | Búsqueda parcial; se quitan espacios externos. |
| `apellido` | Sin filtro | Búsqueda parcial. |
| `especialidad` | Sin filtro | Búsqueda parcial. |
| `matrícula` | Sin filtro | Búsqueda parcial. |
| `page` | `1` | Página solicitada. |
| `limit` | `10` | Registros por página. |
| `sortBy` | `id` | Solo `id`. |
| `order` | `asc` | Ascendente o descendente; el selector **Orden por ID** actualiza la URL. |

**Limpiar filtros** reinicia la página a `1` y conserva el orden y el límite. La paginación usa `ProfesionalesPagination`, con el mismo comportamiento que el listado de Unidades.

### Detalle y formularios

El detalle consulta `GET /api/profesionales/:id` y muestra todos los campos de la entidad. Los enlaces conservan los parámetros del listado.

Los formularios comparten `FormLayout`. **Guardar** envía POST o PUT, bloquea controles mientras guarda y redirige al detalle con confirmación. **Cancelar** vuelve al detalle o al listado conservando los parámetros del listado en la URL.

## Autenticación simulada

El enlace **Ingresar** del header lleva a `/login`. Desde allí se puede acceder a **Crear cuenta** y **Olvidé mi contraseña**; ambas pantallas permiten volver al login. Las tres conservan el header, el footer y el menú compartidos, y sus estilos usan `FormLayout` y las clases del tema de Tailwind.

| Pantalla | Campos obligatorios | Resultado de un envío válido |
| --- | --- | --- |
| Login | Correo electrónico y contraseña. | Redirige a `/`, reemplazando la entrada del login en el historial. |
| Registro | Nombre, apellido, correo electrónico, contraseña y confirmación de contraseña. | Reemplaza el formulario por el mensaje «Cuenta creada de forma simulada» y conserva el enlace al login. |
| Recuperación | Correo electrónico. | Reemplaza el formulario por el mensaje «Solicitud de recuperación simulada» y conserva el enlace al login. |

Los campos usan `required` y los correos usan `type="email"`. El navegador impide enviar formularios con campos obligatorios vacíos o correos con formato inválido. El texto y el idioma de esos avisos dependen del navegador, incluido el navegador integrado de VS Code.

En el registro, las contraseñas deben coincidir. Si son distintas, se muestra **Las contraseñas no coinciden.** mediante `role="alert"`; el campo de confirmación queda marcado con `aria-invalid` y asociado al mensaje con `aria-describedby`. Se pueden corregir las contraseñas y volver a enviar. Las confirmaciones de registro y recuperación usan `role="status"`.

El login acepta cualquier correo con formato válido y una contraseña no vacía, sin exigir un registro previo. No se crean cuentas ni sesiones reales, no se almacenan credenciales en `localStorage` o `sessionStorage`, y no se realizan llamadas a la API ni envíos de correo. Las confirmaciones son estado local de la pantalla: al recargar o salir y volver a entrar se muestra nuevamente el formulario.

Las rutas internas son accesibles sin iniciar sesión. El login redirige a la pantalla de inicio. El perfil muestra datos ficticios de solo lectura.

### Comprobación en el navegador

Iniciar únicamente el frontend:

```bash
pnpm --filter @civitas/frontend dev
```

Abrir `http://localhost:5173` y recorrer estos casos con datos ficticios, por ejemplo `ana.garcia@example.com` y `clave-demo`:

1. Entrar por **Ingresar**. Intentar enviar el login vacío y luego con `correo-invalido`: debe permanecer en `/login` y mostrar la validación nativa. Con un correo válido y contraseña, debe ir a `/`.
2. Volver al login y elegir **Crear cuenta**. Verificar los campos obligatorios y el formato del correo. Completar el formulario con contraseñas distintas: debe mostrar el error sin confirmar el registro. Corregirlas y reenviar: debe aparecer la confirmación simulada. Usar **Volver a iniciar sesión** y comprobar el ingreso al inicio.
3. Desde el login elegir **Olvidé mi contraseña**. Un correo vacío o inválido debe impedir el envío. Con un correo válido debe aparecer la confirmación simulada, sin recibirse ningún correo. Volver al login y completar el ingreso.
4. Recorrer los controles con `Tab` y comprobar el foco visible. Enviar login y recuperación con `Enter` desde el último campo.
5. Abrir directamente y recargar `/login`, `/registro` y `/recuperar-contrasena`. Probar también `/login/?origen=prueba#formulario`: debe normalizarse a `/login?origen=prueba#formulario`.
6. Repetir en un ancho de escritorio y uno móvil, comprobando que los campos, botones y enlaces sean utilizables y que no haya desplazamiento horizontal.

## Layout reutilizable de listados

`ListLayout<T>` recibe los registros y la definición de columnas desde la pantalla que lo utiliza.

| Prop | Tipo | Uso |
| --- | --- | --- |
| `title` | `string` | Título y nombre accesible de la tabla. |
| `columns` | `readonly ListColumn<T>[]` | Columnas en el orden en que deben mostrarse. |
| `items` | `readonly T[]` | Registros que se renderizan. |
| `getRowKey` | `(item: T) => Key` | Identificador estable y único de cada fila. |
| `actions` | `ReactNode`, opcional | Acciones junto al título, como un enlace de creación. |
| `toolbar` | `ReactNode`, opcional | Controles entre el título y el contenido, como el formulario de búsqueda. |
| `content` | `ReactNode`, opcional | Reemplaza la tabla y su mensaje vacío por un estado de carga o error; conserva el título, las acciones y los filtros. |
| `emptyMessage` | `string`, opcional | Mensaje cuando no hay registros. Por defecto: `No hay registros para mostrar.` |

Cada `ListColumn<T>` tiene una `key` única, un `header` de tipo `string` y una función `render(item)` que devuelve un `ReactNode`. Permite mostrar texto, enlaces o botones en cada celda. La tabla dispone de desplazamiento horizontal para pantallas pequeñas.

Ejemplo de uso en una página dentro de `src/pages/`, con datos locales ilustrativos:

```tsx
import ListLayout, { type ListColumn } from "../components/common/ListLayout";

type Fila = { id: number; nombre: string };

const columnas: ListColumn<Fila>[] = [
  { key: "nombre", header: "Nombre", render: (fila) => fila.nombre },
];

export default function EjemploListado() {
  return (
    <ListLayout
      title="Listado de ejemplo"
      columns={columnas}
      items={[{ id: 1, nombre: "Registro de ejemplo" }]}
      getRowKey={(fila) => fila.id}
    />
  );
}
```

La pantalla que lo utiliza gestiona la carga de datos, los filtros, la paginación y el comportamiento de las acciones según corresponda a su funcionalidad. `ListLayout` organiza las acciones recibidas; la pantalla define su apariencia con clases de Tailwind, tanto en `actions` como en botones o enlaces renderizados en las celdas.

## Layout reutilizable de formularios

| Prop | Tipo | Uso |
| --- | --- | --- |
| `title` | `string` | Título y nombre accesible del formulario. |
| `children` | `ReactNode` | Campos proporcionados por la pantalla. |
| `actions` | `ReactNode`, opcional | Botones o enlaces de acción dentro del formulario. |
| `onSubmit` | `SubmitEventHandler<HTMLFormElement>`, opcional | Manejador del envío. |

`FormLayout` evita el envío nativo y la recarga, incluso si no recibe `onSubmit`. Mantiene la validación nativa del navegador, por ejemplo con `required`. La pantalla define las etiquetas, los nombres de los campos y el comportamiento de guardar y cancelar.

El layout aplica estilos compartidos a las etiquetas, los campos de texto, los `select`, los `textarea` y los botones de acción recibidos. Los checkbox, radio y campos ocultos quedan excluidos del estilo de los campos de texto y conservan sus valores nativos de fuente, color y margen. Los botones `type="submit"` usan el acento de Civitas; los demás botones usan el estilo secundario. Los enlaces proporcionados por la pantalla deben incluir sus propias clases de color y decoración.

Ejemplo de uso en `src/pages/`, con callbacks proporcionados por quien lo utilice:

```tsx
import type { SubmitEventHandler } from "react";
import FormLayout from "../components/common/FormLayout";

interface EjemploFormularioProps {
  onSave: (nombre: string) => void;
  onCancel: () => void;
}

export default function EjemploFormulario({
  onSave,
  onCancel,
}: EjemploFormularioProps) {
  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    const datos = new FormData(event.currentTarget);
    onSave(String(datos.get("nombre") ?? ""));
  };

  return (
    <FormLayout
      title="Formulario de ejemplo"
      onSubmit={handleSubmit}
      actions={
        <>
          <button type="button" onClick={onCancel}>Cancelar</button>
          <button type="submit">Guardar</button>
        </>
      }
    >
      <label>
        Nombre
        <input name="nombre" required />
      </label>
    </FormLayout>
  );
}
```

El botón de cancelar usa `type="button"` para evitar que envíe el formulario. Las validaciones de negocio y las llamadas a la API corresponden a la funcionalidad que reutilice este layout.

## Pruebas

Se utiliza Vitest con jsdom, React Testing Library, jest-dom y user-event. Las pruebas cubren rutas, navegación, layouts, Home, el portal, autenticación simulada y las pantallas de Consorcios, Unidades, Residentes, Profesionales y Reclamos. Simulan las peticiones y se ejecutan sin iniciar el backend.

Las suites de `tests/integration/services/` se ejecutan por separado con `pnpm --filter @civitas/frontend test:integration`. Con las dependencias de ambos paquetes instaladas, Vitest inicia un backend mock en un puerto temporal de `127.0.0.1` y lo cierra al finalizar.

`tests/setup.ts` importa los matchers desde `@testing-library/jest-dom/matchers` y los registra con `expect.extend`. La declaración local `tests/vitest.d.ts` reutiliza sus tipos y amplía `Matchers<R, T>`, siguiendo la [guía de extensiones de Vitest](https://vitest.dev/guide/extending-matchers). El parámetro `R` conserva el tipo de retorno de las aserciones. Este archivo está incluido mediante `tests` en `tsconfig.json`, por lo que la compilación también comprueba el uso de los matchers en los tests.

Para ejecutar las pruebas habituales del frontend, usá `test`.

```bash
pnpm --filter @civitas/frontend test
```

Ejecutar solo el archivo de la funcionalidad que se está trabajando:

```bash
pnpm --filter @civitas/frontend test tests/integration/App.test.tsx
pnpm --filter @civitas/frontend test tests/integration/components/layout/AppLayout.test.tsx
pnpm --filter @civitas/frontend test tests/integration/components/layout/Navigation.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ProfilePage.test.tsx
pnpm --filter @civitas/frontend test tests/unit/components/common/ListLayout.test.tsx
pnpm --filter @civitas/frontend test tests/unit/components/common/FormLayout.test.tsx
```

Las suites de Unidades cubren el contrato HTTP y los flujos de pantalla.

| Archivo relativo a `frontend/` | Cobertura |
| --- | --- |
| `tests/integration/services/unidades-api.service.test.ts` | Listado, detalle y CRUD con lecturas posteriores. La baja verifica `404 NOT_FOUND`. |
| `tests/unit/services/unidades-api.service.validacion.test.ts` | Respuestas completas e inválidas, coincidencia de ID y metadatos de paginación. |
| `tests/integration/routes/unidades.routes.test.tsx` | Rutas directas, shell, enlaces, sección activa, barras finales y conservación de la consulta. |
| `tests/integration/pages/UnidadesPage.test.tsx` | Listado, carga, vacío, error ante respuestas inválidas, reintento y apertura del detalle. |
| `tests/integration/pages/UnidadesPage.filters.test.tsx` | Borrador, búsqueda combinada, validación del filtro, historial y respuestas atrasadas. |
| `tests/integration/pages/UnidadesPage.pagination.test.tsx` | Rangos, límites, cambio de página, vacío, páginas fuera de rango e historial. |
| `tests/integration/pages/UnidadDetailPage.test.tsx` | Datos, ID inválido, 404, respuestas inválidas, reintento y navegación. |
| `tests/integration/pages/UnidadFormPage.create.test.tsx` | Validación, confirmación de alta, borrador ante errores, reintento y respuestas tardías. |
| `tests/integration/pages/UnidadFormPage.edit.test.tsx` | Precarga, validación, confirmación de edición, borrador ante errores, reintento y respuestas tardías. |
| `tests/integration/routes/consorcios.routes.test.tsx` | Rutas, navegación, sección activa y conservación de filtros. |
| `tests/integration/pages/ConsorciosPage.test.tsx` | Listado, carga, vacío, error y campos de la tabla. |
| `tests/integration/pages/ConsorciosPage.filters.test.tsx` | Filtros combinados, URL, limpieza y reinicio de página. |
| `tests/integration/pages/ConsorciosPage.pagination.test.tsx` | Totales, cambio de página y límite. |
| `tests/integration/pages/ConsorcioDetailPage.test.tsx` | Consulta por ID, errores y navegación. |
| `tests/integration/pages/ConsorcioFormPage.create.test.tsx` | Alta POST, validación, estado de guardado, duplicados, errores, reintento y detalle posterior. |
| `tests/integration/pages/ConsorcioFormPage.edit.test.tsx` | Precarga GET, PATCH parcial, ausencia de cambios, validación, estado de guardado, duplicados, errores, reintento y detalle posterior. |
| `tests/integration/routes/profesionales.routes.test.tsx` | Rutas de Profesionales, shell, sección activa y conservación de la consulta. |
| `tests/integration/pages/ProfesionalesPage.test.tsx` | Listado, carga, error y reintento. |
| `tests/integration/pages/ProfesionalesPage.filters.test.tsx` | Filtros de texto, orden por ID y limpieza de criterios. |
| `tests/integration/pages/ProfesionalDetailPage.test.tsx` | Detalle, 404, carga y navegación. |
| `tests/integration/pages/ProfesionalFormPage.create.test.tsx` | Alta: POST y navegación al detalle. |
| `tests/integration/pages/ProfesionalFormPage.edit.test.tsx` | Precarga GET, PUT y navegación al detalle. |

Para ejecutar cada suite por separado, usá el archivo correspondiente.

```bash
pnpm --filter @civitas/frontend test:integration tests/integration/services/unidades-api.service.test.ts
pnpm --filter @civitas/frontend test tests/unit/services/unidades-api.service.validacion.test.ts
pnpm --filter @civitas/frontend test tests/integration/routes/unidades.routes.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadesPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadesPage.filters.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadesPage.pagination.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadDetailPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadFormPage.create.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/UnidadFormPage.edit.test.tsx
```

Las pruebas de UI de Consorcios se ejecutan con la configuración principal de Vitest, junto con el resto de páginas y rutas:

```bash
pnpm --filter @civitas/frontend test tests/integration/routes/consorcios.routes.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorciosPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorciosPage.filters.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorciosPage.pagination.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorcioDetailPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorcioFormPage.create.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/ConsorcioFormPage.edit.test.tsx
```

Para comprobar la autenticación simulada por separado:

```bash
pnpm --filter @civitas/frontend test tests/integration/routes/auth.routes.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/LoginPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/RegisterPage.test.tsx
pnpm --filter @civitas/frontend test tests/integration/pages/PasswordRecoveryPage.test.tsx
```

Estos archivos verifican las rutas y enlaces, la conservación del shell, los campos obligatorios, el formato del correo, la coincidencia y corrección de contraseñas, las confirmaciones simuladas y la redirección al inicio. El envío con `Enter` está cubierto en login y recuperación. Los avisos nativos se comprueban por la validez de los campos, sin depender del idioma del navegador.

Para comprobar únicamente los casos de URLs con barra final:

```bash
pnpm --filter @civitas/frontend test tests/integration/components/layout/Navigation.test.tsx -t "URLs con barra final"
```

Para mantener Vitest abierto y volver a ejecutar las pruebas al editar:

```bash
pnpm --filter @civitas/frontend test:watch
```

Las demás suites de integración son `health-api.service.test.ts`, `profesionales-api.service.test.ts`, `residentes-api.service.test.ts`, `consorcios-api.service.test.ts` y `reclamos-api.service.test.ts`, dentro de `tests/integration/services/`. La de Profesionales cubre listado, detalle y flujo CRUD. La de Consorcios cubre filtros, detalle, CRUD y detalles de errores. La de Reclamos verifica filtros, fechas JSON, detalle y registros inexistentes. La validación del cliente de Profesionales corre en la suite unitaria `tests/unit/services/profesionales-api.service.validacion.test.ts`.

El comando raíz `pnpm test` ejecuta las pruebas habituales del frontend y las del backend. Las suites HTTP del frontend se ejecutan con `test:integration`.

## Docker

### Desarrollo

Con Docker Desktop iniciado y el motor Linux activo:

```bash
docker compose up --build --detach --wait
docker compose ps
```

El Compose de desarrollo inicia PostgreSQL, backend y frontend. El frontend usa Node y Vite; los archivos locales de `frontend/` se montan en el contenedor para reflejar los cambios sin reconstruir la imagen en cada edición. Las dependencias se mantienen en volúmenes internos del contenedor.

Los puertos externos predeterminados son `5173` para el frontend, `3000` para el backend y `5432` para PostgreSQL. Se pueden configurar con `FRONTEND_PORT`, `BACKEND_PORT` y `POSTGRES_PORT` en el `.env` de la raíz, tomando como referencia `.env.example`.

El Compose proporciona `API_PROXY_TARGET=http://backend:3000` al servidor Vite. Las pantallas consultan `/api` en el mismo origen del frontend y Vite reenvía las peticiones dentro de Docker. Cambiar el puerto público del backend no altera esa comunicación interna.

Para ejecutar las pruebas dentro del contenedor de desarrollo, con los servicios iniciados:

```bash
docker compose exec -T frontend pnpm test
docker compose exec -T frontend pnpm test tests/integration/pages/UnidadFormPage.edit.test.tsx
docker compose exec -T backend pnpm test
```

Ejecutá las suites de integración del frontend desde la raíz del repositorio con `pnpm --filter @civitas/frontend test:integration` para que Vitest use su propio backend mock.

Para comprobar el build optimizado dentro del contenedor de desarrollo:

```bash
docker compose exec -T -e NODE_ENV=production frontend pnpm build
```

El override afecta solo a ese comando; el servidor Vite continúa en desarrollo.

Para consultar los logs o detener los servicios:

```bash
docker compose logs --tail 100 frontend
docker compose down
```

`down` conserva el volumen de PostgreSQL. Después de modificar `package.json` o `pnpm-lock.yaml`, hay que actualizar también las dependencias de los contenedores: reconstruir la imagen no reemplaza las que ya existan en sus volúmenes. Para reconstruir y renovar los volúmenes anónimos de dependencias:

```bash
docker compose up --build --detach --wait --renew-anon-volumes
```

El volumen con nombre de PostgreSQL se conserva. Esta actualización es necesaria también al incorporar Tailwind y su plugin de Vite a un entorno de desarrollo que ya estaba creado.

### Imagen de producción

El Dockerfile compila el frontend y copia `dist/` a una imagen de Nginx. Esta imagen sirve archivos estáticos y no incluye el entorno de Node ni las herramientas de pruebas del contenedor de desarrollo.

Para una comprobación local de producción, usar los valores de `.env.example` y un proyecto separado. Estos valores son para la prueba local. El procedimiento no modifica el `.env` de la raíz y supone que no hay variables de entorno de la terminal que sobrescriban los puertos del ejemplo.

Detener primero el entorno de desarrollo para liberar los puertos `5173` y `3000`:

```bash
docker compose down
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml up --build --detach --wait
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml ps
```

Con esos valores, abrir `http://localhost:5173/unidades`. El puerto público de Nginx es `5173`, aunque escucha en el puerto interno `80`. La API directa queda en `http://localhost:3000`.

Nginx resuelve las rutas de la aplicación con `index.html`, por lo que abrir directamente `/unidades/1/editar` carga la aplicación y su formulario. Reenvía `/api/` al backend conservando el prefijo: `/api/unidades/1` llega a `/api/unidades/1`. La consulta de salud es `/api/health`. Las respuestas JSON de error de la API mantienen sus estados HTTP y no se reemplazan por el HTML de la SPA.

El proxy utiliza la resolución dinámica del servicio `backend` para `/api/`, incluida `/api/health`, de modo que recupera la conexión cuando cambia la IP del contenedor sin requerir una recarga manual de Nginx. La configuración y el comando para comprobarlo están en la [prueba Docker de reconexión](./backend.md#reconexión-del-proxy-y-prueba-de-integración).

Con la aplicación abierta en Nginx, verificá que carguen los recursos CSS y JavaScript y que la navegación, los estilos y el foco se vean correctamente en pantallas pequeñas. Los casos de la [comprobación visual de Unidades](#comprobación-visual) también se pueden recorrer en este entorno.

Ejemplos de consultas al proxy en PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades?page=2&limit=2' | ConvertTo-Json -Depth 6
Invoke-RestMethod -Uri 'http://localhost:5173/api/unidades/1' | ConvertTo-Json -Depth 6
```

Para consultar logs y finalizar la comprobación:

```bash
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml logs --tail 100 frontend backend
docker compose --env-file .env.example --project-name civitas-prod-check -f docker-compose.prod.yml down
```

Después se puede volver a desarrollo con `docker compose up --detach --wait`. Los volúmenes de PostgreSQL de ambos proyectos se conservan por separado al usar `down` sin `-v`.

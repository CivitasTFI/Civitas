# Frontend de Civitas

El frontend usa React, TypeScript, Vite, React Router y Tailwind CSS 4, integrado mediante `@tailwindcss/vite`. Los comandos de esta guía se ejecutan desde la raíz del repositorio, salvo indicación contraria. Los requisitos de Node y pnpm y la instalación inicial están en el [README](../README.md).

## Alcance actual

La estructura global incluye header, footer, menú de navegación y contenido principal compartidos por todas las pantallas, incluida la página de ruta inexistente. La navegación se adapta a pantallas pequeñas y señala la sección activa.

La pantalla de perfil muestra datos ficticios de solo lectura. Consorcios, unidades funcionales, residentes, profesionales y reclamos tienen pantallas temporales; sus listados, formularios y conexión con la API se incorporarán en las tareas de cada funcionalidad.

`ListLayout` y `FormLayout` están disponibles para reutilizarse, pero todavía no se montan en esas pantallas temporales. La autenticación, la edición del perfil y la persistencia quedan pendientes de sus respectivas tareas.

El header utiliza una marca provisional con la letra **C** y el nombre **Civitas**. Cuando esté disponible el logo oficial, se podrá integrar en `Brand.tsx` y ajustar sus clases de Tailwind. Los colores compartidos se configuran en el tema de `global.css`.

## Desarrollo y compilación

```bash
pnpm --filter @civitas/frontend dev
```

Abre el frontend en `http://localhost:5173`. La estructura actual puede recorrerse sin iniciar el backend.

```bash
pnpm --filter @civitas/frontend build
```

Comprueba TypeScript y genera los archivos estáticos de producción en `frontend/dist/`.

## Estructura

Las rutas de esta tabla son relativas a `frontend/`:

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `src/main.tsx` | Monta la aplicación React. |
| `src/App.tsx` | Conecta `BrowserRouter`, `AppLayout`, `AppRoutes` y los estilos globales. |
| `src/routes/AppRoutes.tsx` | Define las rutas y normaliza las barras finales. |
| `src/components/layout/` | Contiene `AppLayout`, `Header`, `Footer` y `Navigation`. |
| `src/components/common/Brand.tsx` | Muestra la marca provisional del header. |
| `src/components/common/ListLayout.tsx` | Presenta tablas con columnas, registros y acciones configurables. |
| `src/components/common/FormLayout.tsx` | Presenta formularios con campos y acciones proporcionados por cada pantalla. |
| `src/pages/` | Contiene inicio, perfil, pantallas temporales y página de ruta inexistente. |
| `src/styles/global.css` | Importa Tailwind con Preflight y define la paleta y la tipografía de Civitas mediante `@theme`. |
| `src/test/setup.ts` | Registra los matchers de Testing Library sobre el `expect` de Vitest del frontend y configura la limpieza entre pruebas. |
| `src/test/vitest.d.ts` | Extiende los tipos de `Matchers<R, T>` de Vitest con los matchers de jest-dom. |
| `vite.config.ts` | Configura React, el plugin de Tailwind y el servidor de desarrollo. |
| `vitest.config.ts` | Integra la configuración de Vite con Vitest y el entorno jsdom. |

Los componentes definen sus estilos mediante clases de Tailwind en `className`. Se eliminaron `ProfilePage.css`, `ListLayout.css` y `FormLayout.css`; el único archivo CSS propio es `src/styles/global.css`. Las pruebas se ubican junto al archivo que verifican, con extensión `.test.tsx`.

## Estilos con Tailwind CSS

La entrada [global.css](../frontend/src/styles/global.css) contiene `@import "tailwindcss";` y un bloque `@theme` con la identidad visual actual de Civitas. El import activa Preflight, que normaliza los estilos del navegador. Los componentes establecen explícitamente los tamaños de títulos, márgenes, bordes y controles que necesitan.

La tipografía usa `system-ui, sans-serif`, disponible mediante `font-sans`. El layout compartido establece la fuente, el fondo y el color principal del texto. La estructura, los espacios y los estados de interacción se escriben en los componentes con utilidades como `flex`, `gap-4`, `hover:` y `focus-visible:`.

Para mantener la misma paleta entre pantallas, usar las clases del tema:

| Uso | Ejemplos de clases |
| --- | --- |
| Color principal de la identidad | `bg-civitas-primary`, `text-civitas-primary` |
| Acento y foco | `bg-civitas-accent`, `border-civitas-accent`, `focus-visible:outline-civitas-accent` |
| Texto secundario del header | `text-civitas-header-muted` |
| Fondo de la marca provisional | `bg-civitas-brand-background` |
| Fondo al pasar el puntero | `hover:bg-civitas-hover` |
| Fondo de la sección activa | `aria-[current=page]:bg-civitas-active-background` |
| Texto de la sección activa | `aria-[current=page]:text-civitas-active-text` |
| Fondo general | `bg-civitas-background` |
| Texto principal | `text-civitas-text` |
| Texto secundario | `text-civitas-text-secondary` |
| Texto auxiliar | `text-civitas-text-muted` |
| Bordes de tarjetas y separadores | `border-civitas-border` |
| Bordes de controles | `border-civitas-control-border` |
| Fondo de encabezados de tabla | `bg-civitas-table-header` |

Los colores se definen una sola vez en `@theme`; las pantallas reutilizan sus nombres en lugar de repetir valores hexadecimales. Las utilidades predeterminadas de Tailwind, como `bg-white`, siguen disponibles. Si se acuerda un nuevo color compartido, agregarlo al tema con un nombre que describa su uso.

La navegación conserva los cambios de distribución a 760 píxeles y los ajustes de espaciado a 600 píxeles. Los componentes usan variantes como `[@media(width<=600px)]:p-4` para respetar esos límites.

Las pruebas con jsdom comprueban el comportamiento de los componentes. Para verificar colores, medidas, foco y adaptación a pantallas pequeñas, complementar las pruebas con una revisión en el navegador.

## Rutas

| Ruta | Pantalla actual |
| --- | --- |
| `/` | Inicio y presentación de Civitas. |
| `/consorcios` | Pantalla temporal de consorcios. |
| `/unidades` | Pantalla temporal de unidades funcionales. |
| `/residentes` | Pantalla temporal de residentes. |
| `/profesionales` | Pantalla temporal de profesionales. |
| `/reclamos` | Pantalla temporal de reclamos. |
| `/perfil` | Perfil con datos ficticios de contacto y rol. |
| Cualquier ruta no definida | Página no encontrada. |

`Navigation` usa `NavLink` de `react-router` con coincidencia completa (`end`). Al agregar una sección al menú, se debe definir su ruta en `AppRoutes.tsx` y su enlace en `Navigation.tsx`. Las páginas reciben la estructura compartida a través de `AppLayout`; no necesitan agregar header, footer ni menú.

Las URLs con barra final se normalizan: `/perfil/` pasa a `/perfil`. Se conservan los parámetros de consulta, el fragmento y el estado de navegación; la redirección reemplaza la entrada del historial. Una ruta desconocida sigue mostrando la página de error aunque tenga barra final.

## Preparación de la interfaz de Unidades Funcionales

La rama `feature/unidades-ui` parte de `feature/unidades-api`, que contiene el shell, Tailwind, los layouts reutilizables y los endpoints de lectura de Unidades. La autenticación se revisa en una rama independiente y no es un prerrequisito de esta interfaz. Este apartado documenta el contrato y el alcance acordados: las nuevas pantallas y el adaptador HTTP todavía no están implementados en este paso de preparación.

### Rutas previstas

| Ruta | Pantalla |
| --- | --- |
| `/unidades` | Listado conectado a la API, búsqueda, filtro y paginación. |
| `/unidades/nueva` | Formulario de alta navegable y validado. |
| `/unidades/:id` | Detalle conectado a la API. |
| `/unidades/:id/editar` | Formulario de edición precargado desde la API. |

Las pantallas reutilizarán el shell y las clases del tema de Tailwind. El listado usará `ListLayout` y los formularios usarán `FormLayout`. El menú mantendrá activa la sección de Unidades en sus subrutas. Las pruebas comprobarán también el acceso directo y la normalización de barras finales.

### Contrato de datos y consultas

La entidad conserva `id`, `piso_dpto` y `consorcio_id`, según la [guía de la API de Unidades](./backend.md#contrato-de-lectura-de-unidades-funcionales). El frontend consultará la API mediante un adaptador acotado a Unidades, sin cargar los fixtures JSON del backend en las pantallas. El adaptador se podrá integrar posteriormente con el cliente HTTP compartido de la tarea de integración Front/Back.

- `GET /unidades`: el cuerpo JSON contiene los registros en `data.data` y los metadatos en `data.meta` (`page`, `limit`, `total` y `totalPages`).
- `GET /unidades/:id`: el cuerpo JSON contiene la unidad en `data`.
- Los errores de la API tienen `success: false` y un objeto `error` con `code` y `message`; el detalle deberá distinguir una unidad inexistente de un fallo de conexión.

El listado enviará `piso_dpto` para la búsqueda parcial y `consorcio_id` para el filtro exacto. La API resolverá los filtros y la paginación; el frontend mostrará los resultados y los metadatos recibidos. El orden inicial será por `id` ascendente. La página y el límite predeterminados serán `1` y `10`; el selector de cantidad incluirá `2` para poder recorrer los tres fixtures actuales.

Los filtros aplicados, la página y el límite quedarán reflejados en la URL. Buscar, limpiar filtros o cambiar el límite reiniciará la página a `1`. La navegación al detalle y a edición conservará la consulta necesaria para regresar al listado. El indicador de registros y los controles de anterior/siguiente se calcularán con los metadatos, contemplando listados vacíos y páginas fuera de rango. Las pantallas incluirán estados de carga y error y permitirán reintentar las consultas.

La configuración prevista del adaptador usará `VITE_API_URL` cuando esté definida para el frontend, con `http://localhost:3000` como valor local predeterminado y `/api` como valor predeterminado en producción con Nginx. El Compose de desarrollo ya proporciona esa variable al frontend. Un `.env` de la raíz no se carga automáticamente en Vite, cuya raíz es `frontend/`; la configuración local de la variable y sus pruebas se incorporarán con el adaptador. Este paso no cambia archivos de entorno ni la configuración de Vite o Docker.

### Alcance de los formularios

Alta y edición permitirán completar y validar `piso_dpto` y `consorcio_id`. El piso/departamento será obligatorio, tendrá hasta 20 caracteres y no aceptará solo espacios. El ID de consorcio será un entero seguro positivo; inicialmente se ingresará como número porque esta base todavía no ofrece un endpoint de Consorcios. El ID de la unidad no se ingresará manualmente en el alta. La edición cargará los datos mediante `GET /unidades/:id` y permitirá cancelar hacia el detalle.

El guardado queda pendiente de la tarea posterior de CRUD: actualmente no existen `POST /unidades` ni `PUT/PATCH /unidades/:id`. Los formularios deberán comunicar esa limitación y no simular un guardado exitoso ni realizar peticiones de escritura a endpoints inexistentes. El criterio de aceptación que exige conectar el guardado no se considerará cumplido hasta incorporar esos endpoints.

### Desarrollo por incrementos

La implementación seguirá ciclos RED y GREEN, con commits separados realizados por el implementador, en este orden: consulta HTTP del listado; rutas y navegación; listado conectado y sus estados; búsqueda y filtro; paginación; consulta y pantalla de detalle; formulario de alta; formulario de edición. El refactor se hará cuando resulte necesario. Cada incremento incluirá el comando de pruebas del archivo o funcionalidad correspondiente.

Las pruebas usarán Vitest, React Testing Library y user-event, con respuestas HTTP controladas para no depender de un backend iniciado. Se mantendrán las pruebas del shell y de los layouts existentes. El cierre incluirá pruebas con la API real, revisión en navegador, Docker y documentación del alcance pendiente del guardado.

La base cuenta con 206 tests aprobados (147 del backend y 59 del frontend) y compilaciones verificadas de ambas capas. La integración de matchers del frontend registra explícitamente jest-dom sobre su propio `expect` y declara los tipos de `Matchers<R, T>` en `src/test/vitest.d.ts`, compatible con Vitest 5. Esto permite comprobar los tests con TypeScript sin depender de la resolución interna de Vitest desde el paquete de jest-dom.

Si se abre la PR antes de integrar la API, su base temporal será `feature/unidades-api` para revisar únicamente los cambios de frontend. Después del merge de la API se ajustará la base a `develop`, resolviendo las diferencias que correspondan. La revisión de la interfaz estará a cargo de Martín Alcaraz.

## Layout reutilizable de listados

`ListLayout<T>` recibe los registros y la definición de columnas desde la pantalla que lo utiliza.

| Prop | Tipo | Uso |
| --- | --- | --- |
| `title` | `string` | Título y nombre accesible de la tabla. |
| `columns` | `readonly ListColumn<T>[]` | Columnas en el orden en que deben mostrarse. |
| `items` | `readonly T[]` | Registros que se renderizan. |
| `getRowKey` | `(item: T) => Key` | Identificador estable y único de cada fila. |
| `actions` | `ReactNode`, opcional | Acciones junto al título, como un enlace de creación. |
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

Se utiliza Vitest con jsdom, React Testing Library, jest-dom y user-event. La suite cubre rutas, estructura compartida, navegación, perfil y ambos layouts reutilizables.

`src/test/setup.ts` importa los matchers desde `@testing-library/jest-dom/matchers` y los registra con `expect.extend`. La declaración local `src/test/vitest.d.ts` reutiliza sus tipos y amplía `Matchers<R, T>`, siguiendo la [guía de extensiones de Vitest](https://vitest.dev/guide/extending-matchers). El parámetro `R` conserva el tipo de retorno de las aserciones. Este archivo está incluido mediante `src` en `tsconfig.json`, por lo que la compilación también comprueba el uso de los matchers en los tests.

Ejecutar toda la suite del frontend:

```bash
pnpm --filter @civitas/frontend test
```

Ejecutar solo el archivo de la funcionalidad que se está trabajando:

```bash
pnpm --filter @civitas/frontend test src/App.test.tsx
pnpm --filter @civitas/frontend test src/components/layout/AppLayout.test.tsx
pnpm --filter @civitas/frontend test src/components/layout/Navigation.test.tsx
pnpm --filter @civitas/frontend test src/pages/ProfilePage.test.tsx
pnpm --filter @civitas/frontend test src/components/common/ListLayout.test.tsx
pnpm --filter @civitas/frontend test src/components/common/FormLayout.test.tsx
```

Para comprobar únicamente los casos de URLs con barra final:

```bash
pnpm --filter @civitas/frontend test src/components/layout/Navigation.test.tsx -t "URLs con barra final"
```

Para mantener Vitest abierto y volver a ejecutar las pruebas al editar:

```bash
pnpm --filter @civitas/frontend test:watch
```

Los comandos con `test` deben finalizar sin fallos cuando la funcionalidad esté en verde. El comando raíz `pnpm test` también ejecuta las pruebas del backend; para corroborar solo esta capa, usar los comandos filtrados anteriores.

## Docker

### Desarrollo

Con Docker Desktop iniciado y el motor Linux activo:

```bash
docker compose up --build --detach --wait
docker compose ps
```

El Compose de desarrollo inicia PostgreSQL, backend y frontend. El frontend usa Node y Vite; los archivos locales de `frontend/` se montan en el contenedor para reflejar los cambios sin reconstruir la imagen en cada edición. Las dependencias se mantienen en volúmenes internos del contenedor.

Los puertos externos predeterminados son `5173` para el frontend, `3000` para el backend y `5432` para PostgreSQL. Se pueden configurar con `FRONTEND_PORT`, `BACKEND_PORT` y `POSTGRES_PORT` en el `.env` de la raíz, tomando como referencia `.env.example`.

El Compose proporciona `VITE_API_URL` con la dirección pública del backend (`http://localhost:3000` por defecto). La estructura actual todavía no consume la API.

Para ejecutar las pruebas dentro del contenedor de desarrollo, con los servicios iniciados:

```bash
docker compose exec -T frontend pnpm test
docker compose exec -T frontend pnpm test src/components/common/FormLayout.test.tsx
```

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

Para una comprobación local de producción, preparar el `.env` de la raíz a partir de `.env.example` y configurar `POSTGRES_USER`, `POSTGRES_PASSWORD` y `POSTGRES_DB`. Si ya existe un `.env` de desarrollo, conservar sus valores para restaurarlos al finalizar. Establecer `FRONTEND_PORT=80` para acceder por `http://localhost`; si conserva el valor `5173` del ejemplo, el frontend de producción se publicará en `http://localhost:5173`. Nginx siempre escucha en el puerto interno `80`.

Detener primero el entorno de desarrollo para liberar sus puertos. Usar un proyecto Compose separado permite conservar sus contenedores e imágenes durante esta comprobación:

```bash
docker compose stop
docker compose --project-name civitas-prod -f docker-compose.prod.yml up --build --detach --wait
docker compose --project-name civitas-prod -f docker-compose.prod.yml ps
```

Nginx resuelve las rutas de la aplicación con `index.html`, por lo que abrir o recargar `/perfil` funciona. Además, reenvía `/api/` al backend quitando ese prefijo; por ejemplo, `/api/health` llega a `/health` del backend. También ofrece `/health` directamente.

La revisión local incluyó desarrollo y producción: navegación, acceso directo y recarga de rutas, URLs con barra final, pantallas pequeñas y conexión con el endpoint de salud. Para comprobar los estilos, verificar en el navegador que se apliquen la paleta de Civitas, la tipografía, el enlace activo y el foco. La suite puede ejecutarse en el contenedor de desarrollo con los comandos anteriores.

Para finalizar la comprobación y volver al entorno de desarrollo:

```bash
docker compose --project-name civitas-prod -f docker-compose.prod.yml down
```

Restaurar en el `.env` la configuración usada en desarrollo, incluidos los datos de PostgreSQL y los puertos (por ejemplo, `FRONTEND_PORT=5173`), y luego ejecutar:

```bash
docker compose up --detach --wait
```

Los volúmenes de base de datos de desarrollo y producción se conservan por separado.

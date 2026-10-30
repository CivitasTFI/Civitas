# Frontend de Civitas

El frontend usa React, TypeScript, Vite y React Router. Los comandos de esta guía se ejecutan desde la raíz del repositorio, salvo indicación contraria. Los requisitos de Node y pnpm y la instalación inicial están en el [README](../README.md).

## Alcance actual

La estructura global incluye header, footer, menú de navegación y contenido principal compartidos por todas las pantallas, incluida la página de ruta inexistente. La navegación se adapta a pantallas pequeñas y señala la sección activa.

La pantalla de perfil muestra datos ficticios de solo lectura. Consorcios, unidades funcionales, residentes, profesionales y reclamos tienen pantallas temporales; sus listados, formularios y conexión con la API se incorporarán en las tareas de cada funcionalidad.

`ListLayout` y `FormLayout` están disponibles para reutilizarse, pero todavía no se montan en esas pantallas temporales. La autenticación, la edición del perfil y la persistencia quedan pendientes de sus respectivas tareas.

El header utiliza una marca provisional con la letra **C** y el nombre **Civitas**. Cuando esté disponible el logo oficial, se podrá integrar en `Brand.tsx` y ajustar sus estilos en `global.css`.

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
| `src/styles/global.css` | Define estilos globales, estructura compartida y navegación adaptable. |
| `src/test/setup.ts` | Configura los matchers de Testing Library y la limpieza entre pruebas. |
| `vitest.config.ts` | Integra la configuración de Vite con Vitest y el entorno jsdom. |

Los layouts reutilizables y el perfil tienen sus propios archivos CSS junto al componente. Las pruebas se ubican junto al archivo que verifican, con extensión `.test.tsx`.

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

La pantalla que lo utiliza gestiona la carga de datos, los filtros, la paginación y el comportamiento de las acciones según corresponda a su funcionalidad.

## Layout reutilizable de formularios

| Prop | Tipo | Uso |
| --- | --- | --- |
| `title` | `string` | Título y nombre accesible del formulario. |
| `children` | `ReactNode` | Campos proporcionados por la pantalla. |
| `actions` | `ReactNode`, opcional | Botones o enlaces de acción dentro del formulario. |
| `onSubmit` | `SubmitEventHandler<HTMLFormElement>`, opcional | Manejador del envío. |

`FormLayout` evita el envío nativo y la recarga, incluso si no recibe `onSubmit`. Mantiene la validación nativa del navegador, por ejemplo con `required`. La pantalla define las etiquetas, los nombres de los campos y el comportamiento de guardar y cancelar.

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

`down` conserva el volumen de PostgreSQL. Después de modificar dependencias, hay que actualizar también las instaladas dentro del contenedor; reconstruir la imagen no reemplaza las que ya existan en sus volúmenes.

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

La revisión local incluyó desarrollo y producción: navegación, acceso directo y recarga de rutas, URLs con barra final, pantallas pequeñas y conexión con el endpoint de salud. La suite del frontend también se ejecutó dentro del contenedor de desarrollo.

Para finalizar la comprobación y volver al entorno de desarrollo:

```bash
docker compose --project-name civitas-prod -f docker-compose.prod.yml down
```

Restaurar en el `.env` la configuración usada en desarrollo, incluidos los datos de PostgreSQL y los puertos (por ejemplo, `FRONTEND_PORT=5173`), y luego ejecutar:

```bash
docker compose up --detach --wait
```

Los volúmenes de base de datos de desarrollo y producción se conservan por separado.

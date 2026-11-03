# Frontend de Civitas

El frontend usa React, TypeScript, Vite, React Router y Tailwind CSS 4, integrado mediante `@tailwindcss/vite`. Los comandos de esta guía se ejecutan desde la raíz del repositorio, salvo indicación contraria. Los requisitos de Node y pnpm y la instalación inicial están en el [README](../README.md).

## Alcance actual

La estructura global incluye header, footer, menú de navegación y contenido principal compartidos por todas las pantallas, incluida la página de ruta inexistente. La navegación se adapta a pantallas pequeñas y señala la sección activa.

La pantalla de perfil muestra datos ficticios de solo lectura. Consorcios, unidades funcionales, residentes, profesionales y reclamos tienen pantallas temporales; sus listados, formularios y conexión con la API se incorporarán en las tareas de cada funcionalidad.

`ListLayout` y `FormLayout` están disponibles para reutilizarse, pero todavía no se montan en esas pantallas temporales. Las pantallas de login, registro y recuperación de contraseña reutilizan `FormLayout` y ofrecen flujos simulados. La autenticación real, la edición del perfil y la persistencia quedan pendientes de sus respectivas tareas.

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
| `src/pages/` | Contiene inicio, perfil, autenticación simulada, pantallas temporales y página de ruta inexistente. |
| `src/pages/LoginPage.tsx` | Simula el ingreso y redirige al inicio. |
| `src/pages/RegisterPage.tsx` | Valida los campos del registro y muestra su confirmación simulada. |
| `src/pages/PasswordRecoveryPage.tsx` | Muestra el formulario y la confirmación de recuperación simulada. |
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
| `/login` | Formulario de ingreso simulado. |
| `/registro` | Formulario de creación de cuenta simulada. |
| `/recuperar-contrasena` | Formulario de solicitud de recuperación simulada. |
| `/consorcios` | Pantalla temporal de consorcios. |
| `/unidades` | Pantalla temporal de unidades funcionales. |
| `/residentes` | Pantalla temporal de residentes. |
| `/profesionales` | Pantalla temporal de profesionales. |
| `/reclamos` | Pantalla temporal de reclamos. |
| `/perfil` | Perfil con datos ficticios de contacto y rol. |
| Cualquier ruta no definida | Página no encontrada. |

`Navigation` usa `NavLink` de `react-router` con coincidencia completa (`end`). Al agregar una sección al menú, se debe definir su ruta en `AppRoutes.tsx` y su enlace en `Navigation.tsx`. Las páginas reciben la estructura compartida a través de `AppLayout`; no necesitan agregar header, footer ni menú.

Las URLs con barra final se normalizan: `/perfil/` pasa a `/perfil`. Se conservan los parámetros de consulta, el fragmento y el estado de navegación; la redirección reemplaza la entrada del historial. Una ruta desconocida sigue mostrando la página de error aunque tenga barra final.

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

Las rutas internas siguen siendo accesibles sin iniciar sesión y el perfil conserva sus datos ficticios; los datos ingresados en estos formularios no lo actualizan. El destino del login es el inicio existente; el desarrollo del Home/Dashboard corresponde a su propia tarea. La revisión de esta implementación por Martín Alcaraz queda pendiente.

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

La revisión en Chrome, tanto con Vite local como con Docker en desarrollo y producción, cubrió ambos recorridos completos, validaciones, corrección de contraseñas, teclado, acceso directo, recarga y normalización de rutas. Se comprobaron anchos entre 320 y 1280 píxeles, sin desbordamientos, errores JavaScript ni solicitudes a la API desde los flujos simulados.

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

Se utiliza Vitest con jsdom, React Testing Library, jest-dom y user-event. La suite cubre rutas, estructura compartida, navegación, perfil, ambos layouts reutilizables y los formularios y flujos de autenticación simulada.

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

Para comprobar la autenticación simulada por separado:

```bash
pnpm --filter @civitas/frontend test src/routes/AuthRoutes.test.tsx
pnpm --filter @civitas/frontend test src/pages/LoginPage.test.tsx
pnpm --filter @civitas/frontend test src/pages/RegisterPage.test.tsx
pnpm --filter @civitas/frontend test src/pages/PasswordRecoveryPage.test.tsx
```

Estos archivos verifican las rutas y enlaces, la conservación del shell, los campos obligatorios, el formato del correo, la coincidencia y corrección de contraseñas, las confirmaciones simuladas y la redirección al inicio. El envío con `Enter` está cubierto en login y recuperación. Los avisos nativos se comprueban por la validez de los campos, sin depender del idioma del navegador.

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

La revisión del shell y sus estilos incluyó desarrollo y producción: navegación, acceso directo y recarga de rutas, URLs con barra final, pantallas pequeñas y conexión con el endpoint de salud. La verificación de autenticación simulada también pasó en ambos entornos: los 95 tests del frontend aprobaron dentro del contenedor de desarrollo, y los recorridos de registro y recuperación hasta el login y el inicio funcionaron en Chrome. En producción se comprobaron además los recursos CSS/JS compilados y el proxy de Nginx mediante `/health` y `/api/health`. Para comprobar los estilos, verificar en el navegador que se apliquen la paleta de Civitas, la tipografía, el enlace activo y el foco. La suite puede ejecutarse en el contenedor de desarrollo con los comandos anteriores.

Para finalizar la comprobación y volver al entorno de desarrollo:

```bash
docker compose --project-name civitas-prod -f docker-compose.prod.yml down
```

Restaurar en el `.env` la configuración usada en desarrollo, incluidos los datos de PostgreSQL y los puertos (por ejemplo, `FRONTEND_PORT=5173`), y luego ejecutar:

```bash
docker compose up --detach --wait
```

Los volúmenes de base de datos de desarrollo y producción se conservan por separado.

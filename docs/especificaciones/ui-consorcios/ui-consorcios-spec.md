# Especificación: UI Consorcios

**Estado:** aprobada por el usuario el 30/11/2026, con enmienda a la regla de `numero`
**Etapa SDD:** Spec

## Propósito

Reemplazar la pantalla temporal de `/consorcios` por una interfaz que permita consultar el listado, abrir el detalle y recorrer formularios de alta y edición. La interfaz consume las consultas GET de la API mock. El guardado queda fuera de esta tarea y pertenece a S3.

## Fuentes

- Tarjeta: [`docs/tarjetas-trello.md`](../../tarjetas-trello.md), sección «UI Consorcios».
- Contrato HTTP y validaciones: [`docs/backend.md`](../../backend.md), sección «Contrato de Consorcios».
- Planificación y rutas propuestas (originalmente en `tareas-pendientes.md`, hoy consolidado en): [`docs/planificacion.md`](../../planificacion.md).
- Patrones existentes: [`docs/frontend.md`](../../frontend.md), [`UnidadesPage.tsx`](../../../frontend/src/pages/UnidadesPage.tsx), [`ProfesionalesPage.tsx`](../../../frontend/src/pages/ProfesionalesPage.tsx), [`ReclamosPage.tsx`](../../../frontend/src/pages/ReclamosPage.tsx), [`ProfesionalFormPage.tsx`](../../../frontend/src/pages/ProfesionalFormPage.tsx), [`UnidadDetailPage.tsx`](../../../frontend/src/pages/UnidadDetailPage.tsx) y [`UnidadFormPage.tsx`](../../../frontend/src/pages/UnidadFormPage.tsx).

## Alcance

### Listado

- La ruta `/consorcios` muestra registros obtenidos mediante `GET /api/consorcios` a través del servicio existente `listarConsorcios`.
- Cada registro contiene `id`, `nombre`, `calle`, `numero` y `ciudad`.
- La búsqueda envía los filtros disponibles en el contrato: `nombre`, `calle` y `ciudad`. Cada filtro busca coincidencias parciales sin distinguir mayúsculas; se recortan los espacios exteriores y los filtros se combinan.
- La paginación usa `page` y `limit` y muestra los metadatos de la respuesta: página, cantidad por página, total de registros y total de páginas. El valor inicial de la API es página 1 con 10 registros.
- Al aplicar o limpiar filtros, el listado vuelve a la página 1.
- Los filtros y la paginación se conservan en los parámetros de la URL, siguiendo el patrón de los listados existentes. Al abrir un detalle y volver, se recupera el estado del listado.
- La tarjeta no solicita controles de ordenamiento. El listado usa el orden predeterminado de la API (`id` ascendente).
- El listado ofrece una acción para abrir el formulario de alta en `/consorcios/nuevo`.
- La vista representa carga, error, lista vacía y resultados. La lista vacía distingue entre ausencia general de registros y ausencia de coincidencias con los filtros.
- Desde un registro se puede navegar a su detalle.

### Detalle

- La ruta `/consorcios/:id` consulta el registro mediante `GET /api/consorcios/:id` y muestra sus campos.
- Un ID inválido no se envía a la API. Un registro inexistente muestra un estado de no encontrado; los demás errores muestran un estado de error.
- Desde el detalle se puede abrir la edición o volver al listado.

### Alta y edición

- La ruta `/consorcios/nuevo` muestra el formulario vacío. La ruta `/consorcios/:id/editar` obtiene el registro con GET y precarga sus valores.
- Los campos editables son `nombre`, `calle`, `numero` y `ciudad`; el ID lo asigna el backend y no se ingresa en el formulario.
- La validación del borrador exige que `nombre`, `calle` y `ciudad` contengan texto después de quitar espacios exteriores. Según la enmienda aprobada el 30/11/2026, `numero` debe ser un entero entre `1` y `9999`, ambos inclusive.
- La acción principal del formulario valida el borrador siguiendo el patrón de S2 usado en Profesionales. Si es válido, muestra un aviso de que el borrador es válido y que el guardado está pendiente; no se envían cambios.
- Cancelar descarta el borrador de alta y vuelve al listado; cancelar la edición descarta el borrador y vuelve al detalle.
- La tarea no envía `POST`, `PUT`, `PATCH` ni `DELETE`, y no confirma una creación o edición como exitosa. El guardado se integra en S3.

### Rutas

- `/consorcios`
- `/consorcios/nuevo`
- `/consorcios/:id`
- `/consorcios/:id/editar`

La ruta de alta `/consorcios/nuevo` sigue la propuesta común de rutas definida en la planificación inicial del proyecto (actualmente consolidada en [`docs/planificacion.md`](../../planificacion.md)).

## Fuera de alcance

- Conectar el guardado o la baja a la API.
- Agregar una acción o botón para eliminar consorcios.
- Cambiar el backend, la base de datos o el contrato HTTP.
- Agregar funcionalidades de otras entidades.

## Criterios de aceptación

- **AC-01 — Listado:** al abrir `/consorcios`, se consulta la API y se muestran los datos devueltos, junto con controles de búsqueda, paginación y una acción para iniciar el alta.
- **AC-02 — Filtros:** aplicar uno o más filtros envía sus parámetros al endpoint y vuelve a la primera página; limpiar los filtros vuelve a mostrar los registros sin filtros.
- **AC-03 — Paginación:** cambiar de página consulta los datos correspondientes y presenta los totales indicados por la API.
- **AC-04 — Estados del listado:** se muestran estados diferenciados de carga, error, lista vacía y resultados.
- **AC-05 — Detalle:** seleccionar un registro abre su detalle obtenido por GET; un ID inválido o inexistente no presenta datos de otro registro.
- **AC-06 — Alta:** desde el listado se puede abrir el formulario; este empieza vacío, valida los campos y comunica el resultado de la validación sin guardar.
- **AC-07 — Edición:** el formulario carga por GET los datos del ID solicitado, permite validar el borrador y no guarda cambios.
- **AC-08 — Cancelación:** cancelar descarta los cambios del borrador y regresa al listado o al detalle correspondiente.
- **AC-09 — Sin escrituras:** durante esta tarea, las interacciones de formularios no envían solicitudes `POST`, `PUT`, `PATCH` ni `DELETE`.
- **AC-10 — Revisión:** la implementación recibe la revisión de Homero Colombo, tal como indica la tarjeta.

## Decisiones de alcance y patrones existentes

- No se agregan controles de ordenamiento porque no forman parte de los criterios de la tarjeta. La API aplica su orden predeterminado por ID ascendente.
- La validación se activa al enviar el formulario, siguiendo el patrón S2 ya implementado en Profesionales. El botón de acción no ejecuta escrituras; el aviso explica que el guardado queda pendiente para S3.
- El listado conserva filtros y paginación en la URL, siguiendo los patrones existentes de Unidades, Profesionales y Reclamos.
- **Excepción para esta entrega del prototipo:** el 30/11/2026, Federico autorizó omitir la revisión de Homero Colombo por el plazo de entrega previsto para las 18:00. La revisión no se considera realizada ni aprobada por Homero; la excepción aplica únicamente a esta entrega.
- **Enmienda a la regla de `numero` (30/11/2026):** a pedido del usuario, el campo debe ser un entero entre `1` y `9999`, ambos inclusive. Esta regla reemplaza la decisión inicial que aceptaba cualquier número finito. T-01 de CRUD S3 alineó el modelo, los validadores y la guía de backend; T-02 alineó la validación local del formulario.

Esta spec fue aprobada por el usuario el 30/11/2026 y es la referencia del Plan aprobado.

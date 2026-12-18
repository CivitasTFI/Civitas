# Especificación: CRUD Consorcios (S3)

**Estado:** aprobada por el usuario el 30/11/2026
**Etapa SDD:** Spec
**Rama:** `feature/crud-consorcios`

## Propósito

Conectar los formularios de alta y edición de Consorcios, ya creados en S2, con los endpoints de escritura existentes. La API y el cliente HTTP ya implementan el CRUD en memoria. Esta tarea completa el guardado desde la interfaz y el feedback de la respuesta.

Esta spec complementa [`ui-consorcios-spec.md`](../ui-consorcios/ui-consorcios-spec.md), que describe la entrega S2 de consultas y formularios borrador. No cambia retrospectivamente el alcance aprobado para S2.

## Fuentes y estado existente

- Tarjeta [`CRUD Consorcios`](../../tarjetas-trello.md), sección «Sprint 3 — CRUD Simulado e Integración del Guardado».
- Contrato HTTP y reglas de validación: [guía del backend](../../backend.md), sección «Contrato de Consorcios».
- Implementación de formularios: [`ConsorcioFormPage.tsx`](../../../frontend/src/pages/ConsorcioFormPage.tsx).
- Cliente HTTP existente: [`consorcios-api.service.ts`](../../../frontend/src/services/consorcios-api.service.ts).
- Patrón de guardado y feedback: [`UnidadFormPage.tsx`](../../../frontend/src/pages/UnidadFormPage.tsx) y [`UnidadDetailPage.tsx`](../../../frontend/src/pages/UnidadDetailPage.tsx).

El backend ya expone `POST`, `PUT`, `PATCH` y `DELETE` contra un repositorio mock en memoria. `MockConsorcioRepository` guarda los cambios, los validadores Zod revisan los cuerpos y el cliente HTTP tiene funciones para esas operaciones. Hay pruebas de rutas, repositorio y cliente.

La UI S2 tiene listado, detalle y formularios. El formulario actual valida localmente, pero todavía no escribe en la API. Sus pruebas esperan que no haya solicitudes de escritura; esta tarea deberá reemplazar esas expectativas por pruebas del guardado real.

## Alcance

### Alta

- En `/consorcios/nuevo`, validar los cuatro campos según el contrato actualizado de Consorcios.
- Si el formulario es válido, enviar `POST /api/consorcios` mediante `crearConsorcio`.
- `numero` debe ser un entero entre `1` y `9999`, ambos inclusive. Se rechazan el cero, los negativos, los decimales y los valores fuera del rango.
- Mientras la petición está pendiente, indicar el estado de guardado e impedir envíos repetidos.
- Confirmar el alta solo después de recibir una respuesta exitosa. Navegar al detalle del ID devuelto por la API y mostrar un mensaje de creación confirmada.

### Edición

- Mantener la carga por GET que ya precarga `/consorcios/:id/editar`.
- Enviar `PATCH /api/consorcios/:id` mediante `actualizarConsorcio`, con solo los campos editables que cambiaron respecto de los valores cargados inicialmente.
- Aplicar a `numero` la misma regla del alta: entero entre `1` y `9999`, inclusive.
- Si ningún campo cambió, no enviar un PATCH vacío y mostrar que no hay cambios para guardar.
- Mientras la petición está pendiente, indicar el estado de guardado e impedir envíos repetidos.
- Confirmar la edición solo después de recibir una respuesta exitosa. Volver al detalle del mismo ID y mostrar un mensaje de edición confirmada.

### Validación, errores y navegación

- `nombre`, `calle` y `ciudad` requieren texto no vacío después de recortar espacios. `numero` debe ser un entero entre `1` y `9999`, inclusive.
- Si la validación local falla, no enviar una petición.
- Aplicar la regla numérica en los validadores del backend para `POST`, `PUT` y `PATCH`, de modo que todas las operaciones de escritura respeten el mismo contrato.
- Si la API devuelve un error de validación, un registro inexistente o un error de red, mostrar un mensaje comprensible, conservar los valores del borrador y permitir corregir o reintentar.
- Al guardar correctamente, usar los datos devueltos/confirmados por la API. El detalle y las consultas posteriores al listado deben reflejar el cambio.
- Conservar los parámetros de búsqueda al volver al listado desde el detalle, siguiendo el patrón existente.

### Persistencia y límites

- Las altas y ediciones continúan en memoria y se pierden al reiniciar el backend; no se usa la base de datos real.
- La operación de baja por `DELETE` ya existe en la API y el cliente. Esta tarea no agrega un botón de eliminación en la interfaz.
- Se actualizan los esquemas Zod, el modelo, sus pruebas y la documentación del contrato para exigir que `numero` sea un entero entre `1` y `9999`, inclusive. No se cambian las rutas ni la forma de las respuestas.

## Criterios de aceptación

- **CC-01 — Alta:** un borrador válido envía un POST con `nombre`, `calle`, `numero` y `ciudad`; el ID lo asigna el backend.
- **CC-02 — Edición parcial:** un borrador válido envía un PATCH al ID cargado, solo con los campos que cambiaron, y conserva el ID de la URL.
- **CC-03 — Validación:** los textos siguen siendo obligatorios; `numero` acepta enteros entre `1` y `9999`, inclusive, y rechaza `0`, negativos, decimales y valores fuera del rango. Los datos inválidos no generan solicitudes de escritura y la API también rechaza esos valores.
- **CC-04 — Estado de guardado:** se muestra mientras espera la respuesta y no se envían peticiones duplicadas.
- **CC-05 — Éxito confirmado:** los mensajes de alta y edición aparecen únicamente después de una respuesta exitosa; luego se abre el detalle del registro y se ven los valores guardados.
- **CC-06 — Error recuperable:** ante error `400`, `404` o de red, se informa el problema, no se anuncia éxito y se conserva el borrador para corregir o reintentar.
- **CC-07 — Edición sin cambios:** si el usuario no modificó ningún campo, no se envía un PATCH vacío y se informa que no hay cambios para guardar.
- **CC-08 — Lecturas posteriores:** después de guardar, el detalle y el listado consultados por GET contienen los datos actualizados.
- **CC-09 — Sin persistencia real:** las escrituras de esta tarea afectan únicamente al repositorio mock en memoria.
- **CC-10 — Sin baja de UI:** no se incorpora una acción de eliminación en el listado o el detalle.
- **CC-11 — Revisión:** registrar la revisión de Homero Colombo que solicita la tarjeta, o la excepción que el usuario autorice para esta entrega.

## Enmienda al contrato existente

La spec de UI S2 y `docs/backend.md` describían inicialmente `numero` como cualquier número finito. La decisión aprobada reemplaza esa regla: en Consorcios, `numero` es un entero entre `1` y `9999`, inclusive. T-01 alineó el modelo, los esquemas Zod, las pruebas de backend y `docs/backend.md`; T-02 alineó los controles y la validación local de ambos formularios.

## Fuera de alcance y limitaciones conocidas

- Agregar una acción de baja a la interfaz.
- Persistir Consorcios en PostgreSQL o cambiar el esquema de la base de datos.
- Cambiar los cuerpos o las respuestas HTTP existentes.
- Evitar la baja de Consorcios con unidades asociadas. La guía de backend indica que el DELETE actual no comprueba esas relaciones; esta spec no altera esa regla.

## Validación propuesta

Las pruebas de pantalla cubrirán alta y edición exitosas, método y cuerpo enviados, estado de guardado, prevención de envíos repetidos, PATCH solo de campos modificados, ausencia de PATCH cuando no hay cambios, navegación al detalle, errores de validación/red/404, conservación del borrador y ausencia de confirmación prematura. Las pruebas de API comprobarán que POST, PUT y PATCH aceptan `1` y `9999`, y rechazan `0`, negativos, decimales y valores superiores a `9999`. También se comprobará que el detalle y el listado consulten los datos guardados.

Se conservarán las pruebas de contrato HTTP existentes de backend y cliente. La validación final incluirá las suites afectadas, linter, TypeScript y build, además del recorrido manual de alta y edición con Network para comprobar los métodos y respuestas reales.

La implementación no empieza hasta aprobar esta spec. Después se preparará el plan y las tareas SDD, tomando las funciones ya existentes como verificadas y limitando el trabajo nuevo a la integración de escritura y su QA.

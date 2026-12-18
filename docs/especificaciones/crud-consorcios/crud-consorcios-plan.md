# Plan técnico: CRUD Consorcios (S3)

**Estado:** aprobado por el usuario el 30/11/2026
**Spec:** [`crud-consorcios-spec.md`](crud-consorcios-spec.md), aprobada por el usuario el 30/11/2026

## Objetivo

Completar el alta y la edición de Consorcios desde los formularios existentes. La API, el repositorio mock y el cliente HTTP ya implementan las operaciones; el trabajo pendiente es alinear la validación de `numero`, conectar los formularios y comprobar el recorrido completo.

## Alcance técnico

- Mantener la persistencia en memoria; no conectar PostgreSQL ni agregar dependencias.
- Aplicar a `numero` el rango entero `1` a `9999`, ambos inclusive, en la interfaz, el modelo y los validadores Zod de POST, PUT y PATCH.
- Usar POST para el alta y PATCH para la edición. El formulario de edición enviará solo los campos que cambiaron; no enviará una petición si no hay cambios.
- Reutilizar `crearConsorcio`, `actualizarConsorcio`, `FormLayout`, `Boton` y los patrones de guardado de Unidades.
- Mantener DELETE solo en la API; no agregar una acción de baja a las pantallas.

## Enfoque

### 1. Validación compartida de `numero`

Primero, escribir pruebas que definan el nuevo límite: `1` y `9999` son válidos; `0`, los negativos, los decimales y los valores superiores a `9999` son inválidos. Cubrir el modelo y las rutas de POST, PUT y PATCH, y asegurar que una petición inválida no altere los datos guardados.

Después, actualizar `Consorcio` para exigir el rango, ajustar los esquemas de `consorcio.schema.ts` y documentar el contrato en `docs/backend.md`. Los fixtures actuales ya usan valores dentro del rango.

### 2. Alta desde el formulario

Escribir pruebas para la solicitud POST, el cuerpo, el estado de carga, la prevención de envíos repetidos, los errores y la navegación posterior al éxito. Incluir casos de número fuera de rango y los límites `1` y `9999`.

Después, conectar `ConsorcioFormPage.tsx` con `crearConsorcio`, reflejar el estado de guardado, conservar el borrador ante un error y navegar al detalle del ID que devuelve la API. El detalle mostrará la confirmación únicamente cuando haya recibido ese estado de éxito.

### 3. Edición parcial

Escribir pruebas para PATCH con solo los campos modificados, para guardar cambios en `numero` dentro del rango, para errores recuperables y para no enviar una petición cuando no hubo cambios. Verificar que una respuesta 404 conserva el borrador.

Después, conectar la edición con `actualizarConsorcio`. Comparar los valores del formulario con los precargados, enviar solo las propiedades distintas y volver al detalle tras una respuesta exitosa.

### 4. Feedback de éxito y lecturas posteriores

Escribir pruebas para la confirmación de alta y edición en `ConsorcioDetailPage.tsx`. Comprobar también que el detalle obtiene los datos mediante GET y que el listado los muestra al volver.

Después, mostrar el mensaje de éxito recibido desde la navegación del formulario, siguiendo el patrón existente de `UnidadDetailPage.tsx`.

### 5. Documentación y validación final

Actualizar `docs/backend.md` con la regla de `numero`, `docs/frontend.md` con los formularios conectados y sus estados, y el seguimiento de planificación (`docs/planificacion.md` y `docs/tarjetas-trello.md`, que reemplazaron al antiguo `tareas-pendientes.md`) con el estado real de UI/CRUD Consorcios. No marcar QA como completa hasta registrar el recorrido y la revisión que corresponda.

## Archivos previstos

| Archivo | Cambio esperado |
| --- | --- |
| `backend/src/models/consorcio.model.ts` | Exigir que `numero` sea un entero entre 1 y 9999. |
| `backend/src/validators/consorcio.schema.ts` | Aplicar el mismo rango en los esquemas de creación, reemplazo y actualización parcial. |
| `backend/tests/unit/models/consorcio.model.test.ts` | Nuevo: límites válidos e inválidos del modelo. |
| `backend/tests/unit/repositories/mock-consorcio.repository.test.ts` | Comprobar que datos inválidos no alteren el registro guardado. |
| `backend/tests/integration/routes/consorcio.routes.test.ts` | Cubrir el rango numérico en POST, PUT y PATCH. |
| `frontend/src/pages/ConsorcioFormPage.tsx` | Aplicar límites en el campo, conectar POST/PATCH y manejar carga, éxito y error. |
| `frontend/src/pages/ConsorcioDetailPage.tsx` | Mostrar confirmación de alta o edición tras la respuesta exitosa. |
| `frontend/tests/integration/pages/ConsorcioFormPage.create.test.tsx` | Reemplazar las expectativas S2 de «sin escrituras» por el flujo POST. |
| `frontend/tests/integration/pages/ConsorcioFormPage.edit.test.tsx` | Reemplazar las expectativas S2 de «sin escrituras» por PATCH parcial y el caso sin cambios. |
| `frontend/tests/integration/pages/ConsorcioDetailPage.test.tsx` | Comprobar confirmaciones de alta y edición. |
| `docs/backend.md` | Documentar el rango entero permitido para `numero`. |
| `docs/frontend.md` | Documentar el guardado, la navegación y los estados del formulario. |
| `docs/planificacion.md` / `docs/tarjetas-trello.md` | Actualizar el estado de las tareas de UI/CRUD Consorcios (originalmente en `tareas-pendientes.md`). |

No se prevén cambios en `frontend/src/services/consorcios-api.service.ts` ni en `frontend/src/types/consorcio.types.ts`: el servicio PATCH y el tipo parcial ya existen.

## Relación entre criterios y comprobaciones

| Criterios | Superficie principal | Comprobación |
| --- | --- | --- |
| CC-01, CC-03, CC-04, CC-05, CC-06 | Formulario de alta | POST, límites numéricos, estados, errores, borrador y navegación. |
| CC-02, CC-03, CC-04, CC-05, CC-06 | Formulario de edición | PATCH parcial, límites, errores, borrador y navegación. |
| CC-07 | Formulario de edición | No enviar PATCH si el borrador no cambió. |
| CC-08 | Detalle y listado | Lecturas GET posteriores al guardado. |
| CC-09 | API e interfaz | Las escrituras siguen en memoria. |
| CC-10 | Interfaz | No agregar eliminación visual; DELETE existente conserva sus pruebas. |
| CC-11 | Revisión de la tarea | Registrar la revisión de Homero o una excepción autorizada. |

## Validación prevista

Desde la raíz del repositorio, usar pnpm como gestor de paquetes:

```bash
pnpm --filter @civitas/backend test
pnpm --filter @civitas/frontend test
pnpm --filter @civitas/frontend test:integration
pnpm --filter @civitas/backend lint
pnpm --filter @civitas/frontend lint
pnpm --filter @civitas/backend build
pnpm --filter @civitas/frontend build
```

El recorrido manual comprobará un alta y una edición con Network abierto, ausencia de solicitudes duplicadas, rechazo de `0`, negativos, decimales y números mayores que `9999`, aceptación de `1` y `9999`, conservación del borrador al fallar y lecturas posteriores desde detalle y listado. Los datos usados son mock y se reinician al reiniciar el backend.

## Riesgos y límites

- La regla numérica nueva contradice la validación actual del modelo, los esquemas Zod y la guía del backend; todas esas capas deben cambiar en la misma tarea para evitar que la interfaz y la API acepten datos distintos.
- PATCH exige al menos un campo. El formulario debe calcular los cambios y omitir la petición cuando el usuario no modificó valores.
- El DELETE existente no comprueba unidades asociadas. Cambiar esa regla queda fuera de este plan y requiere una decisión de negocio separada.
- La implementación no debe iniciar hasta aprobar este plan y dividirlo en tareas atómicas con pruebas primero.

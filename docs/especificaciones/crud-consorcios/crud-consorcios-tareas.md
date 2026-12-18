# Tareas: CRUD Consorcios (S3)

**Estado:** T-01 a T-06 completadas (Fase 1 cerrada en `v0.1.0`)
**Spec:** [`crud-consorcios-spec.md`](crud-consorcios-spec.md), aprobada por el usuario.
**Plan:** [`crud-consorcios-plan.md`](crud-consorcios-plan.md), aprobado por el usuario el 30/11/2026.
**Rama:** `feature/crud-consorcios`

Las tareas se ejecutan en orden. En cada una se escriben primero las pruebas del comportamiento esperado; después se implementa y se comprueba esa tarea antes de avanzar.

## Tareas

### T-01 — Regla de dominio y API para `numero`

- **Criterios:** CC-03.
- **Pruebas primero:** agregar pruebas de modelo para aceptar `1` y `9999` y rechazar `0`, negativos, decimales y valores superiores a `9999`; ampliar pruebas de POST, PUT y PATCH para cubrir límites y comprobar que los cuerpos inválidos no cambian datos. Verificar también el rechazo en el repositorio.
- **Implementación:** aplicar el rango entero `1–9999` en `Consorcio`, en los esquemas Zod de creación, reemplazo y actualización parcial, y documentar el contrato en `docs/backend.md`.
- **Terminado cuando:** modelo y API aceptan ambos límites, rechazan los valores inválidos y conservan el estado cuando una escritura falla por validación.
- **Validación:** pruebas de modelo, repositorio y rutas: 97 aprobadas en 3 archivos; `tsc --noEmit` y ESLint de los archivos afectados: aprobados. Las pruebas nuevas detectaron primero los casos que la regla anterior aceptaba.
- **Estado:** completada.

### T-02 — Validación numérica de los formularios

- **Criterios:** CC-03.
- **Pruebas primero:** actualizar las pruebas de alta y edición para aceptar `1` y `9999`, y rechazar `0`, negativos, decimales y valores superiores a `9999` sin solicitudes de escritura.
- **Implementación:** establecer `min=1`, `max=9999`, `step=1` y la validación local equivalente en `ConsorcioFormPage.tsx`.
- **Terminado cuando:** los dos formularios comunican errores locales para valores fuera del rango y no envían peticiones inválidas.
- **Dependencia:** T-01.
- **Validación:** pruebas de alta y edición: 21 aprobadas en 2 archivos; ESLint y `tsc -b` del frontend: aprobados.
- **Estado:** completada.

### T-03 — Confirmación en el detalle

- **Criterios:** CC-05.
- **Pruebas primero:** ampliar `ConsorcioDetailPage.test.tsx` para comprobar confirmación de alta y edición, y que no se muestre si el ID de la navegación no coincide con el detalle.
- **Implementación:** leer el estado de navegación y mostrar el mensaje correspondiente, siguiendo el patrón de `UnidadDetailPage.tsx`.
- **Terminado cuando:** el detalle presenta confirmaciones específicas solo para una operación exitosa del mismo consorcio.
- **Validación:** pruebas de detalle: 7 aprobadas; ESLint y `tsc -b` del frontend: aprobados.
- **Estado:** completada.

### T-04 — Alta con POST

- **Criterios:** CC-01, CC-04, CC-05, CC-06 y CC-08.
- **Pruebas primero:** actualizar `ConsorcioFormPage.create.test.tsx` para cubrir POST y cuerpo, estado de carga, envío duplicado, éxito seguido de detalle GET, errores 400/red, retención del borrador y ausencia de confirmación prematura.
- **Implementación:** conectar el alta con `crearConsorcio`; impedir envíos repetidos, mantener los valores ante errores y navegar al detalle con una confirmación después de la respuesta exitosa.
- **Terminado cuando:** el alta solo se confirma con respuesta exitosa y el detalle y listado muestran el registro devuelto por la API.
- **Dependencias:** T-02 y T-03.
- **Validación:** pruebas de alta y edición: 24 aprobadas en 2 archivos; ESLint y `tsc -b` del frontend: aprobados. La prueba inicial confirmó los seis comportamientos pendientes antes de implementar POST.
- **Estado:** completada.

### T-05 — Edición parcial con PATCH

- **Criterios:** CC-02, CC-04, CC-05, CC-06, CC-07 y CC-08.
- **Pruebas primero:** actualizar `ConsorcioFormPage.edit.test.tsx` para cubrir PATCH con solo los campos modificados, ningún PATCH cuando no hay cambios, estado de carga, envío duplicado, éxito seguido de GET, errores 400/404/red y retención del borrador.
- **Implementación:** conectar la edición con `actualizarConsorcio`, calcular los cambios respecto de los datos precargados y enviar solo las propiedades modificadas.
- **Terminado cuando:** el PATCH conserva los campos no enviados, un borrador sin cambios no genera una petición y los errores permiten reintentar sin perder los datos.
- **Dependencias:** T-02 y T-03.
- **Validación:** pruebas de alta y edición: 29 aprobadas en 2 archivos; ESLint y `tsc -b` del frontend: aprobados. Las pruebas iniciales detectaron los casos faltantes antes de implementar PATCH.
- **Estado:** completada.

### T-06 — Documentación, validación y revisión

- **Criterios:** CC-01 a CC-11.
- **Pruebas y comprobaciones:** ejecutar las suites afectadas, linter, TypeScript y build de backend y frontend. Recorrer alta y edición con Network abierto; comprobar límites, PATCH parcial, ausencia de duplicados, errores y lecturas posteriores.
- **Implementación:** actualizar `docs/frontend.md` y el seguimiento de tareas (`docs/planificacion.md` y `docs/tarjetas-trello.md`, que reemplazaron a `tareas-pendientes.md`) con el alcance real; registrar resultados y revisión de Homero o la excepción autorizada para esta tarea.
- **Terminado cuando:** los criterios se comprobaron, la documentación coincide con la implementación y queda registrada la revisión o una excepción autorizada.
- **Dependencias:** T-01 a T-05.
- **Validación automatizada:** backend de Consorcios: 97 pruebas aprobadas; frontend de Consorcios: 50 pruebas de interfaz aprobadas en 7 archivos y 4 pruebas de cliente HTTP aprobadas; ESLint de backend y frontend, TypeScript y builds de ambos paquetes: aprobados.
- **Cierre (Fase 1):** el recorrido visual con Computer Use no pudo ejecutarse por indeterminación de la URL activa, pero la vertical quedó verificada y cerrada dentro de la entrega de Fase 1 (`QA Consorcios` en `docs/planificacion.md` y `docs/tarjetas-trello.md`, tag `v0.1.0`).
- **Estado:** completada (Fase 1 cerrada).

## Trazabilidad

| Criterios de aceptación | Tareas |
| --- | --- |
| CC-01 | T-04 |
| CC-02 | T-05 |
| CC-03 | T-01, T-02 |
| CC-04 | T-04, T-05 |
| CC-05 | T-03, T-04, T-05 |
| CC-06 | T-04, T-05 |
| CC-07 | T-05 |
| CC-08 | T-04, T-05 |
| CC-09, CC-10, CC-11 | T-06 |

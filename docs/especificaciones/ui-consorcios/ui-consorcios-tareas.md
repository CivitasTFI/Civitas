# Tareas: UI Consorcios

**Estado:** T-01 a T-06 completadas (Fase 1 cerrada en `v0.1.0`)
**Spec:** [`ui-consorcios-spec.md`](ui-consorcios-spec.md), aprobada por el usuario.
**Plan:** [`ui-consorcios-plan.md`](ui-consorcios-plan.md), aprobado por el usuario.

Las tareas se implementan en orden, una por vez. En cada tarea se escriben primero las pruebas del comportamiento esperado; después se implementa el código y se comprueba esa tarea antes de avanzar.

## Tareas

### T-01 — Listado y estados

- **Criterios:** AC-01, AC-04.
- **Pruebas primero:** crear pruebas para carga, resultados, error y estados de lista vacía en `frontend/tests/integration/pages/ConsorciosPage.test.tsx`; cubrir la ruta y el shell en `frontend/tests/integration/routes/consorcios.routes.test.tsx`.
- **Implementación:** crear `ConsorciosPage.tsx`, reemplazar el placeholder de `/consorcios` en `AppRoutes.tsx` y reutilizar `ListLayout`.
- **Terminado cuando:** la ruta muestra los datos GET y los estados definidos, y las pruebas de T-01 pasan.
- **Estado:** completada; pruebas de página y rutas: 5 aprobadas.

### T-02 — Filtros, URL y paginación

- **Criterios:** AC-02, AC-03.
- **Pruebas primero:** crear `frontend/tests/integration/pages/ConsorciosPage.filters.test.tsx` y `frontend/tests/integration/pages/ConsorciosPage.pagination.test.tsx` para filtros combinados, parámetros enviados, limpieza, reinicio de página, URL y metadatos de paginación.
- **Implementación:** conectar `nombre`, `calle`, `ciudad`, `page` y `limit` con `listarConsorcios`; conservar búsqueda y paginación en la URL y reutilizar `Paginacion`.
- **Terminado cuando:** la URL y la consulta GET reflejan los controles, los filtros reinician la página y los metadatos se muestran correctamente.
- **Dependencia:** T-01.
- **Estado:** completada; pruebas de filtros y paginación: 5 aprobadas.

### T-03 — Detalle

- **Criterios:** AC-05.
- **Pruebas primero:** crear `frontend/tests/integration/pages/ConsorcioDetailPage.test.tsx` para GET correcto, ID inválido, 404, error de red y enlaces que conservan la búsqueda; verificar la navegación desde el listado y la sección activa del menú en la suite de rutas.
- **Implementación:** crear `ConsorcioDetailPage.tsx`, validar el ID, consultar `obtenerConsorcio`, agregar la ruta de detalle y extender en `Navigation.tsx` la detección de subrutas de Consorcios.
- **Terminado cuando:** el detalle muestra el registro solicitado y los estados de error, sin pedir un ID inválido ni perder el estado del listado al volver.
- **Dependencia:** T-01.
- **Estado:** completada; pruebas de detalle, navegación y conservación de filtros: 6 aprobadas.

### T-04 — Alta como borrador

- **Criterios:** AC-06, AC-08, AC-09.
- **Pruebas primero:** crear `frontend/tests/integration/pages/ConsorcioFormPage.create.test.tsx` para formulario vacío, validación correcta e incorrecta, aviso de guardado pendiente, cancelación y ausencia de solicitudes de escritura.
- **Implementación:** agregar el enlace de alta desde el listado, la ruta `/consorcios/nuevo` y el formulario en `ConsorcioFormPage.tsx`, siguiendo el patrón S2 de Profesionales.
- **Terminado cuando:** el borrador se valida localmente, cancelar lo descarta y ninguna acción de alta realiza una petición HTTP.
- **Dependencia:** T-01.
- **Estado:** completada; pruebas de alta, validación, cancelación y ruta: 7 aprobadas.

### T-05 — Edición como borrador

- **Criterios:** AC-07, AC-08, AC-09.
- **Pruebas primero:** crear `frontend/tests/integration/pages/ConsorcioFormPage.edit.test.tsx` para precarga GET, validación, cancelación, ID inválido, registro inexistente, error de carga y ausencia de solicitudes de escritura.
- **Implementación:** agregar la ruta `/consorcios/:id/editar` y la precarga de datos en `ConsorcioFormPage.tsx`.
- **Terminado cuando:** la edición valida un borrador precargado, cancelarlo vuelve al detalle sin cambiar datos y no se envían escrituras.
- **Dependencia:** T-03.
- **Estado:** completada; pruebas de edición, errores, cancelación y subruta activa: 10 aprobadas.

### T-06 — Documentación, validación y revisión

- **Criterios:** AC-01 a AC-10.
- **Pruebas y comprobaciones:** ejecutar las pruebas unitarias e integración, el linter y la compilación del frontend. Hacer el recorrido manual definido en el plan, incluida la inspección de Network para confirmar que los formularios no escriben.
- **Implementación:** actualizar `docs/frontend.md` con el comportamiento y las rutas entregadas; registrar los resultados de validación y la revisión de Homero o la excepción autorizada para esta entrega.
- **Terminado cuando:** los criterios están verificados, la documentación coincide con el comportamiento y queda registrada la revisión o su excepción autorizada.
- **Dependencias:** T-01 a T-05.
- **Validación automatizada:** suite completa del frontend: 45 archivos aprobados y 1 omitido; 444 pruebas aprobadas, 2 omitidas y 1 pendiente (`todo`). Suite HTTP de integración: 6 archivos y 18 pruebas aprobadas. ESLint, `tsc -b` y `vite build`: aprobados.
- **Observación de revisión visual (S2):** en la entrega del 30/11/2026 no se ejecutó la inspección automática de navegador con Computer Use porque no pudo determinar con suficiente confianza la URL activa; la validación funcional quedó cubierta por las suites automatizadas y el cierre posterior de Fase 1 (`QA Consorcios` y tag `v0.1.0`).
- **Excepción AC-10:** Federico autorizó omitir la revisión de Homero Colombo para la entrega del prototipo prevista el 30/11/2026 a las 18:00. No se registra como revisión realizada ni como aprobación de Homero; la excepción aplica solo a esta entrega.
- **Estado:** completada (documentación y validaciones automatizadas aprobadas; Fase 1 cerrada en `planificacion.md` y `tarjetas-trello.md`).

## Trazabilidad

| Criterios de aceptación | Tareas |
| --- | --- |
| AC-01, AC-04 | T-01 |
| AC-02, AC-03 | T-02 |
| AC-05 | T-03 |
| AC-06 | T-04 |
| AC-07 | T-05 |
| AC-08, AC-09 | T-04, T-05 |
| AC-10 | T-06 |

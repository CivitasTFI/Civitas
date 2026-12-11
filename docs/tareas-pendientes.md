# Tareas pendientes de Civitas

**Estado actualizado el 10/12/2026. Fuente:** rama `docs/planificacion`, HEAD `c0507ff` y los cambios locales sin commit que están en su árbol de trabajo. Este archivo conserva únicamente tareas con trabajo pendiente; las tareas completadas se omiten.

El prototipo usa datos en memoria. El frontend está publicado en Vercel y el backend en Render. El cambio de DNI a texto y el soporte de reclamos generales del consorcio ya están implementados y probados en esta rama. La suite completa pasó: backend, 762/762; frontend, 468/468.

## Deploy Frontend: verificación funcional

Vercel responde correctamente en la página principal, una ruta interna, `/api/health` y el listado de Profesionales. Falta completar la comprobación exigida por la tarjeta desde la URL pública:

- Hacer alta y edición desde la interfaz.
- Verificar en Network que el navegador envía las solicitudes a `/api` y recibe las respuestas esperadas.
- Recorrer la navegación de producción y registrar la revisión de Federico.

## QA manual por vertical

| Tarea | Responsable / Revisor | Falta hacer |
| --- | --- | --- |
| QA Consorcios | Federico / Homero | Probar alta y edición desde el navegador, revisar Network y registrar el resultado y la revisión de Homero o la excepción autorizada. |
| QA Unidades | Homero / Martín | Registrar filtros, paginación, cancelación, errores y baja por API; revisar consola y Network y registrar la revisión de Martín. |
| QA Residentes | Martín / Matías | Recorrer listado, filtros, paginación, detalle, alta, edición, cancelación, errores y baja por API; guardar la evidencia en `docs/residentes-docs.md` y registrar la revisión. |
| QA Profesionales | Matías / Nicolás | Recorrer filtros, orden, paginación, detalle y CRUD; documentar Network, errores y resultados en las guías de backend y frontend, y registrar la revisión. |
| QA Reclamos | Nicolás / Federico | Probar un reclamo general sin unidad y otro asociado a una unidad; verificar que se rechace una unidad de otro consorcio; revisar Network y registrar el recorrido en las guías de backend y frontend. |

En cada recorrido registrar fecha, commit, entorno, pasos, resultado y revisor. Incluir lista vacía, ID inexistente, datos inválidos y fallo de red cuando corresponda.

## Auditoría Git y entrega final

- Contrastar las tareas con commits, PR, revisiones y el tablero de Trello. No reescribir historial compartido.
- Actualizar el checklist final después de cerrar el diagrama, Postman y los recorridos manuales.
- Registrar la revisión final de Federico y conservar los enlaces a las evidencias.

## Verificaciones realizadas el 10/12/2026

| Comprobación | Resultado |
| --- | --- |
| `pnpm test` — backend | 762/762 pruebas aprobadas (36 archivos). |
| `pnpm test` — frontend | 468/468 pruebas aprobadas (46 archivos). |
| `pnpm build` | Backend y frontend compilados sin errores. |
| Vercel y proxy | Página principal, ruta interna, `/api/health` y listado de Profesionales respondieron `200`. El CRUD público no se comprobó en esta revisión. |

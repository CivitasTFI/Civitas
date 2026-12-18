# Plan técnico: UI Consorcios

**Estado:** aprobado por el usuario el 30/11/2026
**Spec:** [`ui-consorcios-spec.md`](ui-consorcios-spec.md), aprobada por el usuario el 30/11/2026.

## Objetivo

Implementar el alcance de la spec en el frontend existente, reutilizando las consultas GET de Consorcios, los layouts compartidos y los patrones actuales de navegación, estados y formularios S2. No se modifica el backend ni se conectan las escrituras.

## Enfoque

### Listado y navegación

- Crear `ConsorciosPage.tsx` para leer `page`, `limit` y los filtros `nombre`, `calle` y `ciudad` desde la URL, y consultar `listarConsorcios`.
- Actualizar los parámetros de búsqueda al aplicar filtros o paginar. Al cambiar los filtros, conservar el límite actual y volver a página 1. Al abrir el detalle, conservar la búsqueda para que el retorno recupere el listado.
- Validar los parámetros numéricos de la URL antes de consultar la API, siguiendo los parsers de `UnidadesPage.tsx` y `ProfesionalesPage.tsx`.
- No exponer controles de ordenamiento; la API aplica su orden predeterminado por ID ascendente.
- Agregar en el listado una acción «Nuevo consorcio» que abre `/consorcios/nuevo` y conserva los parámetros de la URL.
- Reutilizar `ListLayout` para tabla, toolbar, estados y acciones, y `Paginacion` para mostrar totales y cambiar de página o límite. No se propone crear componentes compartidos nuevos.

### Detalle

- Crear `ConsorcioDetailPage.tsx` para validar el ID, consultar `obtenerConsorcio` y representar carga, registro, no encontrado y error.
- Usar `AbortController` para cancelar la consulta al desmontar o cambiar de ID, como hacen las páginas de detalle existentes.
- Mantener los parámetros de la búsqueda en los enlaces hacia edición y hacia el listado.
- Ajustar `Navigation.tsx` para que las rutas de detalle y formulario de Consorcios mantengan activa la sección en el menú, siguiendo el manejo de subrutas de las demás entidades.

### Formularios

- Crear `ConsorcioFormPage.tsx` para alta y edición. La ruta de edición obtiene el registro por GET antes de mostrar el formulario; un ID inválido o inexistente no muestra un formulario modificable.
- Reutilizar `FormLayout` y `Boton`. Seguir el patrón de `ProfesionalFormPage.tsx`: la acción principal valida el borrador y, si es válido, muestra el aviso de guardado pendiente.
- Validar texto recortado no vacío para `nombre`, `calle` y `ciudad`, y número finito para `numero`, sin añadir restricciones de entero o positividad.
- El formulario no importa ni llama a `crearConsorcio`, `reemplazarConsorcio`, `actualizarConsorcio` o `eliminarConsorcio`. Solo se usa `obtenerConsorcio` al editar; la validación y cancelación no producen peticiones de escritura.
- Cancelar vuelve al listado en alta o al detalle en edición, conservando los parámetros de búsqueda cuando existan.

### Rutas y documentación

- En `AppRoutes.tsx`, reemplazar el placeholder de `/consorcios` por `ConsorciosPage` y registrar `/consorcios/nuevo`, `/consorcios/:id` y `/consorcios/:id/editar`.
- En `Navigation.tsx`, incluir las subrutas de Consorcios en la detección de sección activa.
- Actualizar `docs/frontend.md` para describir el alcance implementado, las rutas, el uso de los endpoints GET y las comprobaciones correspondientes.

## Archivos previstos

| Archivo | Cambio esperado |
| --- | --- |
| `frontend/src/pages/ConsorciosPage.tsx` | Nuevo listado, filtros, paginación y estados de consulta. |
| `frontend/src/pages/ConsorcioDetailPage.tsx` | Nuevo detalle por ID y estados de consulta. |
| `frontend/src/pages/ConsorcioFormPage.tsx` | Nuevo formulario S2 de alta y edición sin escrituras. |
| `frontend/src/routes/AppRoutes.tsx` | Registrar las cuatro rutas de Consorcios y quitar el placeholder de `/consorcios`. |
| `frontend/src/components/layout/Navigation.tsx` | Mantener activa la sección Consorcios en sus subrutas. |
| `docs/frontend.md` | Actualizar la descripción de Consorcios y sus rutas. |
| `frontend/tests/integration/routes/consorcios.routes.test.tsx` | Comprobar las rutas y la navegación con el shell de la aplicación. |
| `frontend/tests/integration/pages/ConsorciosPage.test.tsx` | Comprobar carga, error, vacío, registros y total del listado. |
| `frontend/tests/integration/pages/ConsorciosPage.filters.test.tsx` | Comprobar los filtros, la URL, la consulta enviada y el reinicio de página. |
| `frontend/tests/integration/pages/ConsorciosPage.pagination.test.tsx` | Comprobar cambio de página y límite con los metadatos devueltos. |
| `frontend/tests/integration/pages/ConsorcioDetailPage.test.tsx` | Comprobar GET, estados de ID inválido/no encontrado/error y navegación. |
| `frontend/tests/integration/pages/ConsorcioFormPage.create.test.tsx` | Comprobar alta vacía, validación, aviso pendiente, cancelación y ausencia de escrituras. |
| `frontend/tests/integration/pages/ConsorcioFormPage.edit.test.tsx` | Comprobar precarga GET, validación, cancelación, errores de carga y ausencia de escrituras. |

No se prevén cambios en `consorcios-api.service.ts` ni en `consorcio.types.ts`: ya contienen las funciones, parámetros y tipos requeridos. La suite de integración del servicio de Consorcios ya cubre el contrato HTTP y se conserva como está.

## Orden de implementación con tests primero

1. Escribir las pruebas de rutas y listado para AC-01 a AC-04; luego implementar página, consulta, filtros, URL y paginación.
2. Escribir las pruebas de detalle para AC-05; luego implementar la consulta por ID y sus estados.
3. Escribir las pruebas de alta y edición para AC-06 a AC-09; luego implementar el formulario, la validación del borrador, la precarga y la cancelación sin escrituras.
4. Actualizar la guía del frontend, ejecutar las comprobaciones definidas y realizar la revisión manual de navegación y Network. Registrar la revisión de Homero para AC-10.

Cada etapa debe mantenerse dentro del alcance aprobado. La lista de tareas atómicas y su estado se detallarán en la siguiente fase SDD, a partir de este plan.

## Relación entre criterios y comprobaciones

| Criterios | Superficie principal | Comprobación prevista |
| --- | --- | --- |
| AC-01 a AC-04 | `ConsorciosPage.tsx` y `AppRoutes.tsx` | Pruebas de listado, filtros, URL, paginación y estados. |
| AC-05 | `ConsorcioDetailPage.tsx`, rutas y navegación | Pruebas de consulta, ID inválido, 404, error, sección activa y navegación. |
| AC-06 a AC-08 | `ConsorcioFormPage.tsx` | Pruebas de formulario vacío, validación, precarga y cancelación. |
| AC-09 | Formularios y servicio HTTP | Las pruebas verifican que no se envíen métodos de escritura. |
| AC-10 | Revisión de la implementación | Revisión de Homero o excepción autorizada y registrada para esta entrega. |

## Validación prevista

Desde la raíz del repositorio, ejecutar las comprobaciones del frontend:

```bash
pnpm --filter @civitas/frontend test
pnpm --filter @civitas/frontend test:integration
pnpm --filter @civitas/frontend lint
pnpm --filter @civitas/frontend build
```

## Estado de validación

La implementación ya pasó la suite completa del frontend: 45 archivos aprobados y 1 omitido; 444 pruebas aprobadas, 2 omitidas y 1 pendiente (`todo`). La suite HTTP de integración aprobó sus 6 archivos y 18 pruebas. También pasaron ESLint, `tsc -b` y `vite build`.

Quedan pendientes la revisión visual en navegador y la inspección de Network. Computer Use detuvo la automatización porque no pudo determinar con suficiente confianza la URL actual del navegador. Las pruebas automatizadas de los formularios sí comprueban que no se envían solicitudes de escritura.

La revisión de Homero para AC-10 no se realizó. Federico autorizó omitirla para la entrega del prototipo prevista el 30/11/2026 a las 18:00; esta excepción no representa una revisión ni una aprobación de Homero y se limita a esta entrega.

## Riesgos y límites

- El cliente de Consorcios ya expone métodos de escritura. Los formularios de esta tarea deben limitarse a validación local y consultas GET para respetar la separación entre S2 y S3.
- `numero` admite valores finitos que no necesariamente son enteros o positivos. Los controles del formulario no deben introducir restricciones más estrictas que el contrato documentado.
- Si durante la implementación se descubre una diferencia entre este plan, la spec aprobada y el contrato actual, se detiene la tarea afectada y se actualiza primero la spec tras aclarar el cambio.

# Tarjetas de Trello — Civitas (Prototipo MVP)

---

## Convenciones comunes a todas las tarjetas

Aplicar las [convenciones de nombres de la guía de contribución](../CONTRIBUTING.md#convenciones-de-nombres) tanto a las funcionalidades nuevas como a los cambios sobre código existente.

| Alcance | Regla | Ejemplos |
| --- | --- | --- |
| Archivos del backend | Nombre base en minúsculas con guiones; responsabilidad después de un punto. | `consorcio.model.ts`, `unidad-funcional.service.ts`, `consorcio.repository.ts`, `mock-consorcio.repository.ts` |
| Módulos del frontend | Kebab-case, igual que en el backend; responsabilidad después de un punto. | `unidades-api.service.ts`, `http-client.service.ts`, `unidad-funcional.types.ts`, `mock-listado-unidades.ts` |
| Componentes, páginas y layouts | Archivo en PascalCase, igual que el componente exportado. | `FormLayout.tsx`, `LoginPage.tsx`, `AppRoutes.tsx` |
| Declaraciones dentro del código | Clases, interfaces, tipos y componentes en PascalCase; funciones, métodos y variables en camelCase. | `ConsorcioRepository`, `MockConsorcioRepository`, `ConsorcioService`, `listarUnidades` |
| Pruebas | Nombre completo del módulo o componente más `.test`; escenarios adicionales en minúsculas. | `unidad-funcional.service.test.ts`, `unidades-api.service.test.ts`, `UnidadFormPage.edit.test.tsx`, `auth.routes.test.tsx` |

- Las interfaces se nombran sin el prefijo `I`: `ConsorcioRepository` se declara en `consorcio.repository.ts`.
- Las carpetas, fixtures y documentos propios usan minúsculas y guiones: `entities-relations/`, `residentes-unidades.json` y `diagram-docs.md`.
- Se conservan los nombres convencionales y de integración indicados en la guía: `main.tsx`, `setup.ts`, `global.css`, `vite-env.d.ts`, `vitest.d.ts`, `vite.config.ts`, `.env.example`, `README.md`, entre otros.
- Los nombres de campos de los contratos existentes, como `consorcio_id` y `piso_dpto`, se conservan.
- Las rutas de capas como `models/`, `repositories/` y `validators/` son relativas a `backend/src/`; las rutas de componentes, servicios y tipos del frontend son relativas a `frontend/src/`. Las rutas de documentación parten de la raíz del repositorio.

**Criterios comunes de aceptación**

- Los archivos y declaraciones respetan la convención correspondiente a su capa.
- Los imports, mocks de módulos, pruebas, comandos y enlaces coinciden exactamente con los nombres, incluidas las mayúsculas y minúsculas.
- Los renombrados se registran correctamente en Git, incluso cuando solo cambia una mayúscula.
- La documentación de la tarjeta y las pruebas afectadas usan los nombres actualizados.

---

## Sprint 1 — Fundamentos, Diseño ER y Contratos GET Mock

---

### 🎫 Configuración backend

**Descripción:**
Configurar las variables de entorno, documentar la ejecución local, con Docker y en Render mediante `.env.example`, y mantener el linter del backend con sus scripts en `package.json`. Documentar el acceso del frontend mediante `/api` y el proxy de cada entorno.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** Servidor Express<br>
**Plazo estimado:** 10/10 al 12/10

**Criterios de aceptación**

- Las variables de entorno necesarias para la aplicación están estructuradas y documentadas en `.env.example`.
- El README explica `PORT` para Express y `BACKEND_PORT` para el acceso desde la computadora con Docker, sin confundir sus funciones.
- Las consultas del frontend funcionan mediante `/api` y el proxy del entorno; la configuración está documentada. CORS se conserva por ahora y su retiro no es un requisito para cerrar esta tarjeta.
- El linter del backend está configurado y funcional mediante scripts en el `package.json`.
- El código del backend cumple con las reglas de estilo y análisis estático sin arrojar errores.
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 Deploy backend

**Descripción:**
Desplegar el servidor Express en Render y verificar la accesibilidad del endpoint de salud (`GET /api/health`). Documentar la URL que usará el proxy de Vercel.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** Configuración backend<br>
**Plazo estimado:** 12/10 al 14/10

**Criterios de aceptación**

- El backend está desplegado y accesible desde una URL pública.
- El endpoint de salud (`GET /api/health`) responde `200 OK` en el entorno desplegado.
- Las variables de entorno necesarias para producción están documentadas y configuradas.
- La API conserva el prefijo `/api`, responde en la URL pública y se documenta como destino del proxy del frontend. CORS se conserva por ahora; su retiro no es un requisito de despliegue.
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 Diagrama ER

**Descripción:**
Diseñar el modelo entidad-relación de las 5 entidades del prototipo (Consorcios, Unidades Funcionales, Residentes, Profesionales, Reclamos), sus relaciones y los atributos JSON que definirán la estructura de los mocks. Co-implementado por Martín y Matías.

**Capa:** Backend<br>
**Story Points:** 4<br>
**Implementador:** Martín Alcaraz / Matías Oviedo<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** Entidades propuestas definidas<br>
**Plazo estimado:** 20/10 al 26/10

**Criterios de aceptación**

- El diagrama ER modela las 5 entidades del prototipo más la tabla de Usuarios.
- Cada entidad tiene sus atributos, tipos de datos y relaciones claramente definidos.
- Los nombres de campos del ER coinciden con los que se usarán en los archivos JSON mock.
- El diagrama está exportado en formato visual y accesible para todo el equipo.
- La implementación fue revisada por Homero Colombo.

---

### 🎫 Mock API

**Descripción:**
Crear los archivos JSON con datos de ejemplo para cada entidad en `src/mocks/` (basados en los campos del Diagrama ER) y una función/helper reutilizable de paginación y búsqueda en memoria (`src/utils/mock-pagination.ts`). Este helper será consumido por los repositorios en memoria (`Mock<Entidad>Repository`) de cada integrante para resolver los listados y búsquedas sin base de datos, según la Guía de Arquitectura (`docs/arquitectura-backend.md` y `docs/mock-api-helper.md`). Implementado por Matías.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** Diagrama ER<br>
**Plazo estimado:** 24/10 al 26/10

**Criterios de aceptación**

- Existe un archivo JSON por cada entidad con datos de ejemplo cuyos campos coinciden con el Diagrama ER en `src/mocks/`.
- Existen los helpers `paginateMock` y `findMockByKey` en `src/utils/mock-pagination.ts`: el primero resuelve corte de páginas, cálculo de `meta` (`total`, `page`, `limit`, `totalPages`) y ordenamiento; el segundo permite buscar por una clave, incluido el ID.
- El helper está preparado para ser consumido por las clases `Mock<Entidad>Repository`.
- No se genera ningún movimiento en base de datos; los datos provienen únicamente de memoria y archivos JSON.
- La implementación fue revisada por Homero Colombo.

---

### 🎫 API Consorcios

**Descripción:**
Implementar la arquitectura limpia base (Modelo, Interfaz de Repositorio, Repositorio Mock, Servicio, Controlador y Rutas) y los endpoints `GET` de listado (con estructura paginada, ordenada y filtrada mock) y `GET` por ID para la entidad Consorcios, según la guía `docs/arquitectura-backend.md`.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** Mock API + Diagrama ER<br>
**Plazo estimado:** 26/10 al 29/10

**Criterios de aceptación**

- Se implementan las capas base de la entidad: `models/consorcio.model.ts`, `repositories/consorcio.repository.ts`, `repositories/mock-consorcio.repository.ts`, `services/consorcio.service.ts`, `controllers/consorcio.controller.ts` y `routes/consorcio.routes.ts`.
- La interfaz `ConsorcioRepository` se define en `repositories/consorcio.repository.ts`, sin prefijo `I`. `MockConsorcioRepository` utiliza los fixtures JSON y la utilidad `mock-pagination.ts` para resolver las consultas en memoria.
- El endpoint `GET /api/consorcios` devuelve un listado con la estructura JSON paginada estandarizada (`data` y `meta`).
- Los parámetros de paginación, ordenamiento y filtrado son procesados correctamente.
- El endpoint `GET /api/consorcios/:id` devuelve el objeto mock correspondiente con todos los campos del ER (o error 404 si no existe).
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Homero Colombo.

---

### 🎫 API Unidades

**Descripción:**
Implementar la arquitectura limpia base (Modelo, Interfaz de Repositorio, Repositorio Mock, Servicio, Controlador y Rutas) y los endpoints `GET` de listado (con estructura paginada, ordenada y filtrada mock) y `GET` por ID para la entidad Unidades Funcionales, según la guía `docs/arquitectura-backend.md`.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** Mock API + Diagrama ER<br>
**Plazo estimado:** 26/10 al 29/10

**Criterios de aceptación**

- Se implementan las capas base de la entidad: `models/unidad-funcional.model.ts`, `repositories/unidad-funcional.repository.ts`, `repositories/mock-unidad-funcional.repository.ts`, `services/unidad-funcional.service.ts`, `controllers/unidad-funcional.controller.ts` y `routes/unidad-funcional.routes.ts`.
- La interfaz `UnidadFuncionalRepository` se define en `repositories/unidad-funcional.repository.ts`, sin prefijo `I`. `MockUnidadFuncionalRepository` utiliza los fixtures JSON y la utilidad `mock-pagination.ts` para resolver las consultas en memoria.
- El endpoint `GET /api/unidades` devuelve un listado con la estructura JSON paginada estandarizada (`data` y `meta`).
- Los parámetros de paginación, ordenamiento y filtrado son procesados correctamente.
- El endpoint `GET /api/unidades/:id` devuelve el objeto mock correspondiente con todos los campos del ER (o error 404 si no existe).
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 API Residentes

**Descripción:**
Implementar la arquitectura limpia base (Modelo, Interfaz de Repositorio, Repositorio Mock, Servicio, Controlador y Rutas) y los endpoints `GET` de listado (con estructura paginada, ordenada y filtrada mock) y `GET` por ID para la entidad Residentes, según la guía `docs/arquitectura-backend.md`.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** Mock API + Diagrama ER<br>
**Plazo estimado:** 26/10 al 29/10

**Criterios de aceptación**

- Se implementan las capas base de la entidad: `models/residente.model.ts`, `repositories/residente.repository.ts`, `repositories/mock-residente.repository.ts`, `services/residente.service.ts`, `controllers/residente.controller.ts` y `routes/residente.routes.ts`.
- La interfaz `ResidenteRepository` se define en `repositories/residente.repository.ts`, sin prefijo `I`. `MockResidenteRepository` utiliza los fixtures JSON y la utilidad `mock-pagination.ts` para resolver las consultas en memoria.
- El endpoint `GET /api/residentes` devuelve un listado con la estructura JSON paginada estandarizada (`data` y `meta`).
- Los parámetros de paginación, ordenamiento y filtrado son procesados correctamente.
- El endpoint `GET /api/residentes/:id` devuelve el objeto mock correspondiente con todos los campos del ER (o error 404 si no existe).
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 API Profesionales

**Descripción:**
Implementar la arquitectura limpia base (Modelo, Interfaz de Repositorio, Repositorio Mock, Servicio, Controlador y Rutas) y los endpoints `GET` de listado (con estructura paginada, ordenada y filtrada mock) y `GET` por ID para la entidad Profesionales, según la guía `docs/arquitectura-backend.md`.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** Mock API + Diagrama ER<br>
**Plazo estimado:** 26/10 al 29/10

**Criterios de aceptación**

- Se implementan las capas base de la entidad: `models/profesional.model.ts`, `repositories/profesional.repository.ts`, `repositories/mock-profesional.repository.ts`, `services/profesional.service.ts`, `controllers/profesional.controller.ts` y `routes/profesional.routes.ts`.
- La interfaz `ProfesionalRepository` se define en `repositories/profesional.repository.ts`, sin prefijo `I`. `MockProfesionalRepository` utiliza los fixtures JSON y la utilidad `mock-pagination.ts` para resolver las consultas en memoria.
- El endpoint `GET /api/profesionales` devuelve un listado con la estructura JSON paginada estandarizada (`data` y `meta`).
- Los parámetros de paginación, ordenamiento y filtrado son procesados correctamente.
- El endpoint `GET /api/profesionales/:id` devuelve el objeto mock correspondiente con todos los campos del ER (o error 404 si no existe).
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 API Reclamos

**Descripción:**
Implementar la arquitectura limpia base (Modelo, Interfaz de Repositorio, Repositorio Mock, Servicio, Controlador y Rutas) y los endpoints `GET` de listado (con estructura paginada, ordenada y filtrada mock) y `GET` por ID para la entidad Reclamos, según la guía `docs/arquitectura-backend.md`.

**Capa:** Backend<br>
**Story Points:** 3<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** Mock API + Diagrama ER<br>
**Plazo estimado:** 26/10 al 29/10

**Criterios de aceptación**

- Se implementan las capas base de la entidad: `models/reclamo.model.ts`, `repositories/reclamo.repository.ts`, `repositories/mock-reclamo.repository.ts`, `services/reclamo.service.ts`, `controllers/reclamo.controller.ts` y `routes/reclamo.routes.ts`.
- La interfaz `ReclamoRepository` se define en `repositories/reclamo.repository.ts`, sin prefijo `I`. `MockReclamoRepository` utiliza los fixtures JSON y la utilidad `mock-pagination.ts` para resolver las consultas en memoria.
- El endpoint `GET /api/reclamos` devuelve un listado con la estructura JSON paginada estandarizada (`data` y `meta`).
- Los parámetros de paginación, ordenamiento y filtrado son procesados correctamente.
- El filtro `fecha_desde` incluye reclamos desde las `00:00:00.000` de la fecha indicada.
- El filtro `fecha_hasta` incluye todo el día indicado hasta las `23:59:59.999`, sin modificar la fecha y hora originales de los reclamos.
- El endpoint `GET /api/reclamos/:id` devuelve el objeto mock correspondiente con todos los campos del ER (o error 404 si no existe).
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Federico Heinrich.

---

## Sprint 2 — Frontend Navegable + Integración de Vistas

El alcance de las tarjetas UI de este sprint incluye listados, filtros, paginación, detalle y precarga de edición mediante endpoints GET. Los formularios permiten completar, validar y cancelar un borrador, con un aviso de guardado pendiente. La conexión de alta y edición a los endpoints de escritura se realiza en las tarjetas CRUD del Sprint 3; no es un requisito para cerrar las tarjetas UI de S2.

---

### 🎫 Shell Frontend

**Descripción:**
Construir la estructura global del frontend: header, footer, menú de navegación, pantalla de perfil, configuración de ruteo y layout base reutilizable de tabla y formulario.

**Capa:** Frontend<br>
**Story Points:** 3<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** Ninguno (se trabaja en paralelo al Diagrama ER)<br>
**Plazo estimado:** 21/10 al 25/10

**Criterios de aceptación**

- Los componentes y layouts usan archivos como `Header.tsx`, `Footer.tsx`, `Navigation.tsx`, `AppLayout.tsx`, `ListLayout.tsx` y `FormLayout.tsx`; el componente de rutas se define en `routes/AppRoutes.tsx`.
- El header, footer y menú de navegación están implementados y visibles en todas las pantallas.
- El sistema de rutas permite navegar entre las distintas secciones sin errores.
- Existe un layout base reutilizable para listados (tabla) y formularios.
- La pantalla de perfil del usuario está maquetada y navegable.
- El logo de Civitas está integrado en el header.
- La implementación fue revisada por Federico Heinrich.

---

### 🎫 Autenticación mock

**Descripción:**
Crear las pantallas navegables de login, registro y recuperación de contraseña con flujo simulado (sin sesión criptográfica real).

**Capa:** Frontend<br>
**Story Points:** 3<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** Shell Frontend<br>
**Plazo estimado:** 25/10 al 28/10

**Criterios de aceptación**

- Las pantallas se definen en `pages/LoginPage.tsx`, `pages/RegisterPage.tsx` y `pages/PasswordRecoveryPage.tsx`; sus pruebas conservan esos nombres, como `LoginPage.test.tsx`.
- La pantalla de login permite ingresar credenciales y simula el ingreso al sistema.
- La pantalla de registro permite completar los campos y simula la creación de cuenta.
- La pantalla de recuperación de contraseña es navegable y muestra el flujo simulado.
- La navegación entre login, registro y recuperar contraseña funciona sin errores.
- El flujo redirige correctamente al dashboard/home tras el login simulado.
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 Home/Dashboard

**Descripción:**
Implementar la pantalla de Home con accesos rápidos, el dashboard y las tarjetas de estadísticas con datos mock.

**Capa:** Frontend<br>
**Story Points:** 3<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** Shell Frontend<br>
**Plazo estimado:** 28/10 al 30/10

**Criterios de aceptación**

- La pantalla de inicio se define en `pages/HomePage.tsx`; los componentes adicionales mantienen PascalCase y sus pruebas agregan `.test` al nombre del módulo.
- La pantalla de Home muestra accesos rápidos a las secciones principales.
- El dashboard presenta tarjetas de estadísticas con datos mock representativos.
- La navegación desde el Home hacia las distintas secciones funciona correctamente.
- El diseño es coherente con el Shell y la identidad visual de Civitas.
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 Integración Front/Back

**Descripción:**
Configurar el cliente HTTP con la base `/api` y los proxies de Vite en desarrollo y Nginx en Docker para consumir la API desde el mismo origen. Documentar el reenvío de Vercel a Render, cuya configuración y comprobación pública corresponden a Deploy Frontend.

**Capa:** Frontend<br>
**Story Points:** 3<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** Shell Frontend + APIs del Sprint 1<br>
**Plazo estimado:** 28/10 al 30/10

**Criterios de aceptación**

- El cliente HTTP compartido sigue el formato `services/http-client.service.ts` y los servicios por entidad, `services/unidades-api.service.ts`; las funciones exportadas mantienen camelCase.
- El frontend utiliza `/api` en todos los entornos. El destino se configura con `API_PROXY_TARGET` en Vite y con el proxy de Nginx en Docker de producción.
- Está documentado que Vercel necesita su propia regla de reenvío hacia Render, conservando `/api`; Nginx no se aplica automáticamente allí. La publicación y verificación de esa regla se cierran en Deploy Frontend.
- Existe un cliente HTTP base (axios, fetch wrapper, etc.) reutilizable para todas las peticiones.
- El frontend puede realizar peticiones al backend mock y recibir las respuestas correctamente.
- Los errores de red se manejan de forma centralizada y muestran feedback al usuario.
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 Deploy Frontend

**Descripción:**
Desplegar el frontend en Vercel, configurar el linter y comprobar el reenvío de `/api` hacia el backend desplegado en Render.

**Capa:** Frontend<br>
**Story Points:** 3<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** Integración Front/Back<br>
**Plazo estimado:** 30/10 al 31/10

**Criterios de aceptación**

- El frontend está desplegado y accesible desde una URL pública.
- El linter frontend está configurado y funcional.
- Vercel reenvía `/api/...` a la URL pública de Render conservando el prefijo `/api`. Esa regla se aplica antes que la de las páginas de React.
- Desde la URL pública de Vercel funcionan `/api/health`, las consultas y las escrituras disponibles. En Red/Network se comprueba que el navegador consulta `/api` desde el origen del frontend.
- Abrir y recargar una ruta de React, como `/unidades/1`, funciona sin devolver HTML en las consultas de la API.
- La navegación completa es funcional en el entorno de producción.
- La implementación fue revisada por Federico Heinrich.

---

### 🎫 UI Consorcios

**Descripción:**
Construir las pantallas de listado, búsqueda, paginado, detalle y formulario navegable de Consorcios, conectadas a los endpoints GET de la API mock. Los formularios permiten validar el borrador; el envío y guardado se integran en S3.

**Capa:** Frontend<br>
**Story Points:** 5<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** API Consorcios + Shell Frontend<br>
**Plazo estimado:** 31/10 al 12/11

**Criterios de aceptación**

- Las pantallas siguen el formato `pages/ConsorciosPage.tsx`, `pages/ConsorcioDetailPage.tsx` y `pages/ConsorcioFormPage.tsx`; las consultas se ubican en `services/consorcios-api.service.ts` y los tipos en `types/consorcio.types.ts`.
- El listado consume el endpoint `GET /api/consorcios` y renderiza los datos mock.
- Los controles de búsqueda y filtrado envían los parámetros correspondientes al endpoint.
- La paginación funciona y muestra el indicador de cantidad de registros.
- Al hacer click en un registro, se navega a la vista de detalle consumiendo `GET /api/consorcios/:id`.
- Los formularios están maquetados y permiten validar los campos de la entidad: el alta comienza vacía y la edición se precarga mediante el GET de detalle.
- La validación informa si el borrador es válido y aclara que no se guardaron cambios. Cancelar descarta el borrador y permite volver al listado o detalle.
- Se muestra un aviso de guardado pendiente. Los formularios no envían POST, PUT/PATCH ni DELETE y no confirman una creación o modificación exitosa; esas acciones corresponden a la tarjeta CRUD de S3.
- La implementación fue revisada por Homero Colombo.

---

### 🎫 UI Unidades

**Descripción:**
Construir las pantallas de listado, búsqueda, paginado, detalle y formulario navegable de Unidades Funcionales, conectadas a los endpoints GET de la API mock. Los formularios permiten validar el borrador; el envío y guardado se integran en S3.

**Capa:** Frontend<br>
**Story Points:** 5<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** API Unidades + Shell Frontend<br>
**Plazo estimado:** 31/10 al 12/11

**Criterios de aceptación**

- Las pantallas siguen el formato `pages/UnidadesPage.tsx`, `pages/UnidadDetailPage.tsx` y `pages/UnidadFormPage.tsx`; las consultas se ubican en `services/unidades-api.service.ts` y los tipos en `types/unidad-funcional.types.ts`.
- El listado consume el endpoint `GET /api/unidades` y renderiza los datos mock.
- Los controles de búsqueda y filtrado envían los parámetros correspondientes al endpoint.
- La paginación funciona y muestra el indicador de cantidad de registros.
- Al hacer click en un registro, se navega a la vista de detalle consumiendo `GET /api/unidades/:id`.
- Los formularios están maquetados y permiten validar los campos de la entidad: el alta comienza vacía y la edición se precarga mediante el GET de detalle.
- La validación informa si el borrador es válido y aclara que no se guardaron cambios. Cancelar descarta el borrador y permite volver al listado o detalle.
- Se muestra un aviso de guardado pendiente. Los formularios no envían POST, PUT/PATCH ni DELETE y no confirman una creación o modificación exitosa; esas acciones corresponden a la tarjeta CRUD de S3.
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 UI Residentes

**Descripción:**
Construir las pantallas de listado, búsqueda, paginado, detalle y formulario navegable de Residentes, conectadas a los endpoints GET de la API mock. Los formularios permiten validar el borrador; el envío y guardado se integran en S3.

**Capa:** Frontend<br>
**Story Points:** 5<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** API Residentes + Shell Frontend<br>
**Plazo estimado:** 31/10 al 12/11

**Criterios de aceptación**

- Las pantallas siguen el formato `pages/ResidentesPage.tsx`, `pages/ResidenteDetailPage.tsx` y `pages/ResidenteFormPage.tsx`; las consultas se ubican en `services/residentes-api.service.ts` y los tipos en `types/residente.types.ts`.
- El listado consume el endpoint `GET /api/residentes` y renderiza los datos mock.
- Los controles de búsqueda y filtrado envían los parámetros correspondientes al endpoint.
- La paginación funciona y muestra el indicador de cantidad de registros.
- Al hacer click en un registro, se navega a la vista de detalle consumiendo `GET /api/residentes/:id`.
- Los formularios están maquetados y permiten validar los campos de la entidad: el alta comienza vacía y la edición se precarga mediante el GET de detalle.
- La validación informa si el borrador es válido y aclara que no se guardaron cambios. Cancelar descarta el borrador y permite volver al listado o detalle.
- Se muestra un aviso de guardado pendiente. Los formularios no envían POST, PUT/PATCH ni DELETE y no confirman una creación o modificación exitosa; esas acciones corresponden a la tarjeta CRUD de S3.
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 UI Profesionales

**Descripción:**
Construir las pantallas de listado, búsqueda, paginado, detalle y formulario navegable de Profesionales, conectadas a los endpoints GET de la API mock. Los formularios permiten validar el borrador; el envío y guardado se integran en S3.

**Capa:** Frontend<br>
**Story Points:** 5<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** API Profesionales + Shell Frontend<br>
**Plazo estimado:** 31/10 al 12/11

**Criterios de aceptación**

- Las pantallas siguen el formato `pages/ProfesionalesPage.tsx`, `pages/ProfesionalDetailPage.tsx` y `pages/ProfesionalFormPage.tsx`; las consultas se ubican en `services/profesionales-api.service.ts` y los tipos en `types/profesional.types.ts`.
- El listado consume el endpoint `GET /api/profesionales` y renderiza los datos mock.
- Los controles de búsqueda y filtrado envían los parámetros correspondientes al endpoint.
- La paginación funciona y muestra el indicador de cantidad de registros.
- Al hacer click en un registro, se navega a la vista de detalle consumiendo `GET /api/profesionales/:id`.
- Los formularios están maquetados y permiten validar los campos de la entidad: el alta comienza vacía y la edición se precarga mediante el GET de detalle.
- La validación informa si el borrador es válido y aclara que no se guardaron cambios. Cancelar descarta el borrador y permite volver al listado o detalle.
- Se muestra un aviso de guardado pendiente. Los formularios no envían POST, PUT/PATCH ni DELETE y no confirman una creación o modificación exitosa; esas acciones corresponden a la tarjeta CRUD de S3.
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 UI Reclamos

**Descripción:**
Construir las pantallas de listado, búsqueda, paginado, detalle y formulario navegable de Reclamos, conectadas a los endpoints GET de la API mock. Los formularios permiten validar el borrador; el envío y guardado se integran en S3.

**Capa:** Frontend<br>
**Story Points:** 5<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** API Reclamos + Shell Frontend<br>
**Plazo estimado:** 31/10 al 12/11

**Criterios de aceptación**

- Las pantallas siguen el formato `pages/ReclamosPage.tsx`, `pages/ReclamoDetailPage.tsx` y `pages/ReclamoFormPage.tsx`; las consultas se ubican en `services/reclamos-api.service.ts` y los tipos en `types/reclamo.types.ts`.
- El listado consume el endpoint `GET /api/reclamos` y renderiza los datos mock.
- Los controles de búsqueda y filtrado envían los parámetros correspondientes al endpoint.
- La paginación funciona y muestra el indicador de cantidad de registros.
- Al hacer click en un registro, se navega a la vista de detalle consumiendo `GET /api/reclamos/:id`.
- Los formularios están maquetados y permiten validar los campos de la entidad: el alta comienza vacía y la edición se precarga mediante el GET de detalle.
- La validación informa si el borrador es válido y aclara que no se guardaron cambios. Cancelar descarta el borrador y permite volver al listado o detalle.
- Se muestra un aviso de guardado pendiente. Los formularios no envían POST, PUT/PATCH ni DELETE y no confirman una creación o modificación exitosa; esas acciones corresponden a la tarjeta CRUD de S3.
- La implementación fue revisada por Federico Heinrich.

---

## Sprint 3 — CRUD Simulado e Integración del Guardado

Cada tarjeta CRUD incluye la implementación de los endpoints en memoria y la conexión de los formularios creados en S2. El responsable de cada vertical realiza la integración del backend y frontend, conservando los puntos y plazos asignados. El guardado solo se confirma cuando la API responde con éxito.

---

### 🎫 CRUD Consorcios

**Descripción:**
Implementar los esquemas de validación Zod (`src/validators/consorcio.schema.ts`), los métodos de persistencia en memoria en `MockConsorcioRepository`, la lógica en `ConsorcioService` y los endpoints `POST`, `PUT/PATCH` y `DELETE` en `ConsorcioController` según la Guía de Arquitectura (`docs/arquitectura-backend.md`).

La tarjeta también incluye conectar los formularios creados en S2 a los endpoints de alta y edición, con validación del borrador y feedback de la respuesta de la API.

**Capa:** Backend/Frontend<br>
**Story Points:** 2<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** API Consorcios + UI Consorcios<br>
**Plazo estimado:** 13/11 al 18/11

**Criterios de aceptación**

- Se definen los esquemas de validación con Zod para creación y edición en `validators/consorcio.schema.ts`.
- `MockConsorcioRepository` implementa los métodos de persistencia en memoria (`save`, `update`, `delete`).
- `ConsorcioService` implementa las reglas de negocio para alta, edición y baja.
- El endpoint `POST /api/consorcios` valida el body, crea el objeto en el repositorio mock y responde `201 Created`.
- El endpoint `PUT/PATCH /api/consorcios/:id` valida el body, actualiza en el repositorio mock y responde `200 OK`.
- El endpoint `DELETE /api/consorcios/:id` da de baja en el repositorio mock y responde `200 OK`.
- Los formularios de S2 envían el alta y la edición a los endpoints correspondientes después de validar los campos; la acción de guardar y sus mensajes reflejan la respuesta real del backend mock.
- Ante un error de validación o de red se informa el problema y se conserva el borrador para corregirlo o reintentar. El éxito se confirma únicamente después de una respuesta exitosa de la API.
- Después de un alta o edición exitosa, las consultas posteriores de listado o detalle reflejan los cambios guardados en memoria.
- Ningún endpoint genera movimientos en la base de datos real.
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Homero Colombo.

---

### 🎫 CRUD Unidades

**Descripción:**
Implementar los esquemas de validación Zod (`src/validators/unidad-funcional.schema.ts`), los métodos de persistencia en memoria en `MockUnidadFuncionalRepository`, la lógica en `UnidadFuncionalService` y los endpoints `POST`, `PUT/PATCH` y `DELETE` en `UnidadFuncionalController` según la Guía de Arquitectura (`docs/arquitectura-backend.md`).

La tarjeta también incluye conectar los formularios creados en S2 a los endpoints de alta y edición, con validación del borrador y feedback de la respuesta de la API.

**Capa:** Backend/Frontend<br>
**Story Points:** 2<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** API Unidades + UI Unidades<br>
**Plazo estimado:** 13/11 al 18/11

**Criterios de aceptación**

- Se definen los esquemas de validación con Zod para creación y edición en `validators/unidad-funcional.schema.ts`.
- `MockUnidadFuncionalRepository` implementa los métodos de persistencia en memoria (`save`, `update`, `delete`).
- `UnidadFuncionalService` implementa las reglas de negocio para alta, edición y baja.
- El endpoint `POST /api/unidades` valida el body, crea el objeto en el repositorio mock y responde `201 Created`.
- El endpoint `PUT/PATCH /api/unidades/:id` valida el body, actualiza en el repositorio mock y responde `200 OK`.
- El endpoint `DELETE /api/unidades/:id` da de baja en el repositorio mock y responde `200 OK`.
- Los formularios de S2 envían el alta y la edición a los endpoints correspondientes después de validar los campos; la acción de guardar y sus mensajes reflejan la respuesta real del backend mock.
- Ante un error de validación o de red se informa el problema y se conserva el borrador para corregirlo o reintentar. El éxito se confirma únicamente después de una respuesta exitosa de la API.
- Después de un alta o edición exitosa, las consultas posteriores de listado o detalle reflejan los cambios guardados en memoria.
- Ningún endpoint genera movimientos en la base de datos real.
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 CRUD Residentes

**Descripción:**
Implementar los esquemas de validación Zod (`src/validators/residente.schema.ts`), los métodos de persistencia en memoria en `MockResidenteRepository`, la lógica en `ResidenteService` y los endpoints `POST`, `PUT/PATCH` y `DELETE` en `ResidenteController` según la Guía de Arquitectura (`docs/arquitectura-backend.md`).

La tarjeta también incluye conectar los formularios creados en S2 a los endpoints de alta y edición, con validación del borrador y feedback de la respuesta de la API.

**Capa:** Backend/Frontend<br>
**Story Points:** 2<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** API Residentes + UI Residentes<br>
**Plazo estimado:** 13/11 al 18/11

**Criterios de aceptación**

- Se definen los esquemas de validación con Zod para creación y edición en `validators/residente.schema.ts`.
- `MockResidenteRepository` implementa los métodos de persistencia en memoria (`save`, `update`, `delete`).
- `ResidenteService` implementa las reglas de negocio para alta, edición y baja.
- El endpoint `POST /api/residentes` valida el body, crea el objeto en el repositorio mock y responde `201 Created`.
- El endpoint `PUT/PATCH /api/residentes/:id` valida el body, actualiza en el repositorio mock y responde `200 OK`.
- El endpoint `DELETE /api/residentes/:id` da de baja en el repositorio mock y responde `200 OK`.
- Los formularios de S2 envían el alta y la edición a los endpoints correspondientes después de validar los campos; la acción de guardar y sus mensajes reflejan la respuesta real del backend mock.
- Ante un error de validación o de red se informa el problema y se conserva el borrador para corregirlo o reintentar. El éxito se confirma únicamente después de una respuesta exitosa de la API.
- Después de un alta o edición exitosa, las consultas posteriores de listado o detalle reflejan los cambios guardados en memoria.
- Ningún endpoint genera movimientos en la base de datos real.
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 CRUD Profesionales

**Descripción:**
Implementar los esquemas de validación Zod (`src/validators/profesional.schema.ts`), los métodos de persistencia en memoria en `MockProfesionalRepository`, la lógica en `ProfesionalService` y los endpoints `POST`, `PUT/PATCH` y `DELETE` en `ProfesionalController` según la Guía de Arquitectura (`docs/arquitectura-backend.md`).

La tarjeta también incluye conectar los formularios creados en S2 a los endpoints de alta y edición, con validación del borrador y feedback de la respuesta de la API.

**Capa:** Backend/Frontend<br>
**Story Points:** 2<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** API Profesionales + UI Profesionales<br>
**Plazo estimado:** 13/11 al 18/11

**Criterios de aceptación**

- Se definen los esquemas de validación con Zod para creación y edición en `validators/profesional.schema.ts`.
- `MockProfesionalRepository` implementa los métodos de persistencia en memoria (`save`, `update`, `delete`).
- `ProfesionalService` implementa las reglas de negocio para alta, edición y baja.
- El endpoint `POST /api/profesionales` valida el body, crea el objeto en el repositorio mock y responde `201 Created`.
- El endpoint `PUT/PATCH /api/profesionales/:id` valida el body, actualiza en el repositorio mock y responde `200 OK`.
- El endpoint `DELETE /api/profesionales/:id` da de baja en el repositorio mock y responde `200 OK`.
- Los formularios de S2 envían el alta y la edición a los endpoints correspondientes después de validar los campos; la acción de guardar y sus mensajes reflejan la respuesta real del backend mock.
- Ante un error de validación o de red se informa el problema y se conserva el borrador para corregirlo o reintentar. El éxito se confirma únicamente después de una respuesta exitosa de la API.
- Después de un alta o edición exitosa, las consultas posteriores de listado o detalle reflejan los cambios guardados en memoria.
- Ningún endpoint genera movimientos en la base de datos real.
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 CRUD Reclamos

**Descripción:**
Implementar los esquemas de validación Zod (`src/validators/reclamo.schema.ts`), los métodos de persistencia en memoria en `MockReclamoRepository`, la lógica en `ReclamoService` y los endpoints `POST`, `PATCH` y `DELETE` en `ReclamoController` según la Guía de Arquitectura (`docs/arquitectura-backend.md`).

La edición de Reclamos usa únicamente `PATCH`. El formulario puede enviar uno o todos los campos editables con el mismo endpoint, por lo que el alcance prescinde del reemplazo completo mediante `PUT`.

La tarjeta también incluye conectar los formularios creados en S2 a los endpoints de alta y edición, con validación del borrador y feedback de la respuesta de la API.

**Capa:** Backend/Frontend<br>
**Story Points:** 2<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** API Reclamos + UI Reclamos<br>
**Plazo estimado:** 13/11 al 18/11

**Criterios de aceptación**

- Se definen los esquemas de validación con Zod para creación y edición en `validators/reclamo.schema.ts`.
- `MockReclamoRepository` implementa los métodos de persistencia en memoria (`save`, `update`, `delete`).
- `ReclamoService` implementa las reglas de negocio para alta, edición y baja.
- El endpoint `POST /api/reclamos` valida el body, crea el objeto en el repositorio mock y responde `201 Created`.
- El endpoint `PATCH /api/reclamos/:id` valida que el cuerpo incluya al menos un campo editable, conserva los campos omitidos, actualiza en el repositorio mock y responde `200 OK`.
- Omitir `presupuesto_id` en `PATCH` conserva la asignación anterior. Enviar `null` la quita y enviar un ID positivo la cambia.
- El endpoint `DELETE /api/reclamos/:id` da de baja en el repositorio mock y responde `200 OK`.
- El listado permite confirmar o cancelar una baja. Si falla, informa el error y permite reintentar. Si se confirma en la API, actualiza los resultados.
- Los formularios de S2 envían el alta y la edición a los endpoints correspondientes después de validar los campos; la acción de guardar y sus mensajes reflejan la respuesta real del backend mock.
- Ante un error de validación o de red se informa el problema y se conserva el borrador para corregirlo o reintentar. El éxito se confirma únicamente después de una respuesta exitosa de la API.
- Después de un alta o edición exitosa, las consultas posteriores de listado o detalle reflejan los cambios guardados en memoria.
- Ningún endpoint genera movimientos en la base de datos real.
- Las respuestas respetan el formato HTTP unificado del proyecto (`successResponse` y `errorResponse` de `utils/http-response.ts`).
- La implementación fue revisada por Federico Heinrich.

---

## Sprint 4 — QA, Documentación y Entrega

---

### 🎫 QA Consorcios

**Descripción:**
Realizar las pruebas de navegabilidad, listado, filtros, paginado, detalle, respuestas mock CRUD e integración de la vertical completa de Consorcios.

**Capa:** QA<br>
**Story Points:** 2<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** Slice completa de Consorcios<br>
**Plazo estimado:** 24/11 al 27/11

**Criterios de aceptación**

- La navegación de punta a punta funciona sin enlaces rotos ni errores por consola.
- El listado, búsqueda, filtros y paginado funcionan correctamente con los endpoints mock.
- La vista de detalle muestra los datos correctos del registro seleccionado.
- Los formularios de alta y edición envían las peticiones y muestran la respuesta correctamente.
- Las peticiones HTTP son verificables en la pestaña Network del navegador apuntando al backend mock.
- La implementación fue revisada por Homero Colombo.

---

### 🎫 QA Unidades

**Descripción:**
Realizar las pruebas de navegabilidad, listado, filtros, paginado, detalle, respuestas mock CRUD e integración de la vertical completa de Unidades Funcionales.

**Capa:** QA<br>
**Story Points:** 2<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** Slice completa de Unidades<br>
**Plazo estimado:** 24/11 al 27/11

**Criterios de aceptación**

- La navegación de punta a punta funciona sin enlaces rotos ni errores por consola.
- El listado, búsqueda, filtros y paginado funcionan correctamente con los endpoints mock.
- La vista de detalle muestra los datos correctos del registro seleccionado.
- Los formularios de alta y edición envían las peticiones y muestran la respuesta correctamente.
- Las peticiones HTTP son verificables en la pestaña Network del navegador apuntando al backend mock.
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 QA Residentes

**Descripción:**
Realizar las pruebas de navegabilidad, listado, filtros, paginado, detalle, respuestas mock CRUD e integración de la vertical completa de Residentes.

**Capa:** QA<br>
**Story Points:** 2<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** Slice completa de Residentes<br>
**Plazo estimado:** 24/11 al 27/11

**Criterios de aceptación**

- La navegación de punta a punta funciona sin enlaces rotos ni errores por consola.
- El listado, búsqueda, filtros y paginado funcionan correctamente con los endpoints mock.
- La vista de detalle muestra los datos correctos del registro seleccionado.
- Los formularios de alta y edición envían las peticiones y muestran la respuesta correctamente.
- Las peticiones HTTP son verificables en la pestaña Network del navegador apuntando al backend mock.
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 QA Profesionales

**Descripción:**
Realizar las pruebas de navegabilidad, listado, filtros, paginado, detalle, respuestas mock CRUD e integración de la vertical completa de Profesionales.

**Capa:** QA<br>
**Story Points:** 2<br>
**Implementador:** Matías Oviedo<br>
**Revisor:** Nicolás Espulef<br>
**Prerrequisito:** Slice completa de Profesionales<br>
**Plazo estimado:** 24/11 al 27/11

**Criterios de aceptación**

- La navegación de punta a punta funciona sin enlaces rotos ni errores por consola.
- El listado, búsqueda, filtros y paginado funcionan correctamente con los endpoints mock.
- La vista de detalle muestra los datos correctos del registro seleccionado.
- Los formularios de alta y edición envían las peticiones y muestran la respuesta correctamente.
- Las peticiones HTTP son verificables en la pestaña Network del navegador apuntando al backend mock.
- La implementación fue revisada por Nicolás Espulef.

---

### 🎫 QA Reclamos

**Descripción:**
Realizar las pruebas de navegabilidad, listado, filtros, paginado, detalle, respuestas mock CRUD e integración de la vertical completa de Reclamos.

**Capa:** QA<br>
**Story Points:** 2<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** Slice completa de Reclamos<br>
**Plazo estimado:** 24/11 al 27/11

**Criterios de aceptación**

- La navegación de punta a punta funciona sin enlaces rotos ni errores por consola.
- El listado, búsqueda, filtros y paginado funcionan correctamente con los endpoints mock.
- La vista de detalle muestra los datos correctos del registro seleccionado.
- Los formularios de alta y edición envían las peticiones y muestran la respuesta correctamente.
- Las peticiones HTTP son verificables en la pestaña Network del navegador apuntando al backend mock.
- La implementación fue revisada por Federico Heinrich.

---

### 🎫 README

**Descripción:**
Documentar las instrucciones de instalación y ejecución del frontend y backend, y referenciar la arquitectura limpia y mock del proyecto según `docs/arquitectura-backend.md`.

**Capa:** Docs<br>
**Story Points:** 2<br>
**Implementador:** Federico Heinrich<br>
**Revisor:** Homero Colombo<br>
**Prerrequisito:** Deploy estable de Front y Back<br>
**Plazo estimado:** 27/11 al 29/11

**Criterios de aceptación**

- El README enlaza las convenciones de `CONTRIBUTING.md`: los módulos del backend y del frontend usan kebab-case, los archivos de componentes React usan PascalCase y los sufijos de responsabilidad se escriben en minúsculas.
- El README explica cómo instalar las dependencias del frontend y del backend.
- Los comandos de ejecución para desarrollo y producción están documentados.
- La arquitectura en capas (Clean Layered Architecture) y la capa mock del proyecto están explicadas y referenciadas a `docs/arquitectura-backend.md`.
- Las variables de entorno necesarias están documentadas con referencia al `.env.example`.
- La implementación fue revisada por Homero Colombo.

---

### 🎫 Auditoría Git/Tracking

**Descripción:**
Verificar las ramas, commits individuales, perfiles identificables y la trazabilidad completa en el tablero de tickets.

**Capa:** QA<br>
**Story Points:** 1<br>
**Implementador:** Homero Colombo<br>
**Revisor:** Martín Alcaraz<br>
**Prerrequisito:** Trabajo individual de todos los integrantes<br>
**Plazo estimado:** 27/11 al 29/11

**Criterios de aceptación**

- Los nombres de archivos respetan `CONTRIBUTING.md` y los renombrados que solo cambian mayúsculas están registrados en Git para funcionar también en Linux.
- Cada integrante tiene commits identificables con su perfil de Git.
- Las ramas individuales reflejan el trabajo de cada alumno.
- El historial de commits sigue la convención establecida.
- El tablero de tickets está actualizado con el estado real de cada tarea.
- La implementación fue revisada por Martín Alcaraz.

---

### 🎫 Postman

**Descripción:**
Crear y exportar la colección completa de Postman en formato JSON con las pruebas a todos los endpoints mock de las cinco entidades.

**Capa:** QA/Docs<br>
**Story Points:** 2<br>
**Implementador:** Martín Alcaraz<br>
**Revisor:** Matías Oviedo<br>
**Prerrequisito:** APIs terminadas<br>
**Plazo estimado:** 27/11 al 29/11

**Criterios de aceptación**

- La colección de Postman incluye todos los endpoints CRUD de las cinco entidades.
- Cada request tiene la URL, método HTTP, headers y body configurados correctamente.
- Las requests están organizadas por entidad en carpetas.
- El archivo JSON de la colección está exportado y disponible en el repositorio.
- La implementación fue revisada por Matías Oviedo.

---

### 🎫 Entrega final

**Descripción:**
Verificación final de deploy, tablero actualizado, variables `.env`/`.env.example`, Diagrama ER, evidencias y checklist completo de entrega.

**Capa:** QA/Docs<br>
**Story Points:** 2<br>
**Implementador:** Nicolás Espulef<br>
**Revisor:** Federico Heinrich<br>
**Prerrequisito:** Todo lo anterior<br>
**Plazo estimado:** 29/11 al 30/11

**Criterios de aceptación**

- El frontend y backend están desplegados y comunicándose correctamente.
- El tablero de tickets está actualizado con todas las tareas en estado final.
- Los archivos `.env` están ignorados y el `.env.example` está actualizado.
- El Diagrama ER está accesible y actualizado.
- La colección de Postman está incluida.
- El README está completo y actualizado.
- Las evidencias de trazabilidad individual están disponibles.
- La implementación fue revisada por Federico Heinrich.

---

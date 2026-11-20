# Planificación y Gestión del Proyecto — Civitas (MVP al 30/11)

---

## 1. Alcance y Definición del MVP

El objetivo para el **30 de Noviembre** es entregar un **prototipo navegable no funcional**, enfocado en validar la experiencia de usuario, las vistas y los contratos de datos definitivos de la API sin generar persistencia real en base de datos.

### Entidades y Responsables
Cada integrante tiene asignada una entidad vertical completa (Frontend + Backend + QA):

1. **Consorcios** → Federico Heinrich
2. **Unidades Funcionales** → Homero Colombo
3. **Residentes** → Martín Alcaraz
4. **Profesionales** → Matías Oviedo
5. **Reclamos** → Nicolás Espulef

---

### Componentes Incluidos en el MVP

#### A. Funcionalidad Global y Shell (Frontend)
* **Estructura base:** Header, Footer, Menú lateral, Perfil y Layout reutilizable de tablas/formularios.
* **Autenticación simulada:** Pantallas navegables de Login, Registro y Recuperación de contraseña (sin sesión criptográfica).
* **Vistas centrales:** Home, Accesos rápidos y Dashboard con tarjetas de estadísticas mock.
* **Identidad visual:** Logo oficial de Civitas aplicado en toda la interfaz.
* **Navegación:** Fluidez de punta a punta entre pantallas sin enlaces rotos.

#### B. Vertical Slices por Entidad (Frontend + Backend)
Cada integrante implementa para su entidad:
* **Frontend:**
  * Tabla/listado con consumo real de la API mock.
  * Controles de búsqueda, filtrado y paginación sincronizados con los parámetros del endpoint.
  * Vista de detalle del registro (`GET /:id`).
  * Formularios de alta y edición navegables y validados en S2: alta con campos vacíos y edición precargada mediante `GET /:id`, con un aviso visible de que el guardado está pendiente.
  * Conexión del guardado a `POST` y `PUT/PATCH` en S3, con feedback visual de éxito o error y cambios conservados en memoria por el backend.
* **Backend:**
  * Implementación bajo **Clean Layered Architecture** ([guía completa en docs/arquitectura-backend.md](arquitectura-backend.md)).
  * Capas: Modelo de Dominio (`models/`), Repositorio Mock (`repositories/`), Servicio (`services/`), Controlador (`controllers/`), Rutas (`routes/`) y Validadores Zod (`validators/`).
  * Endpoints de lectura (S1): `GET` listado paginado/filtrado y `GET /:id` individual.
  * Endpoints de escritura (S3): `POST` (201 Created), `PUT/PATCH` (200 OK) y `DELETE` (200 OK) gestionados en memoria por el repositorio mock.

#### C. Infraestructura y Entregables Formales
* **Control de versiones:** Ramas `main` (producción), `develop` (desarrollo) y ramas individuales con commits trazables.
* **Configuración:** `.env` ignorado en Git, `.env.example` documentado por entorno y acceso a la API mediante `/api` y proxy. CORS se conserva por ahora; retirarlo no es requisito de cierre.
* **Despliegue:** Frontend en Vercel y backend en Render, comunicados mediante el reenvío de `/api`. La regla de Vercel y su comprobación pública quedan pendientes de Deploy Frontend.
* **Modelado:** Diagrama Entidad-Relación (acotado a las 5 entidades y Usuarios) que fija los atributos exactos de los JSON mock.
* **Calidad y Entrega:** Linter configurado, Colección de Postman exportada en JSON, README técnico completo y Tablero de tickets actualizado.

---

### Backlog de Fase 2 (Post-30/11)

Quedan expresamente diferidos para la etapa posterior a la entrega del prototipo:
* **Persistencia y ORM:** Conexión activa a PostgreSQL / Supabase y ejecución de migraciones Prisma en producción.
* **Módulos Financieros y Complejos:** Liquidación de expensas, conciliación bancaria, pasarelas de pago, morosidad automatizada y presupuestos.
* **Gestión Operativa:** Notificaciones push/email reales, reserva de espacios comunes, actas/encuestas y órdenes de trabajo.
* **Seguridad y Archivos:** Autenticación criptográfica (JWT / bcrypt), repositorio documental de archivos y exportación a PDF/Excel.

---

## 2. Backlog Detallado por Sprint

### Reglas Operativas y Metodología
1. **Co-autoría técnica en S1:** Martín y Matías desarrollan en dupla el `Diagrama ER` (4 SP), bajo la revisión de Homero. La `Mock API` (3 SP) queda a cargo de Matías.
2. **Desarrollo en paralelo de Frontend:** Al finalizar las bases del backend, los integrantes libres avanzan de inmediato con el `Shell Frontend`, `Autenticación mock` y `Deploy Frontend`.
3. **Fechas tope unificadas:** Cada bloque de entidades comparte una misma fecha límite para todos los alumnos, ya que el trabajo en ramas de Git es independiente.
4. **Ciclo cerrado de revisión (Code Review):** Se mantiene la cadena circular de revisión de código:  
   `Federico → Homero → Martín → Matías → Nicolás → Federico`. El revisor no computa Story Points adicionales.

**Escala de Story Points:** 1 SP (muy acotada), 2 SP (sencilla), 3 SP (media), 4 SP (compleja) y 5 SP (compleja/central).

---

### Sprint 1 — Fundamentos, Diseño ER y Contratos GET Mock
**08/10 → 29/10**

| Sprint | Feature | Descripción | Capa | Puntos | Implementador | Revisor | Prerrequisito | Plazo (Estado) |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| S1 | Git/Tracking inicial | Crear `main`, `develop`, commits convencionales y trazabilidad | QA/Docs | 2 | Homero | Martín | — | 08/10 (✅ Listo) |
| S1 | Servidor Express | Configuración inicial del backend, dependencias y estructura | Backend | 3 | Federico | Homero | — | 09/10 (✅ Listo) |
| S1 | Respuestas HTTP | Estandarizar respuestas 2xx/4xx/5xx y estructura de rutas | Backend | 3 | Homero | Martín | Servidor Express | 10/10 (✅ Listo) |
| S1 | Configuración backend | Variables de entorno, puertos, linter, .env.example y documentación de `/api` con proxy; CORS se conserva | Backend | 3 | Federico | Matías | Servidor Express | 12/10 (🔄 En curso: documentación actualizada; verificación y revisión pendientes) |
| S1 | Deploy backend | Publicación en Render, URL pública y salud en `/api/health`; destino del proxy del frontend documentado | Backend | 3 | Federico | Nicolás | Configuración backend | 14/10 (Sin verificación pública registrada) |
| S1 | Diagrama ER | Diseño de las 5 entidades, relaciones y atributos JSON | Backend | 4 | Martín / Matías | Homero | Entidades propuestas | 26/10 (✅ Listo) |
| S1 | Mock API | Fixtures JSON y helper de paginación/búsqueda en memoria (`utils/mock-pagination.ts`) | Backend | 3 | Matías | Homero | Diagrama ER | 26/10 (✅ Listo) |
| S1 | API Consorcios | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes) para GET listado + GET por ID | Backend | 3 | Federico | Homero | Mock API + ER | 29/10 (✅ Listo) |
| S1 | API Unidades | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes) para GET listado + GET por ID | Backend | 3 | Homero | Martín | Mock API + ER | 29/10 (✅ Listo) |
| S1 | API Residentes | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes) para GET listado + GET por ID | Backend | 3 | Martín | Matías | Mock API + ER | 29/10 (✅ Listo) |
| S1 | API Profesionales | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes) para GET listado + GET por ID | Backend | 3 | Matías | Nicolás | Mock API + ER | 29/10 (✅ Listo) |
| S1 | API Reclamos | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes) para GET listado + GET por ID | Backend | 3 | Nicolás | Federico | Mock API + ER | 29/10 (✅ Listo) |
| S1 | Diseño del logo de Civitas | Diseñar el logo y definir la identidad visual inicial del proyecto | Diseño | 1 | Martín | Matías | Definición de identidad visual | 29/10 (🔄 En curso) |

*Resultado de S1:* Diagrama ER definido, backend desplegado y cuatro entidades respondiendo consultas `GET` paginadas y filtradas en memoria; 

---

### Sprint 2 — Frontend Navegable e Integración de Vistas
**21/10 → 12/11**

Las tarjetas de UI de este sprint consumen los endpoints de lectura para listados, filtros, paginación, detalle y precarga de edición. Los formularios permiten completar, validar y cancelar un borrador; informan que el guardado está pendiente y no envían peticiones de escritura ni muestran una creación o modificación exitosa. La conexión de esas acciones a la API corresponde a S3.

| Sprint | Feature | Descripción | Capa | Puntos | Implementador | Revisor | Prerrequisito | Plazo (Modalidad) |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| S2 | Shell Frontend | Header, footer, menú, perfil, ruteo y layout base reutilizable | Frontend | 3 | Homero | Federico | — (Paralelo a ER) | 25/10 Adelanto (✅ Listo) |
| S2 | Autenticación mock | Pantallas navegables de Login, registro, recuperación y perfil | Frontend | 3 | Homero | Martín | Shell Frontend | 28/10 Adelanto (✅ Listo) |
| S2 | Home/Dashboard | Home, accesos rápidos y dashboard de estadísticas mock | Frontend | 3 | Martín | Matías | Shell Frontend | 30/10 (🔄 En curso) |
| S2 | Integración Front/Back | Cliente HTTP con base `/api`, proxy de Vite mediante `API_PROXY_TARGET`, Nginx en Docker y reenvío previsto de Vercel documentado | Frontend | 3 | Matías | Nicolás | Shell + API S1 | 30/10 (✅ Listo) |
| S2 | Deploy Frontend | Publicación en Vercel, linter y configuración y prueba del reenvío de `/api` hacia Render | Frontend | 3 | Nicolás | Federico | Integración Front/Back | 31/10 (Reenvío y comprobación pública pendientes) |
| S2 | UI Consorcios | Lecturas GET, listado, búsqueda, paginado, detalle y formularios validados sin guardado | Frontend | 5 | Federico | Homero | API Consorcios + Shell | 12/11 (🔄 En curso) |
| S2 | UI Unidades | Lecturas GET, listado, búsqueda, paginado, detalle y formularios validados sin guardado | Frontend | 5 | Homero | Martín | API Unidades + Shell | 12/11 (✅ Listo) |
| S2 | UI Residentes | Lecturas GET, listado, búsqueda, paginado, detalle y formularios validados sin guardado | Frontend | 5 | Martín | Matías | API Residentes + Shell | 12/11 (🔄 En curso) |
| S2 | UI Profesionales | Lecturas GET, listado, búsqueda, paginado, detalle y formularios validados sin guardado | Frontend | 5 | Matías | Nicolás | API Profesionales + Shell | 12/11 (Tope común) |
| S2 | UI Reclamos | Lecturas GET, listado, búsqueda, paginado, detalle y formularios validados sin guardado | Frontend | 5 | Nicolás | Federico | API Reclamos + Shell | 12/11 (Tope común) |

*Resultado de S2:* Frontend navegable de punta a punta, con las verticales implementadas consultando la API mock de lectura y formularios de alta y edición validados. La vertical de Reclamos queda condicionada a la finalización de su API; el guardado se informa como pendiente y queda reservado para S3.

---

### Sprint 3 — CRUD Simulado e Integración del Guardado
**13/11 → 23/11** *(Incluye margen para exámenes parciales del 18/11 al 23/11)*

Cada tarjeta CRUD incluye los endpoints `POST`, `PUT/PATCH` y `DELETE` en memoria y la conexión de los formularios creados en S2 a las operaciones de alta y edición. El mismo responsable de la vertical implementa ambos lados de esa integración. Los formularios muestran los errores de la API o confirman el éxito únicamente después de recibir una respuesta exitosa; los cambios deben verse en las consultas posteriores de listado o detalle.

| Sprint | Feature | Descripción | Capa | Puntos | Implementador | Revisor | Prerrequisito | Plazo |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| S3 | CRUD Consorcios | CRUD en memoria con validadores Zod y conexión de los formularios de S2 | Backend/Frontend | 2 | Federico | Homero | API + UI Consorcios | 18/11 (🔄 En curso) |
| S3 | CRUD Unidades | CRUD en memoria con validadores Zod y conexión de los formularios de S2 | Backend/Frontend | 2 | Homero | Martín | API + UI Unidades | 18/11 (✅ Listo) |
| S3 | CRUD Residentes | CRUD en memoria con validadores Zod y conexión de los formularios de S2 | Backend/Frontend | 2 | Martín | Matías | API + UI Residentes | 18/11 (🔄 En curso: backend listo; frontend pendiente) |
| S3 | CRUD Profesionales | CRUD en memoria con validadores Zod y conexión de los formularios de S2 | Backend/Frontend | 2 | Matías | Nicolás | API + UI Profesionales | 18/11 (Tope común) |
| S3 | CRUD Reclamos | CRUD en memoria con validadores Zod y conexión de los formularios de S2 | Backend/Frontend | 2 | Nicolás | Federico | API + UI Reclamos | 18/11 (🔄 En curso) |

Al 19/11, CRUD Residentes tiene implementados los endpoints en memoria, pero `/residentes` todavía muestra una pantalla temporal. La tarjeta sigue en curso hasta que estén conectados los formularios de alta y edición y cumplan los criterios de [CRUD Residentes](tarjetas-trello.md#-crud-residentes).

*Resultado de S3:* Las 5 entidades cuentan con endpoints CRUD simulados en memoria y sus formularios de alta y edición envían los datos, muestran los errores o confirman el guardado y permiten consultar los cambios. El desarrollo queda completo antes del período de parciales.

---

### Sprint 4 — QA, Documentación y Entrega (Feature Freeze)
**24/11 → 30/11**

| Sprint | Feature | Descripción | Capa | Puntos | Implementador | Revisor | Prerrequisito | Plazo |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| S4 | QA Consorcios | Pruebas de integración, navegación, paginado y formularios de la vertical | QA | 2 | Federico | Homero | Slice completa | 27/11 (Tope común) |
| S4 | QA Unidades | Pruebas de integración, navegación, paginado y formularios de la vertical | QA | 2 | Homero | Martín | Slice completa | 27/11 (Tope común) |
| S4 | QA Residentes | Pruebas de integración, navegación, paginado y formularios de la vertical | QA | 2 | Martín | Matías | Slice completa | 27/11 (Tope común) |
| S4 | QA Profesionales | Pruebas de integración, navegación, paginado y formularios de la vertical | QA | 2 | Matías | Nicolás | Slice completa | 27/11 (Tope común) |
| S4 | QA Reclamos | Pruebas de integración, navegación, paginado y formularios de la vertical | QA | 2 | Nicolás | Federico | Slice completa | 27/11 (Tope común) |
| S4 | README | Documentación de instalación, ejecución y arquitectura limpia del backend | Docs | 2 | Federico | Homero | Deploy estable | 29/11 |
| S4 | Auditoría Git | Verificación de ramas, commits convencionales y trazabilidad individual | QA | 1 | Homero | Martín | Trabajo individual | 29/11 |
| S4 | Postman | Colección exportada en JSON cubriendo todos los endpoints mock de la API | QA/Docs | 2 | Martín | Matías | APIs terminadas | 29/11 (🔄 En curso) |
| S4 | Entrega final | Verificación integral de despliegue, `.env`, Diagrama ER y checklist final | QA/Docs | 2 | Nicolás | Federico | Todo lo anterior | 30/11 |

*Resultado de S4:* Prototipo listo para la entrega del 30/11, con las 5 verticales verificadas, frontend y backend desplegados y comunicados, documentación y Diagrama ER actualizados, colección de Postman exportada y configuración de entorno documentada. El tablero, la trazabilidad individual y el checklist de entrega quedan completos y revisados.

---

## 3. Auditoría de Balance y Equidad de Carga

### Distribución planificada de Puntos por Integrante (104 SP Totales)
*Nota sobre reparto:* El `Diagrama ER` (4 SP) se reparte en partes iguales entre Martín y Matías, por lo que cada uno recibe 2 SP. La `Mock API` (3 SP) corresponde íntegramente a Matías. Las tareas `Backend/Frontend` de 2 SP se distribuyen en partes iguales entre ambas capas.

Los SP listos contabilizan tarjetas completas. Los avances parciales, como el backend de CRUD Residentes, se reflejan en su estado y no se suman hasta completar la tarjeta.

La tabla siguiente conserva el registro histórico del 19/11. El 20/11 se actualizaron la documentación y los criterios de configuración y despliegue; Configuración backend y Deploy backend siguen pendientes de verificación o revisión según el backlog. Este cambio documental no acredita nuevas pruebas, despliegues ni cierres en Trello.

| Integrante | Backend | Frontend | QA/Docs | Diseño | Total | Estado registrado al 19/11 |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Federico Heinrich** | 13 | 6 | 4 | 0 | **23 SP** | **12 SP listos** (`Servidor Express`, `Configuración backend`, `Deploy backend`, `API Consorcios`) |
| **Homero Colombo** | 7 | 12 | 5 | 0 | **24 SP** | **21 SP listos** (`Git`, `Respuestas HTTP`, `API Unidades`, `Shell Frontend`, `Autenticación mock`, `UI Unidades`, `CRUD Unidades`) |
| **Martín Alcaraz** | 6 | 9 | 4 | 1 | **20 SP** | **5 SP listos** (`Diagrama ER`, `API Residentes`); `CRUD Residentes` en curso |
| **Matías Oviedo** | 9 | 9 | 2 | 0 | **20 SP** | **11 SP listos** (`Diagrama ER`, `Mock API`, `API Profesionales`, `Integración Front/Back`) |
| **Nicolás Espulef** | 4 | 9 | 4 | 0 | **17 SP** | **3 SP listos** (`API Reclamos`) |
| **TOTAL** | **39** | **45** | **19** | **1** | **104 SP** | **52 SP listos / 52 SP pendientes o sin confirmar** |

### Métricas de Control
* **Diferencia de carga planificada entre integrantes:** 7 SP (41,2% de diferencia entre la mayor y la menor carga; supera el límite permitido del 10% → **⚠️ Revisar**).
* **Distribución promedio:** 37,5% Backend / 43,3% Frontend / 18,3% QA y Documentación / 1% Diseño.
* **Trazabilidad:** Cada alumno es responsable y evaluable por su propia vertical slice más una tarea transversal de infraestructura o documentación.

---

## 4. Criterios de Cierre y Definición de Terminado (DoD)

### Política de Feature Freeze (24/11 al 30/11)
A partir del **24 de Noviembre queda bloqueado el ingreso de nuevas funcionalidades**. El equipo se enfoca exclusivamente en:
1. Validar que la navegación entre vistas sea fluida y sin errores de consola.
2. Confirmar que el frontend consuma efectivamente los endpoints de la API desplegada (y no datos hardcodeados en los componentes).
3. Verificar desde la URL pública de Vercel que `/api` llega a Render y que las consultas y escrituras funcionan mediante el proxy.
4. Auditar la trazabilidad individual de commits y ramas en Git.
5. Exportar la colección de Postman y verificar el instructivo del README.

### Definición de "Done" para una Vertical Slice
Una entidad se considera **finalizada** únicamente cuando cumple:
* **Backend:** Endpoints `GET` (paginado y por ID) y `POST`/`PUT`/`DELETE` operativos, implementados con la arquitectura en capas y validados con Zod, respondiendo según los contratos definidos en el Diagrama ER.
* **Frontend:** Vista de listado conectada a la API con paginación/filtros funcionales, navegación fluida a la vista de detalle y formularios de alta/edición que envían datos y muestran feedback visual.
* **QA:** Peticiones HTTP verificables en la pestaña *Network* del navegador, sin enlaces rotos ni inconsistencias de interfaz.

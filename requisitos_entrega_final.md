# Requisitos Obligatorios - Entrega Final

## 1. Arquitectura y funcionamiento general

- [ ] **Conexión Frontend-Backend:** El frontend debe operar conectado al backend y realizar todas sus peticiones a través de este medio.
- [ ] **Persistencia y seguridad en Backend:** El backend debe leer y escribir en la base de datos e implementar validaciones de seguridad a nivel de acceso mediante JWT y control de roles de usuario.

## 2. Git y manejo de ramas

- [ ] **Estructura de ramas:** Utilizar `main` para el entorno de producción y utilizar Git Flow con ramas por funcionalidad.
- [ ] **Identificación de perfiles:** Cada alumno debe configurar su perfil de Git con su nombre verdadero (el nick/usuario no se toma como referencia válida).

## 3. Requerimientos globales

### Frontend

- [ ] Inicio de sesión (Login) validado mediante Google ReCaptcha.
- [ ] Registro de usuarios con Google ReCaptcha y envío de correo con enlace de verificación.
- [ ] Recuperación de contraseña mediante el envío de un correo con un enlace para restablecerla.
- [ ] Rutas protegidas según el rol del usuario (Admin, Encargado, Consejo, Residente, Profesional, etc.).
- [ ] Despliegue (deploy) de la aplicación.

### Backend

- [ ] Control de acceso implementado con JWT.
- [ ] Migración de la base de datos (para no comenzar con una base en blanco).
- [ ] Protección de roles mediante JWT.
- [ ] Despliegue (deploy) del servidor.

## 4. Requerimientos individuales por alumno

- [ ] **Integración exclusiva con Backend:** Las tablas desarrolladas en el prototipo funcional por cada alumno deben estar conectadas al backend y operar únicamente por este medio.
- [ ] **Operaciones CRUD:** Implementar operaciones CRUD sobre cada registro de la tabla asignada.
- [ ] **Búsquedas con Debounce:** Ejecutar las búsquedas desde el backend contemplando un _debounce_ aproximado de 300 ms para evitar múltiples consultas a la base de datos.
- [ ] **Exportación de listados:** Cada tabla debe permitir exportar el listado en formato **PDF** y **XLSX/CSV**, tanto de la totalidad de los registros como de los resultados filtrados por el usuario (ej. búsqueda).
- [ ] **Testing:** Incluir pruebas de componentes o pruebas E2E sobre la entidad o pantalla asociada al alumno.

## 5. Deploy y estadísticas

- [ ] **Despliegue productivo y ejecución local:** Frontend y backend deben estar desplegados desde la rama `main` para validar el entorno productivo, y el proyecto también debe poder probarse de forma local en esa misma rama.
- [ ] **Gráfico estadístico:** Incluir en el _home_ del frontend un gráfico estadístico con información relevante de acuerdo a la naturaleza del proyecto.

## 6. Entregables obligatorios

- [ ] **Repositorio documentado:** `Readme.md` con los pasos necesarios para levantarlo localmente.
- [ ] **Variables de entorno:** Proveer las variables de entorno para pruebas locales en front y back. El archivo `.env` debe estar ignorado en el repositorio y reemplazarse por un `.env.example`.
- [ ] **Credenciales de prueba:** Entregar usuarios del sistema (usuario/contraseña).
- [ ] **Colección de Postman:** Exportar el archivo en formato `.json`.
- [ ] **Diagrama Entidad-Relación (DER):** En formato imagen o PDF.
- [ ] **Tablero de tickets:** Brindar acceso al tablero utilizado (Trello, Jira, etc.).

## 7. Plazos, defensa y condiciones de aprobación

- [ ] **Fecha límite:** Entregar antes del **08/02/2027** para aprobación directa (entregas posteriores requieren solicitar fecha de final para pasar la nota).
- [ ] **Plazo de corrección:** Considerar un mínimo de 72 horas hábiles tras la entrega antes de poder solicitar fecha de defensa.
- [ ] **Defensa grupal obligatoria:** Todos los integrantes deben defender el proyecto sin importar su estado de equivalencias.
- [ ] **Modalidad de defensa:** Presencial en el aula 1 de 11 de Abril 461 (UTN-FRBB), con una duración aproximada de 30 a 45 minutos por grupo (demo funcional, resumen de funcionalidades, metodología y oportunidades de mejora). En casos justificados se permite conexión vía Zoom o Meet.
- [ ] **Evaluación individual:** Cada integrante debe cumplir con los 6 ejes evaluados:
  1. Validaciones en Git.
  2. Requerimientos globales.
  3. Requerimientos por alumno.
  4. Estadísticas.
  5. Deploy.
  6. Defensa del proyecto.

# Documentación del Modelo de Base de Datos - Civitas

Este documento detalla la estructura relacional, reglas de negocio, diccionario de datos y scripts de creación (DDL) para el prototipo **Civitas**.

El diseño se encuentra en **Tercera Forma Normal (3FN)** y contempla un núcleo operativo de 5 entidades fundamentales junto con módulos de extensión para la licitación de presupuestos y administración consorcial.

---

## 1. Módulos y Arquitectura del Dominio

El sistema se divide en tres capas principales:

1. **Dominio Principal (Core):**
   * `PERSONAS`: Superclase abstracta de actores en el sistema.
   * `RESIDENTES` & `PROFESIONALES`: Subclases que heredan de `PERSONAS`.
   * `CONSORCIOS`: Entidades edilicias gestionadas.
   * `UNIDADES_FUNCIONALES`: Departamentos o locales dentro de un consorcio.
   * `RECLAMOS`: Incidencias reportadas por las unidades funcionales.

2. **Módulo de Licitación / Cotizaciones (Extensión):**
   * `PRESUPUESTOS`: Propuestas técnicas y económicas cargadas por los profesionales para competir en la resolución de reclamos de mantenimiento o infraestructura.

3. **Módulo de Gobierno / Gestión (Extensión):**
   * `ADMINISTRADORES`: Subclase de `PERSONAS` que representa a los administradores consorciales.
   * `ADMINISTRACION_CONSORCIOS`: Tabla intermedia para la gestión histórica de consorcios.

---

## 2. Diccionario de Datos

### Tabla: `PERSONAS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único de la persona. |
| `nombre` | VARCHAR(100) | NOT NULL | Nombre(s) de la persona. |
| `apellido` | VARCHAR(100) | NOT NULL | Apellido(s) de la persona. |
| `dni` | VARCHAR(20) | UNIQUE, NOT NULL | Documento Nacional de Identidad. |
| `email` | VARCHAR(150) | UNIQUE, NOT NULL | Correo electrónico de contacto. |
| `telefono` | VARCHAR(30) | NULL | Número de contacto. |

---

### Tabla: `RESIDENTES` *(Hereda de PERSONAS)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `persona_id` | INT | PK, FK (`PERSONAS.id`) | Identificador de la persona. |

---

### Tabla: `PROFESIONALES` *(Hereda de PERSONAS)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `persona_id` | INT | PK, FK (`PERSONAS.id`) | Identificador de la persona. |
| `especialidad` | VARCHAR(100) | NOT NULL | Rubro (Ej: Plomería, Electricidad, Gas). |
| `matricula` | VARCHAR(50) | NULL | Número de matrícula profesional. |

---

### Tabla: `ADMINISTRADORES` *(Hereda de PERSONAS)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `persona_id` | INT | PK, FK (`PERSONAS.id`) | Identificador de la persona. |
| `matricula_admin`| VARCHAR(50) | NULL | Matrícula del administrador. |
| `cuit` | VARCHAR(20) | UNIQUE, NOT NULL | Clave Única de Identificación Tributaria. |

---

### Tabla: `CONSORCIOS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único del consorcio. |
| `nombre` | VARCHAR(100) | NOT NULL | Nombre comercial del consorcio/edificio. |
| `calle` | VARCHAR(100) | NOT NULL | Nombre de la calle. |
| `numero` | VARCHAR(20) | NOT NULL | Numeración catastral. |
| `ciudad` | VARCHAR(100) | NOT NULL | Localidad / Ciudad. |

---

### Tabla: `UNIDADES_FUNCIONALES`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único de la UF. |
| `piso_depto` | VARCHAR(20) | NOT NULL | Nivel y departamento (Ej: 4° B). |
| `consorcio_id` | INT | FK (`CONSORCIOS.id`), NOT NULL | Consorcio al que pertenece. |

---

### Tabla: `RESIDENTES_UNIDADES` *(Relación N:M Habita / Posee)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `residente_id` | INT | PK, FK (`RESIDENTES.persona_id`) | ID del residente. |
| `unidad_funcional_id` | INT | PK, FK (`UNIDADES_FUNCIONALES.id`) | ID de la unidad funcional. |
| `tipo_residente` | ENUM | NOT NULL | Valida condición: 'Propietario' o 'Inquilino'. |

---

### Tabla: `ADMINISTRACION_CONSORCIOS` *(Relación N:M Administra)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `administrador_id` | INT | PK, FK (`ADMINISTRADORES.persona_id`) | ID del administrador. |
| `consorcio_id` | INT | PK, FK (`CONSORCIOS.id`) | ID del consorcio. |
| `fecha_inicio` | DATE | PK, NOT NULL | Fecha de inicio del mandato. |
| `estado` | ENUM | NOT NULL, DEFAULT 'Activo' | Estado del vínculo: 'Activo' o 'Inactivo'. |

---

### Tabla: `RECLAMOS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único del reclamo. |
| `titulo` | VARCHAR(150) | NOT NULL | Breve resumen del problema. |
| `descripcion` | TEXT | NOT NULL | Detalle del reclamo técnico o de convivencia. |
| `tipo_reclamo` | ENUM | NOT NULL, DEFAULT 'Mantenimiento' | Clasificación: 'Mantenimiento' o 'Convivencia'. |
| `estado` | ENUM | NOT NULL, DEFAULT 'Abierto' | 'Abierto', 'En Licitacion', 'Adjudicado', 'En Tramite Admin', 'Resuelto', 'Cancelado'. |
| `fecha_creacion` | DATETIME | NOT NULL | Timestamp de apertura del ticket. |
| `consorcio_id` | INT | FK (`CONSORCIOS.id`), NOT NULL | Consorcio al que pertenece el reclamo (Relación `<Gestiona reclamo>`). |
| `unidad_funcional_id` | INT | FK (`UNIDADES_FUNCIONALES.id`), NOT NULL | Unidad que reporta el reclamo. |
| `presupuesto_ganador_id` | INT | FK (`PRESUPUESTOS.id`), NULL | Presupuesto adjudicado (opcional/NULL en reclamos de convivencia). |

---

### Tabla: `PRESUPUESTOS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único de la propuesta. |
| `monto` | DECIMAL(12,2)| NOT NULL | Costo total cotizado. |
| `plazo_dias` | INT | NOT NULL | Días estimados de ejecución. |
| `detalle` | TEXT | NOT NULL | Especificaciones técnicas del trabajo. |
| `estado` | ENUM | NOT NULL, DEFAULT 'Pendiente' | 'Pendiente', 'Aceptado', 'Rechazado'. |
| `fecha_emision` | DATETIME | NOT NULL | Fecha de carga del presupuesto. |
| `reclamo_id` | INT | FK (`RECLAMOS.id`), NOT NULL | Reclamo sobre el que cotiza. |
| `profesional_id` | INT | FK (`PROFESIONALES.persona_id`), NOT NULL | Profesional que oferta. |

---

## 3. Reglas de Negocio e Integridad

### Tipología de Reclamos y Flujos:
* **Reclamos de Mantenimiento/Infraestructura:**
  * Al crear el ticket, `RECLAMO.estado = 'Abierto'`.
  * Al recibir el primer presupuesto, evoluciona a `'En Licitacion'`.
  * Al seleccionar la propuesta vencedora, `RECLAMO.presupuesto_ganador_id` se actualiza con el ID de la propuesta, `PRESUPUESTO.estado` pasa a `'Aceptado'`, y el reclamo pasa a `'Adjudicado'`.
* **Reclamos de Convivencia (Ruidos molestos, basura, espacios comunes, etc.):**
  * No intervienen profesionales ni presupuestos (`presupuesto_ganador_id` permanece en `NULL` y no recibe registros en `PRESUPUESTOS`).
  * Pasan directamente a gestión por parte de la administración con estados como `'En Tramite Admin'` hasta su resolución.

### Vinculación de Gestión Consorcial (`CONSORCIO` $\leftrightarrow$ `RECLAMO`):
* La relación `<Gestiona reclamo>` conecta directamente `CONSORCIO` con `RECLAMO` mediante la clave foránea `consorcio_id`.
* De esta manera, el Administrador gestiona los reclamos a través del Consorcio que administra (evitando redundancias e inconsistencias directas en la tabla `RECLAMOS` que violen la 3FN).

### Herencia de Personas:
* `RESIDENTE`, `PROFESIONAL` y `ADMINISTRADOR` comparten la `id` de `PERSONAS` como Clave Primaria y Clave Foránea simultáneamente. Esto previene duplicación de datos de contacto y cumple con la 3FN.

### Mapeo Residente vs. Unidad Funcional:
* Un residente puede registrar $N$ unidades funcionales (ej.: dueño de múltiples departamentos), y una unidad funcional puede albergar $M$ residentes registrados, guardando el rol (Propietario / Inquilino) de cada relación en `RESIDENTES_UNIDADES`.

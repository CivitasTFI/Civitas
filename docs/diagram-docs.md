# Documentación del Modelo de Base de Datos - Civitas

Este documento detalla la estructura relacional, reglas de negocio y diccionario de datos para el prototipo **Civitas**, alineado con el diagrama entidad-relación (`diagrama-base-datos-civitas.jpg`).

El diseño se encuentra en **Tercera Forma Normal (3FN)** y contempla el núcleo operativo junto con los módulos de licitación de presupuestos, gobierno consorcial y credenciales de acceso.

---

## 1. Módulos y Arquitectura del Dominio

1. **Dominio Principal (Core):**
   * `PERSONAS`: Superclase de actores en el sistema.
   * `RESIDENTES`, `PROFESIONALES`, `ADMINISTRADORES` y `USUARIOS`: Subclases que heredan la clave primaria de `PERSONAS` (jerarquía solapada `O`).
   * `CONSORCIOS`: Entidades edilicias gestionadas.
   * `UNIDADES_FUNCIONALES`: Departamentos o locales dentro de un consorcio.
   * `RECLAMOS`: Incidencias asociadas obligatoriamente a un consorcio y opcionalmente a una unidad funcional.

2. **Módulo de Licitación / Cotizaciones:**
   * `PRESUPUESTOS`: Propuestas técnicas y económicas cargadas por los profesionales para competir en la resolución de reclamos de mantenimiento o infraestructura.

3. **Módulo de Gobierno / Gestión:**
   * `ADMINISTRACION_CONSORCIOS`: Tabla intermedia para la gestión histórica `N:M` entre administradores y consorcios.

---

## 2. Diccionario de Datos

### Tabla: `PERSONAS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único de la persona. |
| `nombre` | VARCHAR(100) | NOT NULL | Nombre(s) de la persona. |
| `apellido` | VARCHAR(100) | NOT NULL | Apellido(s) de la persona. |
| `dni` | VARCHAR(20) | UNIQUE, NOT NULL | Documento Nacional de Identidad (almacenado como texto). |
| `email` | VARCHAR(150) | UNIQUE, NOT NULL | Correo electrónico de contacto. |
| `telefono` | VARCHAR(30) | NULL | Número de contacto opcional. |

---

### Tabla: `USUARIOS` *(Hereda de PERSONAS — Alcance estructural)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `persona_id` | INT | PK, FK (`PERSONAS.id`) | Identificador de la persona asociada a la cuenta. |
| `username` | VARCHAR(80) | UNIQUE, NOT NULL | Nombre de usuario o identificador de acceso. |
| `password_hash` | VARCHAR(255) | NOT NULL | Hash de contraseña almacenada. |
| `rol` | ENUM | NOT NULL | Rol de acceso: `'Admin'`, `'Residente'`, `'Profesional'`. |
| `activo` | BOOLEAN | NOT NULL, DEFAULT TRUE | Estado de habilitación de la cuenta. |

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
| `matricula` | VARCHAR(50) | NULL | Número de matrícula profesional (texto, admite nulo). |

---

### Tabla: `ADMINISTRADORES` *(Hereda de PERSONAS)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `persona_id` | INT | PK, FK (`PERSONAS.id`) | Identificador de la persona. |
| `matricula_admin` | VARCHAR(50) | NULL | Matrícula del administrador (texto, admite nulo). |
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
| `piso_dpto` | VARCHAR(20) | NOT NULL | Nivel y departamento (Ej: `4° B`). |
| `consorcio_id` | INT | FK (`CONSORCIOS.id`), NOT NULL | Consorcio al que pertenece. |

---

### Tabla: `RESIDENTES_UNIDADES` *(Relación N:M Habita / Posee)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `residente_id` | INT | PK, FK (`RESIDENTES.persona_id`) | ID del residente. |
| `unidad_funcional_id` | INT | PK, FK (`UNIDADES_FUNCIONALES.id`) | ID de la unidad funcional. |
| `tipo_residente` | ENUM | NOT NULL | Valida condición: `'Propietario'` o `'Inquilino'`. |

---

### Tabla: `ADMINISTRACION_CONSORCIOS` *(Relación N:M Administra)*
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `administrador_id` | INT | PK, FK (`ADMINISTRADORES.persona_id`) | ID del administrador. |
| `consorcio_id` | INT | PK, FK (`CONSORCIOS.id`) | ID del consorcio. |
| `fecha_inicio` | DATE | PK, NOT NULL | Fecha de inicio del mandato. |
| `estado` | ENUM | NOT NULL, DEFAULT `'Activo'` | Estado del vínculo: `'Activo'` o `'Inactivo'`. |

---

### Tabla: `RECLAMOS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único del reclamo. |
| `titulo` | VARCHAR(150) | NOT NULL | Breve resumen del problema. |
| `descripcion` | TEXT | NOT NULL | Detalle del reclamo técnico o de convivencia. |
| `tipo_reclamo` | ENUM | NOT NULL, DEFAULT `'Mantenimiento'` | Clasificación: `'Mantenimiento'` o `'Convivencia'`. |
| `estado` | ENUM | NOT NULL, DEFAULT `'Abierto'` | `'Abierto'`, `'En Licitacion'`, `'Adjudicado'`, `'En Tramite Admin'`, `'Resuelto'`, `'Cancelado'`. |
| `fecha_creacion` | DATETIME | NOT NULL | Timestamp de apertura del ticket. |
| `consorcio_id` | INT | FK (`CONSORCIOS.id`), NOT NULL | Consorcio al que pertenece el reclamo, incluso si trata sobre un espacio común. |
| `unidad_funcional_id` | INT | FK (`UNIDADES_FUNCIONALES.id`), NULL | Unidad que origina el reclamo; queda nula para reclamos generales del consorcio. Si tiene valor, la unidad debe pertenecer al consorcio indicado. |
| `presupuesto_id` | INT | FK (`PRESUPUESTOS.id`), NULL | Presupuesto adjudicado (Relación `Adjudica`, `0..1:0..1`; `NULL` en reclamos sin adjudicación o de convivencia). |

---

### Tabla: `PRESUPUESTOS`
| Campo | Tipo de Dato | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Identificador único de la propuesta. |
| `monto` | DECIMAL(12,2) | NOT NULL | Costo total cotizado. |
| `plazo_dias` | INT | NOT NULL | Días estimados de ejecución. |
| `detalle` | TEXT | NOT NULL | Especificaciones técnicas del trabajo. |
| `estado` | ENUM | NOT NULL, DEFAULT `'Pendiente'` | `'Pendiente'`, `'Aceptado'`, `'Rechazado'`. |
| `fecha_emision` | DATETIME | NOT NULL | Fecha de carga del presupuesto. |
| `reclamo_id` | INT | FK (`RECLAMOS.id`), NOT NULL | Reclamo sobre el que cotiza (Relación `Recibe`, `1:0..N`). |
| `profesional_id` | INT | FK (`PROFESIONALES.persona_id`), NOT NULL | Profesional que oferta (Relación `Cotiza`, `1:N`). |

---

## 3. Reglas de Negocio e Integridad

### Tipología de Reclamos y Flujos
* **Reclamos de Mantenimiento/Infraestructura:**
  * Al crear el ticket, `RECLAMOS.estado = 'Abierto'`.
  * Al recibir propuestas (`Recibe`, `1` reclamo $\leftrightarrow$ `0..N` presupuestos), evoluciona a `'En Licitacion'`.
  * Al adjudicar una propuesta (`Adjudica`, `0..1` $\leftrightarrow$ `0..1`), `RECLAMOS.presupuesto_id` se actualiza con el ID del presupuesto ganador, `PRESUPUESTOS.estado` pasa a `'Aceptado'`, y el reclamo pasa a `'Adjudicado'`.
* **Reclamos de Convivencia (ruidos molestos, espacios comunes, etc.):**
  * No intervienen profesionales ni presupuestos (`presupuesto_id` permanece en `NULL`).
  * Pasan directamente a gestión administrativa (`'En Tramite Admin'`) hasta su resolución.

### Vinculación de Reclamos (`CONSORCIOS` y `UNIDADES_FUNCIONALES`)
* Cada reclamo pertenece a un consorcio mediante `consorcio_id`.
* `unidad_funcional_id` es opcional: se informa para reclamos originados en un departamento y queda nulo para reclamos generales sobre espacios comunes, como el SUM.
* Un consorcio puede tener cero o muchos reclamos; cada reclamo pertenece a exactamente un consorcio. Una unidad funcional puede tener cero o muchos reclamos; cada reclamo se asocia con cero o una unidad funcional.
* Si se informan ambos identificadores, la unidad debe pertenecer al consorcio indicado.

### Normalización de Tipos y Alcance de Usuarios
* **Identificadores documentales:** `dni`, `matricula`, `matricula_admin` y `cuit` se definen como `VARCHAR` (`string` en JSON y TypeScript) para preservar ceros iniciales y guiones.
* **Herencia de Personas (`O`):** `RESIDENTES`, `PROFESIONALES`, `ADMINISTRADORES` y `USUARIOS` comparten `PERSONAS.id` como PK/FK simultáneamente, evitando duplicación de datos de contacto y cumpliendo la **3FN**. La entidad `USUARIOS` forma parte del modelo estructural del dominio sin requerir flujo de autenticación real en el prototipo actual.

# Guía de Arquitectura del Backend - Civitas
## Cómo construimos nuestro servidor: fácil, modular y paso a paso

---

## 1. ¿Por qué usamos esta arquitectura?

En este proyecto tenemos dos etapas claramente definidas por la cátedra:
1. **Fase 1 (Prototipo Navegable — entregado el 30/11/2026, preservado en `v0.1.0`):** La API funciona **completamente con Mocks en memoria**. No toca una base de datos real, pero el frontend consulta y recibe datos con la misma estructura del contrato acordado.
2. **Fase 2 (Entrega Final — en curso):** Conectamos **PostgreSQL/Supabase mediante Prisma ORM** con persistencia real, reemplazando los repositorios mock.

Si programáramos todo "metido en un solo archivo" o acoplado directamente a la base de datos, cuando llegue la Fase 2 tendríamos que tirar a la basura medio backend y reescribirlo.

**Nuestra solución:** Usamos una **Arquitectura en Capas Limpia (Clean Architecture)** con el **Patrón Repositorio**. 

> [!TIP]
> **La idea central es como cambiarle el motor a un auto:**  
> El volante, los pedales y el tablero (rutas, controladores y servicios) siempre funcionan igual. El repositorio es el motor: hoy le ponemos un motor a batería de juguete (Mocks en memoria) y mañana le ponemos un motor V8 (Prisma + PostgreSQL) **cambiando una sola línea de código, sin romper nada de lo demás**.

---

## 2. El mapa del backend: ¿Quién es quién?

Para que nadie se pise y el código sea prolijo, aplicamos el **Principio de Responsabilidad Única (SRP)**: *cada archivo tiene un solo trabajo bien definido y un solo motivo para cambiar*.

Imaginemos el backend como un restaurante organizado:

```text
Petición del Frontend (JSON)
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. RUTAS (routes/)                                              │
│    El recepcionista que te dice a qué mesa ir según la URL.     │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. VALIDADOR ZOD (validators/)                                  │
│    El control de seguridad: ¿El JSON viene con la forma que     │
│    esperamos? Si falta un dato o viene mal escrito, lo frena.   │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. CONTROLADOR (controllers/)                                   │
│    El mozo: Recibe el pedido HTTP, se lo encarga al cocinero    │
│    (servicio) y te trae la respuesta con el código (200, 201).  │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. SERVICIO (services/)                                         │
│    El jefe de cocina: El cerebro del negocio. Sabe qué pasos     │
│    seguir (ej: "consultar, crear un consorcio, guardar")        │
└───────────────────┬─────────────────────────────┬───────────────┘
                    │                             │
                    ▼                             ▼
   ┌───────────────────────────────┐  ┌───────────────────────────┐
   │ 5. MODELO (models/)           │  │ 6. REPOSITORIO (repos/)   │
   │    La receta sagrada: Define  │  │    La despensa: El único   │
   │    qué es un Consorcio y qué  │  │    que busca y guarda los │
   │    reglas internas debe tener │  │    datos (en memoria o BD)│
   └───────────────────────────────┘  └─────────────┬─────────────┘
                                                    │
                                                    ▼
                                      ┌───────────────────────────┐
                                      │ 7. PRISMA (prisma/)       │
                                      │    El camión distribuidor:│
                                      │    Habla con PostgreSQL.  │
                                      └───────────────────────────┘
```

### Tabla de responsabilidades

| Capa | ¿Qué trabajo hace? | ¿Qué sabe? | ¿Qué NO debe hacer jamás? |
| :--- | :--- | :--- | :--- |
| **`routes/`** | Asocia la URL y el método HTTP (`GET`, `POST`) con su controlador. | Solo conoce las URLs y qué middleware aplicar. | No escribe respuestas JSON ni hace lógica. |
| **`validators/` (Zod)** | Revisa que el JSON que mandó el cliente tenga los tipos y campos requeridos. | Conoce la estructura del payload que entra por la red. | No toca bases de datos ni toma decisiones de negocio. |
| **`controllers/`** | Lee `req.body` y `req.params`, llama al servicio y responde con `res.status().json()`. | Sabe de Express y códigos HTTP (200, 201, 400). | No hace cálculos, no valida reglas de negocio ni usa Prisma. |
| **`services/`** | Ejecuta el caso de uso del sistema coordinando las demás capas. | Aplica las reglas acordadas para la entidad y resuelve casos como un registro inexistente. | No sabe qué es `req` ni `res`. No usa queries SQL ni Prisma directo. |
| **`models/`** | Es la entidad de negocio pura (clase TypeScript). | Conoce sus propios atributos y reglas intrínsecas. | No importa librerías externas, ni Prisma, ni base de datos. |
| **`repositories/`** | Busca, guarda, actualiza y borra datos. | Sabe dónde están guardados los datos (en un array o en PostgreSQL). | No decide reglas de negocio (ej. no decide si un usuario tiene permiso). |
| **`mappers/`** | Traduce entre el formato de la base de datos (Prisma) y nuestro Modelo. | Conoce ambos formatos para convertirlos de ida y vuelta. | No hace consultas a la base de datos. |
| **`prisma/`** | La base de datos física: tablas, migraciones SQL y datos de prueba (seeds). | Conoce PostgreSQL. | No contiene código de rutas ni controladores. |

---

## 3. El viaje de una petición: Flujo completo paso a paso

El siguiente flujo ilustra la creación de un consorcio en memoria. Actualmente la API implementa el CRUD de [Consorcios](backend.md#contrato-de-consorcios), [Unidades Funcionales](backend.md#contrato-de-unidades-funcionales), [Residentes](residentes-docs.md), [Profesionales](profesionales-docs.md) y [Reclamos](backend.md#contrato-de-reclamos).

El formulario enviaría `POST http://localhost:3000/api/consorcios` con:

```json
{ "nombre": "Torre Sol", "calle": "Av. Mitre", "numero": 500, "ciudad": "Buenos Aires" }
```

El cliente envía los cuatro campos de creación. El repositorio asigna un `id` numérico al guardar. El prefijo `/api` se define una sola vez en `backend/src/app.ts` con `app.use("/api", crearRouter())`. Las rutas por entidad se registran dentro del router principal y heredan ese prefijo. Vite y Nginx reenvían la dirección completa sin modificarla, por lo que la API usa las mismas rutas en desarrollo y producción.

1. **Llegada a las Rutas (`routes/consorcio.routes.ts`):**  
   Express detecta que alguien llamó al endpoint `POST /api/consorcios`. Antes de pasárselo al controlador, lo hace pasar por el validador de Zod.
2. **Control de entrada con Zod (`validators/consorcio.schema.ts`):**  
   Zod revisa que `nombre`, `calle` y `ciudad` sean textos y que `numero` sea numérico.
   * Si algo viene mal: Frena todo inmediatamente y devuelve un `400 Bad Request` explicando el error al frontend.  
   * Si está bien: Deja pasar la petición al controlador.
3. **El Controlador (`controllers/consorcio.controller.ts`):**
   Recibe el `req.body` ya limpio. Llama al servicio: `await this.service.crear(req.body)`. No hace nada más.
4. **El Servicio (`services/consorcio.service.ts`):**
   Es el director del proceso:
   * Recibe los datos de creación validados usando `CrearConsorcioData`, definido junto al contrato del repositorio. No importa tipos de Zod ni de Express.
   * Coordina el guardado mediante el contrato del repositorio.
   * Para consultar, editar o eliminar por ID, devuelve un error `404` si el repositorio no encuentra el registro.
5. **El Repositorio (`repositories/`):**
   * **En Fase 1 (Mock):** Asigna el siguiente ID numérico, construye el modelo y lo agrega al array en memoria. El modelo valida sus invariantes antes de incorporarse al repositorio.
   * **En Fase 2 (Prisma):** La base asignará el ID; el **Mapper** convertirá el registro persistido al modelo de dominio.
6. **Respuesta final:**  
   El servicio le devuelve el consorcio creado al controlador, y el controlador responde al frontend con un `201 Created` y el JSON correspondiente.

---

## 4. Las Validaciones: ¿Por qué usamos Zod y también validamos en el Modelo?

Una duda muy común es: *"Si ya validé con Zod, ¿por qué vuelvo a validar en el Modelo?"*

La respuesta es que **protegen contra cosas distintas y en lugares distintos**:

```text
  Mundo Exterior (Frontend / Postman)
               │
               ▼
   [ 🛡️ Zod en Middleware ]   ──► Protege la puerta de entrada (HTTP).
               │                  ¿El usuario mandó los tipos correctos?
               ▼
     [ Código Interno ]
       • Tests unitarios
       • Seeders de datos
       • Otros servicios
               │
               ▼
   [ 🔒 Modelo de Dominio ]   ──► Protege el corazón de nuestro sistema.
                                  Garantiza que NUNCA exista en memoria
                                  un Consorcio roto o con datos imposibles.
```

* **Zod** protege a nuestro servidor del **cliente web**: si el usuario mandó un campo vacío o un número donde iba texto, Zod lo rebota rápido para no gastar recursos.
* **El Modelo** protege a nuestro sistema de **nosotros mismos (errores de código)**: cuando corremos un test unitario en Vitest o un script de seeders, no pasamos por Zod ni por HTTP. El Modelo se asegura de que nadie pueda instanciar un objeto con un estado corrupto.

---

## 5. La carpeta `prisma/`: La base de datos física

Fuera de `src/`, en la raíz de `backend`, tenemos la carpeta `prisma/`. Esta carpeta no contiene lógica de la aplicación, sino **la infraestructura de la base de datos relacional**:

```text
backend/
├── prisma/
│   ├── schema.prisma   # 📄 El plano de las tablas en PostgreSQL
│   ├── migrations/     # 🗂️ El historial de cambios SQL (el "git" de la BD)
│   └── seeders/        # 🌱 Scripts para cargar datos de prueba iniciales
├── prisma.config.ts    # ⚙️ Configuración del cliente Prisma
└── src/                # 💻 El código de la aplicación
```

### ¿Qué es cada archivo?
* **`schema.prisma`:** Es donde definiremos las tablas de la base de datos. El ID de Consorcio deberá ser numérico, de acuerdo con el contrato actual. Cuando el esquema esté definido y Prisma esté instalado, `pnpm exec prisma generate` generará los tipos y funciones para la Fase 2.
* **`migrations/`:** Cada vez que cambiamos una tabla y corremos `pnpm exec prisma migrate dev`, Prisma genera un archivo `.sql` numerado. Esto hace que si un compañero se baja el proyecto, solo corre un comando y su PostgreSQL local queda idéntico al de los demás.
* **`seeders/seed.ts`:** Es un archivito que llena la base con 3 o 4 consorcios de prueba para que cuando iniciemos el sistema no esté todo vacío.

> [!NOTE]
> **Estado actual (transición Fase 1 → Fase 2):** Esta carpeta ya está creada en el repositorio, pero el backend activo sigue corriendo contra repositorios Mock en memoria heredados del prototipo (`v0.1.0`). Durante la **Fase 2**, activamos las tablas en `schema.prisma`, generamos las migraciones y conectamos los repositorios de Prisma.

---

## 6. Implementación de Consorcios

A continuación se muestra cómo están conectadas las capas de Consorcios. La implementación actual usa un repositorio mock en memoria para el prototipo; la persistencia con Prisma queda pendiente para la Fase 2.

La fuente del contrato actual es [consorcio.types.ts](../backend/src/types/entities/consorcio.types.ts), junto con los [fixtures de Consorcio](../backend/src/mocks/consorcio.json):

| Campo | Tipo en TypeScript y JSON | Uso |
| --- | --- | --- |
| `id` | `number` | Identificador asignado por el repositorio; se devuelve en las respuestas. |
| `nombre` | `string` | Nombre del consorcio. |
| `calle` | `string` | Nombre de la calle. |
| `numero` | `number` | Numeración del domicilio. |
| `ciudad` | `string` | Localidad o ciudad. |

El modelo y los registros guardados incluyen los cinco campos. La entrada de creación omite `id`. Para `numero`, este ejemplo sigue el tipo numérico del código y de los fixtures; el [diccionario ER](diagram-docs.md#tabla-consorcios) todavía lo describe como `VARCHAR(20)`, diferencia que deberá conciliarse al definir la persistencia.

El ejemplo refleja el CRUD actual, incluido el listado paginado, ordenado y filtrado con el [helper compartido](mock-api-helper.md). El [contrato HTTP de Consorcios](backend.md#contrato-de-consorcios) detalla los cuerpos y las respuestas. Los ejemplos de Prisma de la sección 4B son propuestas para la Fase 2; esos archivos todavía no existen.

Los archivos usan minúsculas, guiones y un sufijo de responsabilidad; las clases e interfaces mantienen PascalCase, sin prefijo `I` en las interfaces. La regla completa está en [Convenciones de nombres](../CONTRIBUTING.md#convenciones-de-nombres).

### 1. El Validador de Entrada (Zod)

Los esquemas validan el límite HTTP. POST exige los cuatro campos de creación; PUT exige esos mismos campos y rechaza claves desconocidas; PATCH admite una parte de ellos y exige al menos uno. Los tipos inferidos de Zod describen esos cuerpos, mientras que el servicio utiliza `CrearConsorcioData` y `ActualizarConsorcioData` del contrato del repositorio.

📁 `backend/src/validators/consorcio.schema.ts`
```typescript
import { z } from "zod";

// Definimos la forma exacta que debe tener el JSON que llega por HTTP
export const crearConsorcioSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  calle: z.string().trim().min(1, "La calle es obligatoria"),
  numero: z.number(),
  ciudad: z.string().trim().min(1, "La ciudad es obligatoria"),
});

export const reemplazarConsorcioSchema = crearConsorcioSchema.strict();

export const actualizarConsorcioSchema = reemplazarConsorcioSchema.partial()
  .refine((datos) => Object.values(datos).some((valor) => valor !== undefined), {
    message: "Se debe enviar al menos un campo para actualizar el consorcio",
  });

// TypeScript infiere el tipo automáticamente desde Zod
export type CrearConsorcioInput = z.infer<typeof crearConsorcioSchema>;
export type ReemplazarConsorcioInput = z.infer<typeof reemplazarConsorcioSchema>;
export type ActualizarConsorcioInput = z.infer<typeof actualizarConsorcioSchema>;
```

---

### 2. El Modelo de Negocio
📁 `backend/src/models/consorcio.model.ts`
```typescript
import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";

export class Consorcio implements ConsorcioData {
  readonly id: number;
  readonly nombre: string;
  readonly calle: string;
  readonly numero: number;
  readonly ciudad: string;

  constructor(props: ConsorcioData) {
    if (!Number.isSafeInteger(props.id) || props.id <= 0) {
      throw new Error("El ID del consorcio debe ser un entero seguro positivo");
    }

    if (
      [props.nombre, props.calle, props.ciudad].some(
        (valor) => typeof valor !== "string" || valor.trim() === ""
      )
    ) {
      throw new Error("Nombre, calle y ciudad deben ser textos no vacíos");
    }

    if (typeof props.numero !== "number" || !Number.isFinite(props.numero)) {
      throw new Error("El número del domicilio debe ser numérico y finito");
    }

    this.id = props.id;
    this.nombre = props.nombre;
    this.calle = props.calle;
    this.numero = props.numero;
    this.ciudad = props.ciudad;
  }
}
```

---

### 3. La Interfaz del Repositorio (El Contrato)

El contrato reúne las operaciones de consulta y escritura. `ConsorcioQuery` describe filtros, orden y paginación; `findAll` devuelve los registros junto con sus metadatos. `update` devuelve el registro actualizado o `null`, y `delete` indica con un booleano si encontró y eliminó el registro.

📁 `backend/src/repositories/consorcio.repository.ts`
```typescript
import type { Consorcio } from "../models/consorcio.model";
import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";
import type { PaginatedResponse } from "../types/pagination.types";

export type CrearConsorcioData = Omit<ConsorcioData, "id">;
export type ActualizarConsorcioData = Partial<CrearConsorcioData>;

export interface ConsorcioQuery {
  page?: number;
  limit?: number;
  sortBy?: "id" | "numero";
  order?: "asc" | "desc";
  nombre?: string;
  calle?: string;
  ciudad?: string;
}

export interface ConsorcioRepository {
  findById(id: number): Promise<Consorcio | null>;
  findAll(query?: ConsorcioQuery): Promise<PaginatedResponse<Consorcio>>;
  save(data: CrearConsorcioData): Promise<Consorcio>;
  update(id: number, data: ActualizarConsorcioData): Promise<Consorcio | null>;
  delete(id: number): Promise<boolean>;
}
```

---

### 4A. El Repositorio Mock (Vigente en el prototipo `v0.1.0`)

El constructor carga los fixtures y calcula el siguiente ID. `save` construye el modelo antes de incorporarlo al array. `update` combina los cambios con el registro existente, conserva su ID y construye un modelo válido antes de reemplazarlo. `delete` retira el elemento sin reutilizar su ID. `reset` restaura los datos iniciales para las pruebas; reiniciar el servidor produce el mismo efecto.

📁 `backend/src/repositories/mock-consorcio.repository.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import consorciosData from "../mocks/consorcio.json";
import { paginateMock } from "../utils/mock-pagination";
import type {
  ActualizarConsorcioData,
  ConsorcioQuery,
  ConsorcioRepository,
  CrearConsorcioData,
} from "./consorcio.repository";

// Guarda datos en memoria para el prototipo navegable sin tocar bases de datos
export class MockConsorcioRepository implements ConsorcioRepository {
  private consorcios: Consorcio[] = [];
  private siguienteId = 1;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.consorcios = consorciosData.map((data) => new Consorcio(data));
    this.siguienteId = Math.max(0, ...this.consorcios.map((consorcio) => consorcio.id)) + 1;
  }

  async findById(id: number): Promise<Consorcio | null> {
    return this.consorcios.find((c) => c.id === id) || null;
  }

  async findAll({
    page = 1,
    limit = 10,
    sortBy = "id",
    order = "asc",
    nombre = "",
    calle = "",
    ciudad = "",
  }: ConsorcioQuery = {}) {
    const nombreBuscado = nombre.trim().toLowerCase();
    const calleBuscada = calle.trim().toLowerCase();
    const ciudadBuscada = ciudad.trim().toLowerCase();
    const filtrados = this.consorcios.filter(
      (consorcio) =>
        consorcio.nombre.toLowerCase().includes(nombreBuscado) &&
        consorcio.calle.toLowerCase().includes(calleBuscada) &&
        consorcio.ciudad.toLowerCase().includes(ciudadBuscada),
    );

    return paginateMock(filtrados, sortBy, page, limit, order);
  }

  async save(data: CrearConsorcioData): Promise<Consorcio> {
    const nuevo = new Consorcio({
      id: this.siguienteId,
      nombre: data.nombre,
      calle: data.calle,
      numero: data.numero,
      ciudad: data.ciudad,
    });
    this.consorcios.push(nuevo);
    this.siguienteId += 1;
    return nuevo;
  }

  async update(id: number, data: ActualizarConsorcioData): Promise<Consorcio | null> {
    const indice = this.consorcios.findIndex((consorcio) => consorcio.id === id);
    if (indice === -1) return null;

    const actualizado = new Consorcio({
      ...this.consorcios[indice],
      ...data,
      id,
    });
    this.consorcios[indice] = actualizado;
    return actualizado;
  }

  async delete(id: number): Promise<boolean> {
    const indice = this.consorcios.findIndex((consorcio) => consorcio.id === id);
    if (indice === -1) return false;

    this.consorcios.splice(indice, 1);
    return true;
  }
}
```

---

### 4B. El Mapper y Repositorio Prisma (Para la Fase 2)

Este mapper conserva los nombres y tipos del contrato actual. El esquema Prisma todavía no define tablas; el repositorio siguiente es un esqueleto para conectar cuando se implemente la persistencia.

📁 `backend/src/mappers/consorcio.mapper.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";

// Traduce entre la tabla de la base de datos y nuestro objeto de negocio
export class ConsorcioMapper {
  static toDomain(raw: ConsorcioData): Consorcio {
    return new Consorcio({
      id: raw.id,
      nombre: raw.nombre,
      calle: raw.calle,
      numero: raw.numero,
      ciudad: raw.ciudad,
    });
  }

  static toPersistence(data: Omit<ConsorcioData, "id">) {
    return {
      nombre: data.nombre,
      calle: data.calle,
      numero: data.numero,
      ciudad: data.ciudad,
    };
  }
}
```

📁 `backend/src/repositories/prisma-consorcio.repository.ts`
```typescript
import type {
  ActualizarConsorcioData,
  ConsorcioQuery,
  ConsorcioRepository,
  CrearConsorcioData,
} from "./consorcio.repository";
import type { Consorcio } from "../models/consorcio.model";
import type { PaginatedResponse } from "../types/pagination.types";
import { ConsorcioMapper } from "../mappers/consorcio.mapper";
// import { prisma } from "../config/prisma"; // Se habilita en Fase 2

export class PrismaConsorcioRepository implements ConsorcioRepository {
  async findById(id: number): Promise<Consorcio | null> {
    // const record = await prisma.consorcio.findUnique({ where: { id } });
    // return record ? ConsorcioMapper.toDomain(record) : null;
    throw new Error("Disponible en Fase 2");
  }

  async findAll(query?: ConsorcioQuery): Promise<PaginatedResponse<Consorcio>> {
    throw new Error("Disponible en Fase 2");
  }

  async save(data: CrearConsorcioData): Promise<Consorcio> {
    // const record = await prisma.consorcio.create({
    //   data: ConsorcioMapper.toPersistence(data),
    // });
    // return ConsorcioMapper.toDomain(record);
    throw new Error("Disponible en Fase 2");
  }

  async update(id: number, data: ActualizarConsorcioData): Promise<Consorcio | null> {
    throw new Error("Disponible en Fase 2");
  }

  async delete(id: number): Promise<boolean> {
    throw new Error("Disponible en Fase 2");
  }
}
```

---

### 5. El Servicio (Casos de Uso)

El servicio depende de `ConsorcioRepository` y de sus tipos de datos, sin importar validadores HTTP. Delega la persistencia y transforma los resultados de registro inexistente en `AppError(404, "NOT_FOUND", ...)`. PUT y PATCH comparten `actualizar`: las rutas ya validaron si el cuerpo debía ser completo o parcial.

📁 `backend/src/services/consorcio.service.ts`
```typescript
import type { Consorcio } from "../models/consorcio.model";
import type {
  ConsorcioQuery,
  ConsorcioRepository,
  ActualizarConsorcioData,
  CrearConsorcioData,
} from "../repositories/consorcio.repository";
import type { PaginatedResponse } from "../types/pagination.types";
import { AppError } from "../utils/app.error";

export class ConsorcioService {
  // Recibe la interfaz del repositorio, no una base de datos específica
  constructor(private repository: ConsorcioRepository) {}

  async crear(dto: CrearConsorcioData): Promise<Consorcio> {
    // El repositorio asigna el ID y construye el modelo antes de guardarlo.
    return this.repository.save(dto);
  }

  async obtenerTodos(
    query?: ConsorcioQuery,
  ): Promise<PaginatedResponse<Consorcio>> {
    return this.repository.findAll(query);
  }

  async obtenerPorId(id: number): Promise<Consorcio> {
    const consorcio = await this.repository.findById(id);
    if (!consorcio) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
    return consorcio;
  }

  async actualizar(id: number, dto: ActualizarConsorcioData): Promise<Consorcio> {
    const actualizado = await this.repository.update(id, dto);
    if (!actualizado) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
    return actualizado;
  }

  async eliminar(id: number): Promise<void> {
    const eliminado = await this.repository.delete(id);
    if (!eliminado) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
  }
}
```

---

### 6. El Controlador (Manejo HTTP)
El [controlador actual](../backend/src/controllers/consorcio.controller.ts) contiene estos manejadores:

| Manejador | Responsabilidad |
| --- | --- |
| `crear` | Llama a `service.crear(req.body)` y responde 201. |
| `listar` | Valida los filtros, el orden y la paginación; llama a `service.obtenerTodos(query)` y responde 200. |
| `obtenerPorId` | Valida el ID, consulta el servicio y responde 200. |
| `actualizar` | Valida el ID, llama a `service.actualizar(id, req.body)` y responde 200 para PUT y PATCH. |
| `eliminar` | Valida el ID, llama a `service.eliminar(id)` y responde 200 con el mensaje de baja. |

`leerId` exige dígitos y un entero seguro positivo. `leerParametro` rechaza valores repetidos o estructurados, y `leerEntero` valida los parámetros numéricos del listado. Los manejadores envuelven los datos con `successResponse` y derivan los errores a `next(error)`. La validación del cuerpo se realiza en las rutas antes de llegar al controlador.

---

### 7. Las Rutas y la Magia del Cambio
📁 `backend/src/routes/consorcio.routes.ts`
```typescript
import { Router } from "express";
import { ConsorcioController } from "../controllers/consorcio.controller";
import { ConsorcioService } from "../services/consorcio.service";
import {
  actualizarConsorcioSchema,
  crearConsorcioSchema,
  reemplazarConsorcioSchema,
} from "../validators/consorcio.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

// 👇 FASE 1: Usamos el Mock para la entrega del 30/11
import { MockConsorcioRepository } from "../repositories/mock-consorcio.repository";
export const consorcioRepository = new MockConsorcioRepository();

// 👇 FASE 2: Para conectar PostgreSQL en el futuro, SOLO cambiamos esa línea por:
// import { PrismaConsorcioRepository } from "../repositories/prisma-consorcio.repository";
// const repository = new PrismaConsorcioRepository();

const service = new ConsorcioService(consorcioRepository);
const controller = new ConsorcioController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearConsorcioSchema), controller.crear);
router.put("/:id", validateBody(reemplazarConsorcioSchema), controller.actualizar);
router.patch("/:id", validateBody(actualizarConsorcioSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;
```

El router está registrado en `backend/src/routes/index.ts`, junto a los demás routers:

```typescript
import consorcioRouter from "./consorcio.routes";

// Agregar antes de exportar el router principal:
router.use("/consorcios", consorcioRouter);
```

El segmento `/consorcios` se agrega en el router principal y `/api` en `app.ts`. Por eso las rutas internas de la entidad usan `/` y `/:id`, mientras que sus direcciones públicas son `/api/consorcios` y `/api/consorcios/:id`. El módulo exporta `consorcioRepository`, la instancia compartida que usan sus manejadores. PUT y PATCH tienen rutas y esquemas distintos, aunque llamen al mismo controlador. Una creación exitosa devuelve `201` con este formato:

```json
{
  "success": true,
  "data": {
    "id": 3,
    "nombre": "Torre Sol",
    "calle": "Av. Mitre",
    "numero": 500,
    "ciudad": "Buenos Aires"
  }
}
```

El ID `3` corresponde al ejemplo con los fixtures actuales, cuyos IDs son `1` y `2`.

---

## 7. Checklist para cada Integrante del Equipo

Cada alumno está a cargo de un vertical slice completo:
1. **Federico:** Consorcios
2. **Homero:** Unidades Funcionales
3. **Martín:** Residentes
4. **Matías:** Profesionales
5. **Nicolás:** Reclamos

Para que tu entidad funcione a la perfección con la arquitectura, asegurate de crear estos archivos en `backend/src/`:

- [ ] **1. `validators/<entidad>.schema.ts`:** Validador Zod para las peticiones de alta y edición.
- [ ] **2. `models/<entidad>.model.ts`:** Tu clase de negocio con sus atributos y reglas.
- [ ] **3. `repositories/<entidad>.repository.ts`:** La interfaz con los métodos de datos, sin prefijo `I`.
- [ ] **4. `repositories/mock-<entidad>.repository.ts`:** El repositorio con datos falsos en memoria para el prototipo.
- [ ] **5. `services/<entidad>.service.ts`:** El servicio con la lógica de negocio.
- [ ] **6. `controllers/<entidad>.controller.ts`:** El controlador que responde con `successResponse`; los errores pasan al middleware `errorHandler`.
- [ ] **7. `routes/<entidad>.routes.ts`:** Las rutas conectadas e importadas en `src/routes/index.ts`.
- [ ] **8. `backend/tests/unit/models/<entidad>.model.test.ts` y `backend/tests/unit/services/<entidad>.service.test.ts`:** Pruebas unitarias con Vitest, fuera de `src/`.

---

## 8. Los 4 "Pecados Capitales" (Lo que NO hay que hacer)

> [!CAUTION]
> 1. **No importar Prisma en Controladores o Servicios:** Prisma solo debe usarse dentro de `repositories/` y `mappers/`.
> 2. **No usar `req` ni `res` en los Servicios:** Los servicios no deben saber qué es Express. Si el servicio necesita un dato, pásalo como parámetro.
> 3. **No meter lógica de negocio en el Controlador:** Si hay un `if` que valida una regla o un cálculo, va en el Servicio o en el Modelo.
> 4. **No acoplar el Modelo a la base de datos:** El archivo en `models/` es TypeScript puro, no debe importar librerías de base de datos ni decoradores extraños.

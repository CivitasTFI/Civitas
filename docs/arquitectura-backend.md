# Guía de Arquitectura del Backend - Civitas
## Cómo construimos nuestro servidor: fácil, modular y paso a paso

---

## 1. ¿Por qué usamos esta arquitectura?

En este proyecto tenemos un desafío muy particular planteado por la cátedra:
1. **Para el 30 de Noviembre (MVP / Prototipo Navegable):** La API debe funcionar **completamente con Mocks en memoria**. No debemos tocar una base de datos real, pero el frontend tiene que poder consultar y recibir datos exactamente iguales a los definitivos.
2. **Para la Fase 2 (Entrega Final):** Tenemos que conectar **PostgreSQL mediante Prisma ORM** con persistencia real.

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

El siguiente flujo ilustra la futura creación de un consorcio en memoria. Actualmente la API implementa las rutas de lectura de Unidades y el [CRUD de Residentes](residentes-docs.md); los endpoints de Consorcios de este ejemplo todavía no están implementados.

El formulario enviaría `POST http://localhost:3000/api/consorcios` con:

```json
{ "nombre": "Torre Sol", "calle": "Av. Mitre", "numero": 500, "ciudad": "Buenos Aires" }
```

El cliente envía los cuatro campos de creación. El repositorio asigna un `id` numérico al guardar. El prefijo `/api` se define una sola vez en `backend/src/app.ts` con `app.use("/api", router)`. Las rutas por entidad se registran dentro del router principal y heredan ese prefijo. Vite y Nginx reenvían la dirección completa sin modificarla, por lo que la API usa las mismas rutas en desarrollo y producción.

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
   * Recibe los datos de creación validados.
   * Coordina el guardado mediante el contrato del repositorio.
   * Para las consultas por ID, devuelve un error `404` si el repositorio no encuentra el registro.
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
> **Para el 30/11 (Fase 1):** Esta carpeta ya está creada y configurada en el repositorio, pero la API corre contra repositorios Mock en memoria para cumplir la consigna de no mover la base de datos. En la **Fase 2**, simplemente activamos las tablas y conectamos los repositorios de Prisma.

---

## 6. Ejemplo de referencia para implementar Consorcio

A continuación se muestra cómo conectar las capas de Consorcio. Es una guía para la implementación futura: actualmente existen sus tipos y fixtures, mientras que los archivos de modelo, repositorio y servicio de Consorcio están vacíos. Zod y la persistencia con Prisma también quedan pendientes de implementación.

La fuente del contrato actual es [consorcio.types.ts](../backend/src/types/entities/consorcio.types.ts), junto con los [fixtures de Consorcio](../backend/src/mocks/consorcio.json):

| Campo | Tipo en TypeScript y JSON | Uso |
| --- | --- | --- |
| `id` | `number` | Identificador asignado por el repositorio; se devuelve en las respuestas. |
| `nombre` | `string` | Nombre del consorcio. |
| `calle` | `string` | Nombre de la calle. |
| `numero` | `number` | Numeración del domicilio. |
| `ciudad` | `string` | Localidad o ciudad. |

El modelo y los registros guardados incluyen los cinco campos. La entrada de creación omite `id`. Para `numero`, este ejemplo sigue el tipo numérico del código y de los fixtures; el [diccionario ER](diagram-docs.md#tabla-consorcios) todavía lo describe como `VARCHAR(20)`, diferencia que deberá conciliarse al definir la persistencia.

El ejemplo se concentra en el contrato y la separación entre capas. Para agregar paginación, ordenamiento y filtros al listado, usar como referencia la [implementación actual de Unidades](backend.md#contrato-de-lectura-de-unidades-funcionales) y el [helper compartido](mock-api-helper.md). Las reglas de validación específicas de cada entidad deben acordarse antes de implementarlas.

Los archivos usan minúsculas, guiones y un sufijo de responsabilidad; las clases e interfaces mantienen PascalCase, sin prefijo `I` en las interfaces. La regla completa está en [Convenciones de nombres](../CONTRIBUTING.md#convenciones-de-nombres).

### 1. El Validador de Entrada (Zod)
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

// TypeScript infiere el tipo automáticamente desde Zod
export type CrearConsorcioInput = z.infer<typeof crearConsorcioSchema>;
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
📁 `backend/src/repositories/consorcio.repository.ts`
```typescript
import type { Consorcio } from "../models/consorcio.model";
import type { Consorcio as ConsorcioData } from "../types/entities/consorcio.types";

export type CrearConsorcioData = Omit<ConsorcioData, "id">;

// Define qué operaciones se pueden hacer con los datos, sin importar la tecnología
export interface ConsorcioRepository {
  findById(id: number): Promise<Consorcio | null>;
  findAll(): Promise<Consorcio[]>;
  save(data: CrearConsorcioData): Promise<Consorcio>;
}
```

---

### 4A. El Repositorio Mock (Para la entrega del 30/11)
📁 `backend/src/repositories/mock-consorcio.repository.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import consorciosData from "../mocks/consorcio.json";
import type { ConsorcioRepository, CrearConsorcioData } from "./consorcio.repository";

// Guarda datos en memoria para el prototipo navegable sin tocar bases de datos
export class MockConsorcioRepository implements ConsorcioRepository {
  private consorcios: Consorcio[] = consorciosData.map((data) => new Consorcio(data));
  private siguienteId = Math.max(0, ...this.consorcios.map((consorcio) => consorcio.id)) + 1;

  async findById(id: number): Promise<Consorcio | null> {
    return this.consorcios.find((c) => c.id === id) || null;
  }

  async findAll(): Promise<Consorcio[]> {
    return [...this.consorcios];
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
import type { ConsorcioRepository, CrearConsorcioData } from "./consorcio.repository";
import type { Consorcio } from "../models/consorcio.model";
import { ConsorcioMapper } from "../mappers/consorcio.mapper";
// import { prisma } from "../config/prisma"; // Se habilita en Fase 2

export class PrismaConsorcioRepository implements ConsorcioRepository {
  async findById(id: number): Promise<Consorcio | null> {
    // const record = await prisma.consorcio.findUnique({ where: { id } });
    // return record ? ConsorcioMapper.toDomain(record) : null;
    throw new Error("Disponible en Fase 2");
  }

  async findAll(): Promise<Consorcio[]> {
    throw new Error("Disponible en Fase 2");
  }

  async save(data: CrearConsorcioData): Promise<Consorcio> {
    // const record = await prisma.consorcio.create({
    //   data: ConsorcioMapper.toPersistence(data),
    // });
    // return ConsorcioMapper.toDomain(record);
    throw new Error("Disponible en Fase 2");
  }
}
```

---

### 5. El Servicio (Casos de Uso)
📁 `backend/src/services/consorcio.service.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import type { ConsorcioRepository } from "../repositories/consorcio.repository";
import type { CrearConsorcioInput } from "../validators/consorcio.schema";
import { AppError } from "../utils/app.error";

export class ConsorcioService {
  // Recibe la interfaz del repositorio, no una base de datos específica
  constructor(private repository: ConsorcioRepository) {}

  async crear(dto: CrearConsorcioInput): Promise<Consorcio> {
    // El repositorio asigna el ID y construye el modelo antes de guardarlo.
    return this.repository.save(dto);
  }

  async obtenerTodos(): Promise<Consorcio[]> {
    return await this.repository.findAll();
  }

  async obtenerPorId(id: number): Promise<Consorcio> {
    const consorcio = await this.repository.findById(id);
    if (!consorcio) {
      throw new AppError(404, "NOT_FOUND", "Consorcio no encontrado");
    }
    return consorcio;
  }
}
```

---

### 6. El Controlador (Manejo HTTP)
📁 `backend/src/controllers/consorcio.controller.ts`
```typescript
import { Request, Response, NextFunction } from "express";
import { ConsorcioService } from "../services/consorcio.service";
import { successResponse } from "../utils/http-response";
import { AppError } from "../utils/app.error";

export class ConsorcioController {
  constructor(private service: ConsorcioService) {}

  crear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.crear(req.body);
      res.status(201).json(successResponse(resultado));
    } catch (error) {
      next(error); // El middleware errorHandler se encarga del formato del error
    }
  };

  listar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const lista = await this.service.obtenerTodos();
      res.status(200).json(successResponse(lista));
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawId = req.params.id;
      const id = Number(rawId);

      if (
        typeof rawId !== "string" ||
        !/^\d+$/.test(rawId) ||
        !Number.isSafeInteger(id) ||
        id <= 0
      ) {
        throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
      }

      const resultado = await this.service.obtenerPorId(id);
      res.status(200).json(successResponse(resultado));
    } catch (error) {
      next(error);
    }
  };
}
```

---

### 7. Las Rutas y la Magia del Cambio
📁 `backend/src/routes/consorcio.routes.ts`
```typescript
import { Router } from "express";
import { ConsorcioController } from "../controllers/consorcio.controller";
import { ConsorcioService } from "../services/consorcio.service";
import { crearConsorcioSchema } from "../validators/consorcio.schema";
import { AppError } from "../utils/app.error";

// 👇 FASE 1: Usamos el Mock para la entrega del 30/11
import { MockConsorcioRepository } from "../repositories/mock-consorcio.repository";
const repository = new MockConsorcioRepository();

// 👇 FASE 2: Para conectar PostgreSQL en el futuro, SOLO cambiamos esa línea por:
// import { PrismaConsorcioRepository } from "../repositories/prisma-consorcio.repository";
// const repository = new PrismaConsorcioRepository();

const service = new ConsorcioService(repository);
const controller = new ConsorcioController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", (req, _res, next) => {
  const resultado = crearConsorcioSchema.safeParse(req.body);

  if (!resultado.success) {
    next(new AppError(400, "INVALID_BODY", "Datos de consorcio inválidos", resultado.error.issues));
    return;
  }

  req.body = resultado.data;
  next();
}, controller.crear);

export default router;
```

Al implementar estas capas, registrar el router en `backend/src/routes/index.ts`, junto a los routers existentes:

```typescript
import consorcioRouter from "./consorcio.routes";

// Agregar antes de exportar el router principal:
router.use("/consorcios", consorcioRouter);
```

El segmento `/consorcios` se agrega en el router principal y `/api` en `app.ts`. Por eso las rutas internas de la entidad usan `/` y `/:id`, mientras que sus direcciones públicas son `/api/consorcios` y `/api/consorcios/:id`. Una creación exitosa devolvería `201` con este formato:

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
- [ ] **8. `backend/tests/models/<entidad>.model.test.ts` y `backend/tests/services/<entidad>.service.test.ts`:** Pruebas unitarias con Vitest, fuera de `src/`.

---

## 8. Los 4 "Pecados Capitales" (Lo que NO hay que hacer)

> [!CAUTION]
> 1. **No importar Prisma en Controladores o Servicios:** Prisma solo debe usarse dentro de `repositories/` y `mappers/`.
> 2. **No usar `req` ni `res` en los Servicios:** Los servicios no deben saber qué es Express. Si el servicio necesita un dato, pásalo como parámetro.
> 3. **No meter lógica de negocio en el Controlador:** Si hay un `if` que valida una regla o un cálculo, va en el Servicio o en el Modelo.
> 4. **No acoplar el Modelo a la base de datos:** El archivo en `models/` es TypeScript puro, no debe importar librerías de base de datos ni decoradores extraños.

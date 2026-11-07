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
│    seguir (ej: "verificar si ya existe, crear entidad, guardar")│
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
| **`services/`** | Ejecuta el caso de uso del sistema coordinando las demás capas. | Sabe las reglas del proceso (ej. "no permitir CUIT repetido"). | No sabe qué es `req` ni `res`. No usa queries SQL ni Prisma directo. |
| **`models/`** | Es la entidad de negocio pura (clase TypeScript). | Conoce sus propios atributos y reglas intrínsecas. | No importa librerías externas, ni Prisma, ni base de datos. |
| **`repositories/`** | Busca, guarda, actualiza y borra datos. | Sabe dónde están guardados los datos (en un array o en PostgreSQL). | No decide reglas de negocio (ej. no decide si un usuario tiene permiso). |
| **`mappers/`** | Traduce entre el formato de la base de datos (Prisma) y nuestro Modelo. | Conoce ambos formatos para convertirlos de ida y vuelta. | No hace consultas a la base de datos. |
| **`prisma/`** | La base de datos física: tablas, migraciones SQL y datos de prueba (seeds). | Conoce PostgreSQL. | No contiene código de rutas ni controladores. |

---

## 3. El viaje de una petición: Flujo completo paso a paso

Imaginemos que desde el frontend enviamos un formulario para registrar un nuevo consorcio:
`POST http://localhost:3000/api/consorcios` con `{ "nombre": "Torre Sol", "direccion": "Av. Mitre 500", "cuit": "30-11223344-5" }`.

1. **Llegada a las Rutas (`routes/consorcio.routes.ts`):**  
   Express detecta que alguien llamó al endpoint `POST /consorcios`. Antes de pasárselo al controlador, lo hace pasar por el validador de Zod.
2. **Control de entrada con Zod (`validators/consorcio.schema.ts`):**  
   Zod revisa el JSON: ¿Vino el nombre? ¿El CUIT tiene formato con guiones?  
   * Si algo viene mal: Frena todo inmediatamente y devuelve un `400 Bad Request` explicando el error al frontend.  
   * Si está bien: Deja pasar la petición al controlador.
3. **El Controlador (`controllers/consorcio.controller.ts`):**
   Recibe el `req.body` ya limpio. Llama al servicio: `await this.service.crear(req.body)`. No hace nada más.
4. **El Servicio (`services/consorcio.service.ts`):**
   Es el director del proceso:
   * Le pregunta al repositorio: *"¿Existe ya un consorcio con este CUIT?"* Si ya existe, corta y avisa con un error de conflicto (`409`).
   * Si no existe, crea una nueva instancia del **Modelo** `new Consorcio(datos)`.
   * El modelo verifica sus reglas internas (invariantes).
   * Le dice al repositorio: *"Guardá este consorcio"*.
5. **El Repositorio (`repositories/`):**
   * **En Fase 1 (Mock):** Agrega el consorcio a un array en memoria.
   * **En Fase 2 (Prisma):** Convierte el modelo con el **Mapper** y ejecuta `prisma.consorcio.create(...)`.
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
* **`schema.prisma`:** Es donde escribimos qué tablas existen en la base de datos (`model ConsorcioTable { id String ... }`). Cuando corremos `pnpm exec prisma generate`, Prisma lee este archivo y nos genera los tipos y funciones que usaremos en la Fase 2.
* **`migrations/`:** Cada vez que cambiamos una tabla y corremos `pnpm exec prisma migrate dev`, Prisma genera un archivo `.sql` numerado. Esto hace que si un compañero se baja el proyecto, solo corre un comando y su PostgreSQL local queda idéntico al de los demás.
* **`seeders/seed.ts`:** Es un archivito que llena la base con 3 o 4 consorcios de prueba para que cuando iniciemos el sistema no esté todo vacío.

> [!NOTE]
> **Para el 30/11 (Fase 1):** Esta carpeta ya está creada y configurada en el repositorio, pero la API corre contra repositorios Mock en memoria para cumplir la consigna de no mover la base de datos. En la **Fase 2**, simplemente activamos las tablas y conectamos los repositorios de Prisma.

---

## 6. Ejemplo real completo de referencia (Entidad `Consorcio`)

A continuación vemos cómo queda armada una entidad real de punta a punta. Cada integrante puede tomar este ejemplo como molde exacto para su entidad.

Los archivos usan minúsculas, guiones y un sufijo de responsabilidad; las clases e interfaces mantienen PascalCase, sin prefijo `I` en las interfaces. La regla completa está en [Convenciones de nombres](../CONTRIBUTING.md#convenciones-de-nombres).

### 1. El Validador de Entrada (Zod)
📁 `backend/src/validators/consorcio.schema.ts`
```typescript
import { z } from "zod";

// Definimos la forma exacta que debe tener el JSON que llega por HTTP
export const crearConsorcioSchema = z.object({
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  direccion: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  cuit: z.string().regex(/^\d{2}-\d{8}-\d{1}$/, "El CUIT debe tener formato XX-XXXXXXXX-X"),
});

// TypeScript infiere el tipo automáticamente desde Zod
export type CrearConsorcioInput = z.infer<typeof crearConsorcioSchema>;
```

---

### 2. El Modelo de Negocio
📁 `backend/src/models/consorcio.model.ts`
```typescript
export interface ConsorcioProps {
  id?: string;
  nombre: string;
  direccion: string;
  cuit: string;
  estaActivo?: boolean;
}

export class Consorcio {
  readonly id?: string;
  private _nombre: string;
  private _direccion: string;
  private _cuit: string;
  private _estaActivo: boolean;

  constructor(props: ConsorcioProps) {
    // Validaciones de negocio propias de la entidad
    if (!props.nombre || props.nombre.trim() === "") {
      throw new Error("El consorcio debe tener un nombre válido");
    }

    this.id = props.id;
    this._nombre = props.nombre;
    this._direccion = props.direccion;
    this._cuit = props.cuit;
    this._estaActivo = props.estaActivo ?? true;
  }

  // Getters para leer los valores de forma segura
  get nombre() { return this._nombre; }
  get direccion() { return this._direccion; }
  get cuit() { return this._cuit; }
  get estaActivo() { return this._estaActivo; }

  // Métodos de negocio (cambios de estado controlados)
  public desactivar() {
    this._estaActivo = false;
  }
}
```

---

### 3. La Interfaz del Repositorio (El Contrato)
📁 `backend/src/repositories/consorcio.repository.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";

// Define qué operaciones se pueden hacer con los datos, sin importar la tecnología
export interface ConsorcioRepository {
  findById(id: string): Promise<Consorcio | null>;
  findByCuit(cuit: string): Promise<Consorcio | null>;
  findAll(): Promise<Consorcio[]>;
  save(consorcio: Consorcio): Promise<Consorcio>;
}
```

---

### 4A. El Repositorio Mock (Para la entrega del 30/11)
📁 `backend/src/repositories/mock-consorcio.repository.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import { ConsorcioRepository } from "./consorcio.repository";

// Guarda datos en memoria para el prototipo navegable sin tocar bases de datos
export class MockConsorcioRepository implements ConsorcioRepository {
  private consorcios: Consorcio[] = [
    new Consorcio({
      id: "c1",
      nombre: "Torre Las Heras",
      direccion: "Av. Las Heras 2450",
      cuit: "30-55443322-1",
      estaActivo: true,
    }),
  ];

  async findById(id: string): Promise<Consorcio | null> {
    return this.consorcios.find((c) => c.id === id) || null;
  }

  async findByCuit(cuit: string): Promise<Consorcio | null> {
    return this.consorcios.find((c) => c.cuit === cuit) || null;
  }

  async findAll(): Promise<Consorcio[]> {
    return [...this.consorcios];
  }

  async save(consorcio: Consorcio): Promise<Consorcio> {
    const nuevo = new Consorcio({
      id: consorcio.id || `c${this.consorcios.length + 1}`,
      nombre: consorcio.nombre,
      direccion: consorcio.direccion,
      cuit: consorcio.cuit,
      estaActivo: consorcio.estaActivo,
    });
    this.consorcios.push(nuevo);
    return nuevo;
  }
}
```

---

### 4B. El Mapper y Repositorio Prisma (Para la Fase 2)
📁 `backend/src/mappers/consorcio.mapper.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";

// Traduce entre la tabla de la base de datos y nuestro objeto de negocio
export class ConsorcioMapper {
  static toDomain(raw: any): Consorcio {
    return new Consorcio({
      id: raw.id,
      nombre: raw.name,
      direccion: raw.address,
      cuit: raw.tax_id,
      estaActivo: raw.is_active,
    });
  }

  static toPersistence(entity: Consorcio) {
    return {
      name: entity.nombre,
      address: entity.direccion,
      tax_id: entity.cuit,
      is_active: entity.estaActivo,
    };
  }
}
```

📁 `backend/src/repositories/prisma-consorcio.repository.ts`
```typescript
import { ConsorcioRepository } from "./consorcio.repository";
import { Consorcio } from "../models/consorcio.model";
import { ConsorcioMapper } from "../mappers/consorcio.mapper";
// import { prisma } from "../config/prisma"; // Se habilita en Fase 2

export class PrismaConsorcioRepository implements ConsorcioRepository {
  async findById(id: string): Promise<Consorcio | null> {
    // const record = await prisma.consorcioTable.findUnique({ where: { id } });
    // return record ? ConsorcioMapper.toDomain(record) : null;
    throw new Error("Disponible en Fase 2");
  }

  async findByCuit(cuit: string): Promise<Consorcio | null> {
    throw new Error("Disponible en Fase 2");
  }

  async findAll(): Promise<Consorcio[]> {
    throw new Error("Disponible en Fase 2");
  }

  async save(consorcio: Consorcio): Promise<Consorcio> {
    throw new Error("Disponible en Fase 2");
  }
}
```

---

### 5. El Servicio (Casos de Uso)
📁 `backend/src/services/consorcio.service.ts`
```typescript
import { Consorcio } from "../models/consorcio.model";
import { ConsorcioRepository } from "../repositories/consorcio.repository";
import { CrearConsorcioInput } from "../validators/consorcio.schema";
import { AppError } from "../utils/app.error";

export class ConsorcioService {
  // Recibe la interfaz del repositorio, no una base de datos específica
  constructor(private repository: ConsorcioRepository) {}

  async crear(dto: CrearConsorcioInput): Promise<Consorcio> {
    // 1. Regla de negocio que requiere consultar datos: que no esté repetido el CUIT
    const yaExiste = await this.repository.findByCuit(dto.cuit);
    if (yaExiste) {
      throw new AppError(409, "CONFLICT", "Ya existe un consorcio registrado con ese CUIT");
    }

    // 2. Crea la entidad del modelo (se disparan sus validaciones internas)
    const nuevoConsorcio = new Consorcio({
      nombre: dto.nombre,
      direccion: dto.direccion,
      cuit: dto.cuit,
    });

    // 3. Guarda y retorna
    return await this.repository.save(nuevoConsorcio);
  }

  async obtenerTodos(): Promise<Consorcio[]> {
    return await this.repository.findAll();
  }

  async obtenerPorId(id: string): Promise<Consorcio> {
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
      const resultado = await this.service.obtenerPorId(req.params.id);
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

// 👇 FASE 1: Usamos el Mock para la entrega del 30/11
import { MockConsorcioRepository } from "../repositories/mock-consorcio.repository";
const repository = new MockConsorcioRepository();

// 👇 FASE 2: Para conectar PostgreSQL en el futuro, SOLO cambiamos esa línea por:
// import { PrismaConsorcioRepository } from "../repositories/prisma-consorcio.repository";
// const repository = new PrismaConsorcioRepository();

const service = new ConsorcioService(repository);
const controller = new ConsorcioController(service);

const router = Router();

router.get("/consorcios", controller.listar);
router.get("/consorcios/:id", controller.obtenerPorId);
router.post("/consorcios", controller.crear);

export default router;
```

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

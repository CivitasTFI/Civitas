# Documentación Técnica: Módulo Residentes & Clean Architecture Base (Civitas)

## 1. Información General del Proyecto

* **Proyecto:** Civitas (Web App de Gestión Consorcial para Hoteles y Barrios Privados)
* **Sprint / Tarea:** S1 - API Residentes | Clean Architecture base (Model, Repo Mock, Service, Controller, Routes)
* **Stack Tecnológico:** Node.js, Express, TypeScript

---

## 2. Arquitectura de Capas (Clean Architecture)

Se aplicó el patrón **Clean Architecture** para mantener la lógica de negocio desacoplada de los detalles de infraestructura (servidor HTTP, frameworks y almacenamiento de datos).

```
[ Capa de Presentación ]      -> Router + Controller (Express)
         │
[ Capa de Dominio / Negocio]  -> Service + Entities (Persona / Residente)
         │
[ Capa de Datos / Infra ]     -> ResidenteMockRepository (Interface ResidenteRepository)
```

---

## 3. Modelo de Dominio (`Models`)

Acorde al diagrama relacional del proyecto, la clase `Persona` define los campos base comunes a todos los usuarios, mientras que `Residente` especializa este comportamiento.

### Jerarquía de Clases

* **`Persona` (Clase Abstracta):** Contiene las propiedades protegidas (`protected` / `public`), el getter `Id` y el getter computado `nombreCompleto`.
* **`Residente` (Clase Hija):** Extiende de `Persona` mediante `super()` y expone el método `toJSON()` para dar formato a la respuesta de la API.

---

## 4. Endpoints HTTP y Respuestas

| Método | Ruta | Descripción | HTTP Status |
|---|---|---|---|
| `GET` | `/api/residentes` | Obtiene el listado completo de residentes. | `200 OK` |
| `GET` | `/api/residentes/:id` | Obtiene un residente por su ID. | `200 OK`, `400 Bad Request`, `404 Not Found` |

### Ejemplo de Respuesta Exitosa (`GET /api/residentes/1`)

```json
{
  "success": true,
  "data": {
    "personaId": 1,
    "nombre": "Agustin",
    "apellido": "Tristap",
    "dni": "42888999",
    "email": "agus.trip@civitas.com",
    "telefono": "2914123456",
    "nombreCompleto": "Agustin Tristap"
  }
}
```

## 5. Especificación de Endpoints (CRUD)

| Método | Ruta | Descripción | HTTP Status Exitoso | Body Requerido |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/residentes` | Obtiene el listado completo de residentes. | `200 OK` | N/A |
| `GET` | `/api/residentes/:id` | Obtiene un residente por su ID. | `200 OK` | N/A |
| `POST` | `/api/residentes` | Registra un nuevo residente en el sistema. | `201 Created` | `{ "nombre", "apellido", "dni", "email", "telefono" }` |
| `PUT` | `/api/residentes/:id` | Actualiza datos de un residente existente. | `200 OK` | Objeto parcial (`UpdateResidenteDTO`) |
| `DELETE` | `/api/residentes/:id` | Elimina un residente del sistema. | `200 OK` | N/A |

## 6. Pruebas Unitarias (Jest + Supertest)

Para garantizar la cobertura de la lógica de negocio y los controladores HTTP, implementamos pruebas unitarias sobre el `ResidenteService` y pruebas de integración/controller con `Supertest`.

### 6.1. Instalación de Dependencias de Testing

```bash
npm install --save-dev jest ts-jest @types/jest supertest @types/supertest
npx ts-jest config:init
```

### 6.2. Test de Dominio & Servicio (`tests/unit/ResidenteService.test.ts`)

Prueba las reglas de negocio del servicio aislándolas del transporte HTTP:

```typescript
import { ResidenteService } from '../../src/services/ResidenteService';
import { ResidenteMockRepository } from '../../src/repositories/ResidenteMockRepository';

describe('ResidenteService Unit Tests', () => {
  let service: ResidenteService;
  let repository: ResidenteMockRepository;

  beforeEach(() => {
    repository = new ResidenteMockRepository();
    service = new ResidenteService(repository);
  });

  test('Debería retornar todos los residentes', async () => {
    const residentes = await service.obtenerTodos();
    expect(residentes.length).toBeGreaterThan(0);
    expect(residentes[0]).toHaveProperty('id');
  });

  test('Debería obtener un residente por ID existente', async () => {
    const residente = await service.obtenerPorId(1);
    expect(residente).not.toBeNull();
    expect(residente?.id).toBe(1);
  });

  test('Debería lanzar error si el ID es menor o igual a 0', async () => {
    await expect(service.obtenerPorId(0)).rejects.toThrow('El ID provisto no es válido.');
  });

  test('Debería crear un nuevo residente correctamente', async () => {
    const nuevoDTO = {
      nombre: 'Lucas',
      apellido: 'Pérez',
      dni: '38123456',
      email: 'lucas@civitas.com',
      telefono: '2914000111'
    };
    const creado = await service.crear(nuevoDTO);
    expect(creado.id).toBeDefined();
    expect(creado.nombreCompleto).toBe('Lucas Pérez');
  });

  test('Debería lanzar error al intentar crear sin campos obligatorios', async () => {
    const dtoIncompleto = { nombre: '', apellido: '', dni: '', email: '' };
    await expect(service.crear(dtoIncompleto)).rejects.toThrow('Los campos nombre, apellido, DNI y email son obligatorios.');
  });
});
```

### 6.3. Execución de Tests

Para ejecutar las pruebas en el entorno de desarrollo:

```bash
npm test
```

---

## 7. Configuración de Colección Postman

Para probar la API de forma interactiva, podés exportar el siguiente contenido JSON e importarlo en **Postman** (`File -> Import`):

### `Civitas_Residentes.postman_collection.json`

```json
{
  "info": {
    "name": "Civitas - API Residentes CRUD",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "GET Todos los Residentes",
      "request": {
        "method": "GET",
        "url": { "raw": "http://localhost:3000/api/residentes", "protocol": "http", "host": ["localhost"], "port": "3000", "path": ["api", "residentes"] }
      }
    },
    {
      "name": "GET Residente por ID",
      "request": {
        "method": "GET",
        "url": { "raw": "http://localhost:3000/api/residentes/1", "protocol": "http", "host": ["localhost"], "port": "3000", "path": ["api", "residentes", "1"] }
      }
    },
    {
      "name": "POST Crear Residente",
      "request": {
        "method": "POST",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"nombre\": \"Lucas\",\n  \"apellido\": \"Pérez\",\n  \"dni\": \"38123456\",\n  \"email\": \"lucas@civitas.com\",\n  \"telefono\": \"2914000111\"\n}"
        },
        "url": { "raw": "http://localhost:3000/api/residentes", "protocol": "http", "host": ["localhost"], "port": "3000", "path": ["api", "residentes"] }
      }
    },
    {
      "name": "PUT Actualizar Residente",
      "request": {
        "method": "PUT",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"telefono\": \"2914999888\"\n}"
        },
        "url": { "raw": "http://localhost:3000/api/residentes/1", "protocol": "http", "host": ["localhost"], "port": "3000", "path": ["api", "residentes", "1"] }
      }
    },
    {
      "name": "DELETE Eliminar Residente",
      "request": {
        "method": "DELETE",
        "url": { "raw": "http://localhost:3000/api/residentes/1", "protocol": "http", "host": ["localhost"], "port": "3000", "path": ["api", "residentes", "1"] }
      }
    }
  ]
}
```
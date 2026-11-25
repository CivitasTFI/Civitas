export interface Residente {
  id: string;
  nombre: string;
  dni: string;
  unidad: string;
  tipo: "Propietario" | "Inquilino";
  email: string;
  telefono: string;
  estado: "Activo" | "Inactivo";
  fechaIngreso: string;
}

export const RESIDENTES_MOCK: Residente[] = [
  {
    id: "1",
    nombre: "Alejandro Sabella",
    dni: "4.456.123",
    unidad: "Piso 4 - Dpto B",
    tipo: "Propietario",
    email: "alejandro.sabella@ejemplo.com",
    telefono: "+54 291 456-7890",
    estado: "Activo",
    fechaIngreso: "2024-03-15",
  },
  {
    id: "2",
    nombre: "Carolina Gómez",
    dni: "40.112.987",
    unidad: "Piso 1 - Dpto A",
    tipo: "Inquilino",
    email: "carolina.gomez@ejemplo.com",
    telefono: "+54 291 411-2233",
    estado: "Activo",
    fechaIngreso: "2025-01-10",
  },
  {
    id: "3",
    nombre: "Gonzalo Fernández",
    dni: "35.889.441",
    unidad: "Piso 2 - Dpto C",
    tipo: "Propietario",
    email: "g.fernandez@ejemplo.com",
    telefono: "+54 291 499-8877",
    estado: "Inactivo",
    fechaIngreso: "2022-08-01",
  },
  {
    id: "4",
    nombre: "Lucía Méndez",
    dni: "41.334.210",
    unidad: "Piso 3 - Dpto A",
    tipo: "Inquilino",
    email: "lucia.mendez@ejemplo.com",
    telefono: "+54 291 422-5566",
    estado: "Activo",
    fechaIngreso: "2025-06-20",
  },
  {
    id: "5",
    nombre: "Federico Capusoto",
    dni: "39.771.005",
    unidad: "Piso 5 - Dpto D",
    tipo: "Propietario",
    email: "fede.capusoto@ejemplo.com",
    telefono: "+54 291 433-9900",
    estado: "Activo",
    fechaIngreso: "2023-11-05",
  },
  {
    id: "6",
    nombre: "Valeria Pereyra",
    dni: "36.502.819",
    unidad: "Piso 1 - Dpto B",
    tipo: "Propietario",
    email: "valeria.p@ejemplo.com",
    telefono: "+54 291 477-1122",
    estado: "Activo",
    fechaIngreso: "2021-04-12",
  },
];

// Simula GET /api/residentes
export async function getResidentes(): Promise<Residente[]> {
  return Promise.resolve([...RESIDENTES_MOCK]);
}

// Simula GET /api/residentes/:id
export async function getResidenteById(id: string): Promise<Residente | null> {
  const encontrado = RESIDENTES_MOCK.find((r) => r.id === id);
  return Promise.resolve(encontrado ? { ...encontrado } : null);
}
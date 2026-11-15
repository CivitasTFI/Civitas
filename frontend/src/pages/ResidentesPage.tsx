import { useState } from "react";
import ListLayout, { ListColumn } from "../components/common/ListLayout";
import Paginacion from "../components/common/Paginacion";

export interface Residente {
  id: string;
  nombre: string;
  unidad: string;
  tipo: "Propietario" | "Inquilino";
  email: string;
  telefono: string;
  estado: "Activo" | "Inactivo";
}

// Datos de ejemplo para desarrollo y pruebas
const residentesMock: Residente[] = [
  {
    id: "1",
    nombre: "Pepe Argento",
    unidad: "Piso 4 - Dpto B",
    tipo: "Propietario",
    email: "pepe@ejemplo.com",
    telefono: "+54 291 456-7890",
    estado: "Activo",
  },
  {
    id: "2",
    nombre: "Carolina Gómez",
    unidad: "Piso 1 - Dpto A",
    tipo: "Inquilino",
    email: "carolina.gomez@ejemplo.com",
    telefono: "+54 291 411-2233",
    estado: "Activo",
  },
  {
    id: "3",
    nombre: "Gonzalo Fernández",
    unidad: "Piso 2 - Dpto C",
    tipo: "Propietario",
    email: "g.fernandez@ejemplo.com",
    telefono: "+54 291 499-8877",
    estado: "Inactivo",
  },
];

export default function ResidentesPage() {
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10);
  const [busqueda, setBusqueda] = useState("");

  // Filtrado simple
  const residentesFiltrados = residentesMock.filter(
    (r) =>
      r.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.unidad.toLowerCase().includes(busqueda.toLowerCase())
  );

  const totalRegistros = residentesFiltrados.length;
  const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina) || 1;

  // Paginado local
  const inicio = (paginaActual - 1) * registrosPorPagina;
  const residentesPaginados = residentesFiltrados.slice(
    inicio,
    inicio + registrosPorPagina
  );

  const columnas: ListColumn<Residente>[] = [
    {
      key: "nombre",
      header: "Nombre y Apellido",
      render: (item) => (
        <div>
          <span className="font-bold text-civitas-text block">{item.nombre}</span>
          <span className="text-xs text-civitas-text-muted">{item.email}</span>
        </div>
      ),
    },
    {
      key: "unidad",
      header: "Unidad Funcional",
      render: (item) => (
        <span className="font-semibold text-civitas-text">{item.unidad}</span>
      ),
    },
    {
      key: "tipo",
      header: "Rol",
      render: (item) => (
        <span
          className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-full ${
            item.tipo === "Propietario"
              ? "bg-civitas-primary/15 text-civitas-primary"
              : "bg-civitas-hover text-civitas-text-muted border border-civitas-border"
          }`}
        >
          {item.tipo}
        </span>
      ),
    },
    {
      key: "telefono",
      header: "Contacto",
      render: (item) => (
        <span className="text-civitas-text-muted">{item.telefono}</span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      render: (item) => (
        <span
          className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-full ${
            item.estado === "Activo"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-rose-100 text-rose-800"
          }`}
        >
          {item.estado}
        </span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      render: (item) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert(`Editar residente: ${item.nombre}`)}
            className="text-xs font-bold text-civitas-primary hover:underline"
          >
            Editar
          </button>
        </div>
      ),
    },
  ];

  return (
    <ListLayout
      title="Residentes"
      columns={columnas}
      items={residentesPaginados}
      getRowKey={(item) => item.id}
      emptyMessage="No hay residentes registrados en este consorcio."
      actions={
        <button
          onClick={() => alert("Nuevo residente")}
          className="px-4 py-2 bg-civitas-primary text-white text-xs font-bold rounded-xl shadow-xs hover:opacity-95 transition-opacity"
        >
          + Agregar Residente
        </button>
      }
      toolbar={
        <div className="mb-4 flex items-center gap-3">
          <input
            type="text"
            placeholder="Buscar por nombre o unidad..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPaginaActual(1);
            }}
            className="w-full max-w-sm px-3 py-2 text-xs bg-civitas-surface border border-civitas-control-border rounded-xl text-civitas-text focus:outline-none focus:border-civitas-accent shadow-xs"
          />
        </div>
      }
      pagination={
        <Paginacion
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          totalRegistros={totalRegistros}
          registrosPorPagina={registrosPorPagina}
          alCambiarPagina={(nuevaPagina) => setPaginaActual(nuevaPagina)}
          alCambiarRegistrosPorPagina={(nuevoLimite) => {
            setRegistrosPorPagina(nuevoLimite);
            setPaginaActual(1);
          }}
        />
      }
    />
  );
}
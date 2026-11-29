import { Pencil, Plus, RotateCw, Search } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useMemo, useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import Paginacion from "../components/common/Paginacion";
import { listarResidentes } from "../services/residentes-api.service";
import type { Residente, ResidentesPaginados, ResidentesQuery } from "../types/residente.types";


type RespuestaListado = { consulta: ResidentesQuery; intento: number } & (
  | { estado: "listo"; listado: ResidentesPaginados }
  | { estado: "error"; mensaje: string }
);

export default function ResidentesPage() {
  const [respuesta, setRespuesta] = useState<RespuestaListado>();
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10);

  const [nombreInput, setNombreInput] = useState("");
  const [apellidoInput, setApellidoInput] = useState("");
  const [dniInput, setDniInput] = useState("");
  const [ordenInput, setOrdenInput] = useState<"asc" | "desc">("asc");

  const [filtrosActivos, setFiltrosActivos] = useState<{
    nombre?: string;
    apellido?: string;
    dni?: string;
    order: "asc" | "desc";
  }>({ order: "asc" });

  const [intento, setIntento] = useState(0);
  const consulta = useMemo(() => ({
    page: paginaActual,
    limit: registrosPorPagina,
    nombre: filtrosActivos.nombre,
    apellido: filtrosActivos.apellido,
    dni: filtrosActivos.dni,
    order: filtrosActivos.order,
  }), [paginaActual, registrosPorPagina, filtrosActivos]);
  const actual = respuesta?.consulta === consulta && respuesta.intento === intento
    ? respuesta
    : undefined;
  const cargando = actual === undefined;
  const listado = actual?.estado === "listo" ? actual.listado : undefined;
  const error = actual?.estado === "error" ? actual.mensaje : null;
  const totalRegistros = listado?.meta.total ?? 0;
  const totalPaginas = listado?.meta.totalPages ?? 1;

  useEffect(() => {
    let activo = true;

    listarResidentes(consulta)
      .then((listado) => {
        if (activo) setRespuesta({ consulta, intento, estado: "listo", listado });
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setRespuesta({
          consulta,
          intento,
          estado: "error",
          mensaje: err instanceof Error && err.message
            ? err.message
            : "No se pudo cargar el listado de residentes.",
        });
      });

    return () => {
      activo = false;
    };
  }, [consulta, intento]);

  const manejarFiltrar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nombreLimpio = nombreInput.trim();
    const apellidoLimpio = apellidoInput.trim();
    const dniLimpio = dniInput.trim();

    setFiltrosActivos({
      nombre: nombreLimpio || undefined,
      apellido: apellidoLimpio || undefined,
      dni: dniLimpio || undefined,
      order: ordenInput,
    });
    setPaginaActual(1);
  };

  const manejarLimpiar = () => {
    setNombreInput("");
    setApellidoInput("");
    setDniInput("");
    setOrdenInput("asc");
    setFiltrosActivos({ order: "asc" });
    setPaginaActual(1);
  };

  const columnas: ListColumn<Residente>[] = [
    {
      key: "personaId",
      header: "ID",
      render: (item) => (
        <span className="tabular-nums text-xs text-civitas-text-muted">#{item.personaId}</span>
      ),
    },
    {
      key: "nombreCompleto",
      header: "Nombre y Apellido",
      render: (item) => (
        <div>
          <Link
            to={`/residentes/${item.personaId}`}
            className="font-bold text-civitas-text hover:text-civitas-primary hover:underline block"
          >
            {item.nombreCompleto || `${item.nombre} ${item.apellido}`}
          </Link>
          <span className="text-xs text-civitas-text-muted">{item.email}</span>
        </div>
      ),
    },
    {
      key: "dni",
      header: "DNI",
      render: (item) => (
        <span className="tabular-nums text-xs font-semibold text-civitas-text">{item.dni}</span>
      ),
    },
    {
      key: "telefono",
      header: "Teléfono",
      render: (item) => (
        <span className="text-civitas-text-muted">{item.telefono || "—"}</span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      render: (item) => (
        <div className="flex items-center gap-3">
          <Link
            to={`/residentes/${item.personaId}`}
            className="text-xs font-semibold text-civitas-text hover:text-civitas-text hover:underline"
          >
            Ver detalle
          </Link>
          <Link
            to={`/residentes/${item.personaId}/editar`}
            className="civitas-link inline-flex items-center gap-1.5 text-sm"
          >
            <Pencil size={16} aria-hidden="true" />
            Editar
          </Link>
        </div>
      ),
    },
  ];

  return (
    <ListLayout
      title="Residentes"
      columns={columnas}
      items={listado?.data ?? []}
      getRowKey={(item) => item.personaId}
      emptyMessage={
        consulta.nombre || consulta.apellido || consulta.dni
          ? "No hay residentes registrados que coincidan con la búsqueda."
          : "No hay residentes registrados."
      }
      content={
        cargando ? (
          <p role="status" className="civitas-feedback">Cargando residentes...</p>
        ) : error ? (
          <div className="civitas-panel space-y-4 p-4 sm:p-6">
            <p role="alert" data-tone="danger" className="civitas-feedback">{error}</p>
            <Boton icono={RotateCw} onClick={() => setIntento((v) => v + 1)}>
              Reintentar
            </Boton>
          </div>
        ) : undefined
      }
      actions={
        <Link
          to="/residentes/nuevo"
          className="civitas-btn civitas-btn-primary"
        >
          <Plus size={16} aria-hidden="true" />
          Agregar Residente
        </Link>
      }
      toolbar={
        <div className="mb-4 space-y-3">
          <form
            onSubmit={manejarFiltrar}
            aria-label="Filtrar residentes"
            className="civitas-toolbar"
          >
            <label className="grid min-w-0 flex-1 basis-40 gap-2 text-sm font-medium">
              Nombre
              <input
                type="text"
                value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                placeholder="Ej. Ana"
                className="civitas-control w-full"
              />
            </label>

            <label className="grid min-w-0 flex-1 basis-40 gap-2 text-sm font-medium">
              Apellido
              <input
                type="text"
                value={apellidoInput}
                onChange={(e) => setApellidoInput(e.target.value)}
                placeholder="Ej. Pérez"
                className="civitas-control w-full"
              />
            </label>

            <label className="grid min-w-0 flex-1 basis-40 gap-2 text-sm font-medium">
              DNI
              <input
                type="text"
                value={dniInput}
                onChange={(e) => setDniInput(e.target.value)}
                placeholder="DNI exacto"
                className="civitas-control w-full"
              />
            </label>

            <label className="grid min-w-0 flex-1 basis-40 gap-2 text-sm font-medium">
              Orden por ID
              <select
                value={ordenInput}
                onChange={(e) => setOrdenInput(e.target.value as "asc" | "desc")}
                className="civitas-control w-full"
              >
                <option value="asc">Ascendente (1 → 9)</option>
                <option value="desc">Descendente (9 → 1)</option>
              </select>
            </label>

            <div className="flex items-center gap-2">
              <Boton
                icono={Search}
                type="submit"
              >
                Buscar
              </Boton>
              <Boton
                type="button"
                onClick={manejarLimpiar}
              >
                Limpiar
              </Boton>
            </div>
          </form>

          {!cargando && !error && (
            <p className="m-0 text-xs text-civitas-text-muted">
              Total de residentes: <strong>{totalRegistros}</strong>
            </p>
          )}
        </div>
      }
      pagination={listado && (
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
      )}
    />
  );
}

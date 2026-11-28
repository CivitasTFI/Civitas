import { useEffect, useMemo, useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import Paginacion from "../components/common/Paginacion";
import { listarResidentes } from "../services/residentes-api.service";
import type { Residente, ResidentesPaginados, ResidentesQuery } from "../types/residente.types";

const linkClassName =
  "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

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
        <span className="font-mono text-xs text-civitas-text-muted">#{item.personaId}</span>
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
        <span className="font-mono text-xs font-semibold text-civitas-text">{item.dni}</span>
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
            className="text-xs font-semibold text-civitas-text-secondary hover:text-civitas-text hover:underline"
          >
            Ver detalle
          </Link>
          <Link
            to={`/residentes/${item.personaId}/editar`}
            className="text-xs font-bold text-civitas-primary hover:underline"
          >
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
        cargando
          ? "Cargando residentes..."
          : "No hay residentes registrados que coincidan con la búsqueda."
      }
      actions={
        <Link
          to="/residentes/nuevo"
          className="px-4 py-2 bg-civitas-primary text-white text-xs font-bold rounded-xl shadow-xs hover:opacity-95 transition-opacity no-underline"
        >
          + Agregar Residente
        </Link>
      }
      toolbar={
        <div className="mb-4 space-y-3">
          <form
            onSubmit={manejarFiltrar}
            aria-label="Filtrar residentes"
            className="flex flex-wrap items-end gap-3"
          >
            <label className="flex flex-col gap-1 text-xs font-semibold text-civitas-text">
              Nombre
              <input
                type="text"
                value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                placeholder="Ej. Ana"
                className="px-3 py-1.5 text-xs bg-civitas-surface border border-civitas-control-border rounded-xl text-civitas-text"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-civitas-text">
              Apellido
              <input
                type="text"
                value={apellidoInput}
                onChange={(e) => setApellidoInput(e.target.value)}
                placeholder="Ej. Pérez"
                className="px-3 py-1.5 text-xs bg-civitas-surface border border-civitas-control-border rounded-xl text-civitas-text"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-civitas-text">
              DNI
              <input
                type="text"
                value={dniInput}
                onChange={(e) => setDniInput(e.target.value)}
                placeholder="DNI exacto"
                className="px-3 py-1.5 text-xs bg-civitas-surface border border-civitas-control-border rounded-xl text-civitas-text"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-civitas-text">
              Orden por ID
              <select
                value={ordenInput}
                onChange={(e) => setOrdenInput(e.target.value as "asc" | "desc")}
                className="px-3 py-1.5 text-xs bg-civitas-surface border border-civitas-control-border rounded-xl text-civitas-text"
              >
                <option value="asc">Ascendente (1 → 9)</option>
                <option value="desc">Descendente (9 → 1)</option>
              </select>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-civitas-primary text-white text-xs font-bold rounded-xl hover:opacity-95"
              >
                Buscar
              </button>
              <button
                type="button"
                onClick={manejarLimpiar}
                className="px-3.5 py-1.5 border border-civitas-control-border bg-white text-civitas-text-secondary text-xs font-semibold rounded-xl hover:bg-civitas-hover"
              >
                Limpiar
              </button>
            </div>
          </form>

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setIntento((v) => v + 1)}
                className={linkClassName}
              >
                Reintentar
              </button>
            </div>
          )}

          {!cargando && !error && (
            <p className="m-0 text-xs text-civitas-text-muted">
              Total de residentes: <strong>{totalRegistros}</strong>
            </p>
          )}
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

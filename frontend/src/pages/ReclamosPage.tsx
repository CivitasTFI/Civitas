import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import ReclamosPagination from "../components/reclamos/ReclamosPagination";
import { listarReclamos, eliminarReclamo } from "../services/reclamos-api.service";
import {
  estadosReclamo,
  tiposReclamo,
  type EstadoReclamo,
  type Reclamo,
  type ReclamosPaginados,
  type ReclamosQuery,
  type TipoReclamo,
} from "../types/reclamo.types";
import { getErrorMessage } from "../services/http-client.service";


type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: ReclamosPaginados }
  | { estado: "error" };

const linkClassName =
  "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const inputClassName =
  "w-full min-w-0 rounded-md border border-solid border-civitas-control-border bg-white px-3 py-2.5 text-civitas-text [font:inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const primaryButtonClassName =
  "cursor-pointer rounded-md border border-solid border-civitas-accent bg-civitas-accent px-3.5 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

function esEnteroPositivo(valor: string) {
  return /^\d+$/.test(valor) && Number.isSafeInteger(Number(valor)) && Number(valor) > 0;
}

function leerEntero(params: URLSearchParams, nombre: string, valorPredeterminado?: number) {
  const valor = params.get(nombre);
  if (valor === null) return valorPredeterminado;

  if (!esEnteroPositivo(valor)) {
    throw new Error(`El parámetro ${nombre} debe ser un entero seguro positivo`);
  }
  return Number(valor);
}

function leerConsulta(search: string): ReclamosQuery {
  const params = new URLSearchParams(search);

  const estado = params.get("estado") ?? undefined;
  const tipo = params.get("tipo_reclamo") ?? undefined;

  if (estado && !estadosReclamo.some((opcion) => opcion === estado)) {
    throw new Error("Estado inválido");
  }

  if (tipo && !tiposReclamo.some((opcion) => opcion === tipo)) {
    throw new Error("Tipo de reclamo inválido");
  }

  const fechaDesde = params.get("fecha_desde") || undefined;
  const fechaHasta = params.get("fecha_hasta") || undefined;

  if (
    (fechaDesde && Number.isNaN(Date.parse(fechaDesde))) ||
    (fechaHasta && Number.isNaN(Date.parse(fechaHasta)))
  ) {
    throw new Error("Fecha inválida");
  }

  if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) {
    throw new Error("La fecha desde no puede ser posterior a la fecha hasta");
  }

  return {
    page: leerEntero(params, "page", 1),
    limit: leerEntero(params, "limit", 10),
    titulo: params.get("titulo")?.trim() || undefined,
    estado: (estado as EstadoReclamo) || undefined,
    tipo_reclamo: (tipo as TipoReclamo) || undefined,
    unidad_funcional_id: leerEntero(params, "unidad_funcional_id"),
    fecha_desde: fechaDesde,
    fecha_hasta: fechaHasta,
  };
}

export default function ReclamosPage() {
  const { search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [listado, setListado] = useState<EstadoListado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  const [titulo, setTitulo] = useState(() => searchParams.get("titulo") ?? "");
  const [estado, setEstado] = useState(() => searchParams.get("estado") ?? "");
  const [tipo, setTipo] = useState(() => searchParams.get("tipo_reclamo") ?? "");
  const [unidad, setUnidad] = useState(() => searchParams.get("unidad_funcional_id") ?? "");
  const [fechaDesde, setFechaDesde] = useState(() => searchParams.get("fecha_desde") ?? "");
  const [fechaHasta, setFechaHasta] = useState(() => searchParams.get("fecha_hasta") ?? "");

  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [errorEliminar, setErrorEliminar] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(search);
    setTitulo(params.get("titulo") ?? "");
    setEstado(params.get("estado") ?? "");
    setTipo(params.get("tipo_reclamo") ?? "");
    setUnidad(params.get("unidad_funcional_id") ?? "");
    setFechaDesde(params.get("fecha_desde") ?? "");
    setFechaHasta(params.get("fecha_hasta") ?? "");
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setListado({ estado: "cargando" });

    try {
      listarReclamos(leerConsulta(search), { signal: controller.signal })
        .then((resultado) => {
          if (!controller.signal.aborted) {
            setListado({ estado: "listo", resultado });
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setListado({ estado: "error" });
          }
        });
    } catch {
      setListado({ estado: "error" });
    }

    return () => controller.abort();
  }, [search, intento]);

  const aplicarFiltros = (nuevosFiltros: {
    titulo: string;
    estado: string;
    tipo: string;
    unidad: string;
    fechaDesde: string;
    fechaHasta: string;
  }) => {
    const params = new URLSearchParams(search);
    const tituloLimpio = nuevosFiltros.titulo.trim();
    const unidadLimpia = nuevosFiltros.unidad.trim();

    const valores: Record<string, string> = {
      titulo: tituloLimpio,
      estado: nuevosFiltros.estado,
      tipo_reclamo: nuevosFiltros.tipo,
      unidad_funcional_id: unidadLimpia,
      fecha_desde: nuevosFiltros.fechaDesde,
      fecha_hasta: nuevosFiltros.fechaHasta,
    };

    Object.entries(valores).forEach(([clave, valor]) => {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    });

    params.set("page", "1");
    const limite = searchParams.get("limit");
    params.set("limit", limite !== null && esEnteroPositivo(limite) ? limite : "10");

    setTitulo(tituloLimpio);
    setEstado(nuevosFiltros.estado);
    setTipo(nuevosFiltros.tipo);
    setUnidad(unidadLimpia);
    setFechaDesde(nuevosFiltros.fechaDesde);
    setFechaHasta(nuevosFiltros.fechaHasta);

    if (params.toString() === searchParams.toString()) {
      setIntento((actual) => actual + 1);
    } else {
      setSearchParams(params);
    }
  };

  const buscar: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    aplicarFiltros({
      titulo,
      estado,
      tipo,
      unidad,
      fechaDesde,
      fechaHasta,
    });
  };

  const cambiarPaginacion = (page: number, limit: number) => {
    const params = new URLSearchParams(search);
    params.set("page", String(page));
    params.set("limit", String(limit));
    setSearchParams(params);
  };

  const manejarEliminar = async (reclamo: Reclamo) => {
    if (eliminandoId !== null) return;
    const confirmar = window.confirm(
      `¿Estás seguro de que querés eliminar el reclamo "${reclamo.titulo}"?`
    );

    if (!confirmar) return;

    setEliminandoId(reclamo.id);
    setErrorEliminar("");

    try {
      await eliminarReclamo(reclamo.id);

      // Volvemos a cargar el listado.
      setIntento((actual) => actual + 1);
    } catch (error: unknown) {
      setErrorEliminar(getErrorMessage(error));
    } finally {
      setEliminandoId(null);
    }
  };

  const filtros = (
    <form
      aria-label="Buscar reclamos"
      onSubmit={buscar}
      className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-solid border-civitas-border bg-white p-4"
    >
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Título
        <input
          type="text"
          value={titulo}
          onChange={(event) => setTitulo(event.currentTarget.value)}
          className={inputClassName}
          placeholder="Buscar por título..."
        />
      </label>

      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Estado
        <select
          value={estado}
          onChange={(event) => setEstado(event.currentTarget.value)}
          className={inputClassName}
        >
          <option value="">Todos los estados</option>
          <option value="Abierto">Abierto</option>
          <option value="En Licitacion">En Licitación</option>
          <option value="Adjudicado">Adjudicado</option>
          <option value="En Tramite Admin">En trámite administrativo</option>
          <option value="Resuelto">Resuelto</option>
          <option value="Cancelado">Cancelado</option>
        </select>
      </label>

      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Tipo de reclamo
        <select
          value={tipo}
          onChange={(event) => setTipo(event.currentTarget.value)}
          className={inputClassName}
        >
          <option value="">Todos los tipos</option>
          <option value="Mantenimiento">Mantenimiento</option>
          <option value="Convivencia">Convivencia</option>
        </select>
      </label>

      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Unidad funcional
        <input
          type="number"
          min={1}
          step={1}
          value={unidad}
          onChange={(event) => setUnidad(event.currentTarget.value)}
          className={inputClassName}
          placeholder="ID de unidad"
        />
      </label>

      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Fecha desde
        <input
          type="date"
          value={fechaDesde}
          max={fechaHasta || undefined}
          onChange={(event) => setFechaDesde(event.currentTarget.value)}
          className={inputClassName}
        />
      </label>

      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Fecha hasta
        <input
          type="date"
          value={fechaHasta}
          min={fechaDesde || undefined}
          onChange={(event) => setFechaHasta(event.currentTarget.value)}
          className={inputClassName}
        />
      </label>

      <button type="submit" className={primaryButtonClassName}>
        Buscar
      </button>

      <button
        type="button"
        onClick={() =>
          aplicarFiltros({
            titulo: "",
            estado: "",
            tipo: "",
            unidad: "",
            fechaDesde: "",
            fechaHasta: "",
          })
        }
        className="cursor-pointer rounded-md border border-solid border-civitas-control-border bg-white px-3.5 py-2.5 text-civitas-text-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        Limpiar filtros
      </button>
    </form>
  );

  const columns: ListColumn<Reclamo>[] = [
    {
      key: "id",
      header: "ID",
      render: (reclamo) => reclamo.id,
    },
    {
      key: "titulo",
      header: "Título",
      render: (reclamo) => (
        <Link
          to={{
            pathname: `/reclamos/${reclamo.id}`,
            search,
          }}
          className={linkClassName}
        >
          {reclamo.titulo}
        </Link>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      render: (reclamo) => reclamo.estado,
    },
    {
      key: "tipo_reclamo",
      header: "Tipo",
      render: (reclamo) => reclamo.tipo_reclamo,
    },
    {
      key: "unidad_funcional_id",
      header: "Unidad funcional",
      render: (reclamo) => reclamo.unidad_funcional_id,
    },
    {
      key: "fecha_creacion",
      header: "Fecha de creación",
      render: (reclamo) => new Date(reclamo.fecha_creacion).toLocaleDateString("es-AR"),
    },
    {
      key: "acciones",
      header: "Acciones",
      render: (reclamo) => (
        <button
          type="button"
          onClick={() => manejarEliminar(reclamo)}
          aria-label={`Eliminar reclamo ${reclamo.titulo}`}
          disabled={eliminandoId !== null}
          className="cursor-pointer rounded-md border border-solid border-red-600 px-3 py-2 text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {eliminandoId === reclamo.id ? "Eliminando..." : "Eliminar"}
        </button>
      ),
    },
  ];

  const content =
    listado.estado === "cargando" ? (
      <p role="status" className="m-0 text-civitas-text-muted">
        Cargando reclamos...
      </p>
    ) : listado.estado === "error" ? (
      <div className="rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
        <p role="alert" className="m-0 mb-4">
          No se pudieron cargar los reclamos
        </p>
        <button
          type="button"
          onClick={() => setIntento((actual) => actual + 1)}
          className={primaryButtonClassName}
        >
          Reintentar
        </button>
      </div>
    ) : undefined;

  return (
    <>
      {errorEliminar && (
        <p role="alert" className="mb-4">
          No se pudo eliminar el reclamo: {errorEliminar}
        </p>
      )}
      <ListLayout
        title="Reclamos"
        columns={columns}
        items={listado.estado === "listo" ? listado.resultado.data : []}
        getRowKey={(reclamo) => reclamo.id}
        actions={
          <Link to={{ pathname: "/reclamos/nuevo", search }} className={linkClassName}>
            Nuevo Reclamo
          </Link>
        }
        toolbar={filtros}
        content={content}
        emptyMessage="No hay reclamos para mostrar"
      />
      {listado.estado === "listo" && (
        <ReclamosPagination resultado={listado.resultado} onChange={cambiarPaginacion} />
      )}

    </>
  );
}

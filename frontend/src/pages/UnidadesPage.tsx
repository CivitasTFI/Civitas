import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import UnidadesPagination from "../components/unidades/UnidadesPagination";
import { apiService } from "../services/ApiService";
import type { UnidadFuncional, UnidadesPaginadas, UnidadesQuery } from "../types/UnidadFuncional.types";

type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: UnidadesPaginadas }
  | { estado: "error"; mensaje: string };

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const inputClassName = "w-full min-w-0 rounded-md border border-solid border-civitas-control-border bg-white px-3 py-2.5 text-civitas-text [font:inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const primaryButtonClassName = "cursor-pointer rounded-md border border-solid border-civitas-accent bg-civitas-accent px-3.5 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

function leerEntero(params: URLSearchParams, nombre: string, valorPredeterminado?: number) {
  const valor = params.get(nombre);
  if (valor === null) return valorPredeterminado;

  const numero = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
    throw new Error(`El parámetro ${nombre} debe ser un entero seguro positivo`);
  }
  return numero;
}

function leerConsulta(search: string): UnidadesQuery {
  const params = new URLSearchParams(search);
  const sortBy = params.get("sortBy") ?? "id";
  const order = params.get("order") ?? "asc";
  if (sortBy !== "id" && sortBy !== "consorcio_id") throw new Error("Ordenamiento inválido");
  if (order !== "asc" && order !== "desc") throw new Error("Dirección de ordenamiento inválida");

  return {
    page: leerEntero(params, "page", 1),
    limit: leerEntero(params, "limit", 10),
    sortBy,
    order,
    consorcio_id: leerEntero(params, "consorcio_id"),
    piso_dpto: params.get("piso_dpto")?.trim() || undefined,
  };
}

export default function UnidadesPage() {
  const { search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [piso, setPiso] = useState(() => searchParams.get("piso_dpto") ?? "");
  const [consorcio, setConsorcio] = useState(() => searchParams.get("consorcio_id") ?? "");
  const [listado, setListado] = useState<EstadoListado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(search);
    setPiso(params.get("piso_dpto") ?? "");
    setConsorcio(params.get("consorcio_id") ?? "");
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setListado({ estado: "cargando" });

    try {
      const consulta = leerConsulta(search);
      apiService
        .getUnidades(consulta, { signal: controller.signal })
        .then((resultado) => {
          if (!controller.signal.aborted) setListado({ estado: "listo", resultado });
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setListado({
              estado: "error",
              mensaje: error instanceof Error ? error.message : "No se pudieron cargar las unidades funcionales.",
            });
          }
        });
    } catch (error: unknown) {
      setListado({
        estado: "error",
        mensaje: error instanceof Error ? error.message : "Parámetros de búsqueda inválidos.",
      });
    }

    return () => controller.abort();
  }, [search, intento]);

  const aplicarFiltros = (nuevoPiso: string, nuevoConsorcio: string) => {
    const params = new URLSearchParams(search);
    const texto = nuevoPiso.trim();
    if (texto) params.set("piso_dpto", texto);
    else params.delete("piso_dpto");
    if (nuevoConsorcio) params.set("consorcio_id", String(Number(nuevoConsorcio)));
    else params.delete("consorcio_id");
    params.set("page", "1");
    params.set("limit", searchParams.get("limit") ?? "10");

    setPiso(texto);
    setConsorcio(nuevoConsorcio ? String(Number(nuevoConsorcio)) : "");
    if (params.toString() === searchParams.toString()) {
      setIntento((actual) => actual + 1);
    } else {
      setSearchParams(params);
    }
  };

  const buscar: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    aplicarFiltros(piso, consorcio);
  };

  const cambiarPaginacion = (page: number, limit: number) => {
    const params = new URLSearchParams(search);
    params.set("page", String(page));
    params.set("limit", String(limit));
    setSearchParams(params);
  };

  const filtros = (
    <form
      aria-label="Buscar unidades funcionales"
      onSubmit={buscar}
      className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-solid border-civitas-border bg-white p-4"
    >
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Piso y departamento
        <input
          type="text"
          name="piso_dpto"
          value={piso}
          onChange={(event) => setPiso(event.currentTarget.value)}
          className={inputClassName}
        />
      </label>
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        ID de consorcio
        <input
          type="number"
          name="consorcio_id"
          min={1}
          max={Number.MAX_SAFE_INTEGER}
          step={1}
          value={consorcio}
          onChange={(event) => setConsorcio(event.currentTarget.value)}
          className={inputClassName}
        />
      </label>
      <button type="submit" className={primaryButtonClassName}>Buscar</button>
      <button
        type="button"
        onClick={() => aplicarFiltros("", "")}
        className="cursor-pointer rounded-md border border-solid border-civitas-control-border bg-white px-3.5 py-2.5 text-civitas-text-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        Limpiar filtros
      </button>
    </form>
  );

  const nuevaUnidad = (
    <Link
      to={{ pathname: "/unidades/nueva", search }}
      className={linkClassName}
    >
      Nueva unidad funcional
    </Link>
  );

  const columns: ListColumn<UnidadFuncional>[] = [
    { key: "id", header: "ID", render: (unidad) => unidad.id },
    {
      key: "piso_dpto",
      header: "Piso y departamento",
      render: (unidad) => (
        <Link
          to={{ pathname: `/unidades/${unidad.id}`, search }}
          className={linkClassName}
        >
          {unidad.piso_dpto}
        </Link>
      ),
    },
    { key: "consorcio_id", header: "Consorcio", render: (unidad) => unidad.consorcio_id },
  ];

  const content = listado.estado === "cargando" ? (
    <p role="status" className="m-0 text-civitas-text-muted">
      Cargando unidades…
    </p>
  ) : listado.estado === "error" ? (
    <div className="rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
      <p role="alert" className="m-0 mb-4">
        No se pudieron cargar las unidades funcionales.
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
      <ListLayout
        title="Unidades funcionales"
        columns={columns}
        items={listado.estado === "listo" ? listado.resultado.data : []}
        getRowKey={(unidad) => unidad.id}
        actions={nuevaUnidad}
        toolbar={filtros}
        content={content}
        emptyMessage="No hay unidades funcionales para mostrar."
      />
      {listado.estado === "listo" && (
        <UnidadesPagination resultado={listado.resultado} onChange={cambiarPaginacion} />
      )}
    </>
  );
}
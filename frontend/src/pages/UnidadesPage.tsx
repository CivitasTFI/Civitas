import { Plus, RotateCw, Search } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import UnidadesPagination from "../components/unidades/UnidadesPagination";
import { listarUnidades } from "../services/unidades-api.service";
import type { UnidadFuncional, UnidadesPaginadas, UnidadesQuery } from "../types/unidad-funcional.types";

type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: UnidadesPaginadas }
  | { estado: "error" };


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
      listarUnidades(leerConsulta(search), { signal: controller.signal })
        .then((resultado) => {
          if (!controller.signal.aborted) setListado({ estado: "listo", resultado });
        })
        .catch(() => {
          if (!controller.signal.aborted) setListado({ estado: "error" });
        });
    } catch {
      setListado({ estado: "error" });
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
      className="civitas-toolbar"
    >
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Piso y departamento
        <input
          type="text"
          name="piso_dpto"
          value={piso}
          onChange={(event) => setPiso(event.currentTarget.value)}
          className="civitas-control w-full"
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
          className="civitas-control w-full"
        />
      </label>
      <Boton icono={Search} type="submit">Buscar</Boton>
      <Boton
        type="button"
        onClick={() => aplicarFiltros("", "")}
      >
        Limpiar filtros
      </Boton>
    </form>
  );

  const nuevaUnidad = (
    <Link
      to={{ pathname: "/unidades/nueva", search }}
      className="civitas-btn civitas-btn-primary"
    >
      <Plus size={16} aria-hidden="true" />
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
          className="civitas-link"
        >
          {unidad.piso_dpto}
        </Link>
      ),
    },
    { key: "consorcio_id", header: "Consorcio", render: (unidad) => unidad.consorcio_id },
  ];

  const content = listado.estado === "cargando" ? (
    <p role="status" className="civitas-feedback">
      Cargando unidades…
    </p>
  ) : listado.estado === "error" ? (
    <div className="civitas-panel p-4 sm:p-6">
      <p role="alert" data-tone="danger" className="civitas-feedback mb-4">
        No se pudieron cargar las unidades funcionales.
      </p>
      <Boton
        icono={RotateCw}
        type="button"
        onClick={() => setIntento((actual) => actual + 1)}
      >
        Reintentar
      </Boton>
    </div>
  ) : undefined;

  return (
    <ListLayout
      title="Unidades funcionales"
      columns={columns}
      items={listado.estado === "listo" ? listado.resultado.data : []}
      getRowKey={(unidad) => unidad.id}
      actions={nuevaUnidad}
      toolbar={filtros}
      content={content}
      emptyMessage={
        searchParams.get("piso_dpto") || searchParams.get("consorcio_id")
          ? "No hay unidades funcionales que coincidan con la búsqueda."
          : "No hay unidades funcionales para mostrar."
      }
      pagination={listado.estado === "listo" && (
        <UnidadesPagination resultado={listado.resultado} onChange={cambiarPaginacion} />
      )}
    />
  );
}

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import { listarUnidades } from "../services/unidadesApi";
import type { UnidadFuncional, UnidadesPaginadas } from "../types/unidad";

type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: UnidadesPaginadas }
  | { estado: "error" };

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

export default function UnidadesPage() {
  const { search } = useLocation();
  const [listado, setListado] = useState<EstadoListado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setListado({ estado: "cargando" });

    listarUnidades({}, { signal: controller.signal })
      .then((resultado) => {
        if (!controller.signal.aborted) setListado({ estado: "listo", resultado });
      })
      .catch(() => {
        if (!controller.signal.aborted) setListado({ estado: "error" });
      });

    return () => controller.abort();
  }, [intento]);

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
        className="cursor-pointer rounded-md border border-solid border-civitas-accent bg-civitas-accent px-3.5 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        Reintentar
      </button>
    </div>
  ) : undefined;

  return (
    <ListLayout
      title="Unidades funcionales"
      columns={columns}
      items={listado.estado === "listo" ? listado.resultado.data : []}
      getRowKey={(unidad) => unidad.id}
      actions={nuevaUnidad}
      content={content}
      emptyMessage="No hay unidades funcionales para mostrar."
    />
  );
}

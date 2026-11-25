import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { apiService } from "../services/ApiService";
import type { UnidadFuncional } from "../types/UnidadFuncional.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; unidad: UnidadFuncional }
  | { estado: "no-encontrada" }
  | { estado: "error" };

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

export default function UnidadDetailPage() {
  const { id } = useParams();
  const { search, state } = useLocation();
  const numeroId = Number(id);
  const idValido = id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const guardado: { id?: number; operacion?: string } | undefined = state?.unidadGuardada;
  const operacionGuardado = guardado?.id === numeroId ? guardado.operacion : undefined;
  const confirmacion = operacionGuardado === "alta"
    ? "Unidad funcional creada correctamente."
    : operacionGuardado === "edicion"
      ? "Unidad funcional actualizada correctamente."
      : undefined;
  const [detalle, setDetalle] = useState<EstadoDetalle & { id?: string }>({ id, estado: "cargando" });
  const [intento, setIntento] = useState(0);

 useEffect(() => {
  if (!idValido) return;

  const controller = new AbortController();
  setDetalle({ id, estado: "cargando" });

  apiService
      .getUnidad(numeroId, { signal: controller.signal })
      .then((unidad) => {
      if (!controller.signal.aborted) {
        setDetalle({ id, estado: "listo", unidad });
      }
    })
    .catch((error: unknown) => {
      if (controller.signal.aborted) return;

      const mensaje = error instanceof Error ? error.message.toLowerCase() : "";
      const es404 =
        mensaje.includes("404") ||
        mensaje.includes("no encontrad") ||
        mensaje.includes("not found");

      setDetalle({ id, estado: es404 ? "no-encontrada" : "error" });
    });

  return () => controller.abort();
}, [id, numeroId, idValido, intento]);

  const actual: EstadoDetalle = detalle.id === id ? detalle : { estado: "cargando" };
  const unidad = idValido && actual.estado === "listo" ? actual.unidad : undefined;
  const mensaje = !idValido
    ? "ID de unidad funcional inválido."
    : actual.estado === "no-encontrada"
      ? "Unidad funcional no encontrada."
      : actual.estado === "error"
        ? "No se pudo cargar la unidad funcional."
        : undefined;

  return (
    <>
      <h1 className="mb-6">Detalle de unidad funcional</h1>
      {confirmacion && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">{confirmacion}</p>
      )}
      {idValido && actual.estado === "cargando" && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">
          Cargando unidad…
        </p>
      )}
      {mensaje && (
        <div className="mb-6 rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
          <p role="alert" className="m-0">{mensaje}</p>
          {idValido && actual.estado === "error" && (
            <button
              type="button"
              onClick={() => setIntento((valor) => valor + 1)}
              className="mt-4 cursor-pointer rounded-md border border-solid border-civitas-accent bg-civitas-accent px-3.5 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
            >
              Reintentar
            </button>
          )}
        </div>
      )}
      {unidad && (
        <section
          aria-labelledby="unidad-information-title"
          className="mb-6 max-w-[760px] rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4"
        >
          <h2 id="unidad-information-title" className="m-0 mb-6 text-lg/[1.3] font-bold">
            Datos de la unidad funcional
          </h2>
          <dl className="m-0 grid grid-cols-3 gap-6 [@media(width<=600px)]:grid-cols-1 [@media(width<=600px)]:gap-4">
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">ID</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{unidad.id}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Piso y departamento</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{unidad.piso_dpto}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Consorcio</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{unidad.consorcio_id}</dd>
            </div>
          </dl>
        </section>
      )}
      <div className="flex flex-wrap gap-4">
        {unidad && (
          <Link
            to={{ pathname: `/unidades/${id}/editar`, search }}
            className={linkClassName}
          >
            Editar unidad
          </Link>
        )}
        <Link
          to={{ pathname: "/unidades", search }}
          className={linkClassName}
        >
          Volver al listado
        </Link>
      </div>
    </>
  );
}

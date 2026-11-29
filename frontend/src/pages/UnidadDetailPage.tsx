import { RotateCw } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { obtenerUnidad } from "../services/unidades-api.service";
import { ApiError } from "../services/http-client.service";
import type { UnidadFuncional } from "../types/unidad-funcional.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; unidad: UnidadFuncional }
  | { estado: "no-encontrada" }
  | { estado: "error" };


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
    obtenerUnidad(numeroId, { signal: controller.signal })
      .then((unidad) => {
        if (!controller.signal.aborted) setDetalle({ id, estado: "listo", unidad });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado = error instanceof ApiError && error.status === 404
          ? "no-encontrada"
          : "error";
        setDetalle({ id, estado });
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
        <p role="status" data-tone="success" className="civitas-feedback mb-6">{confirmacion}</p>
      )}
      {idValido && actual.estado === "cargando" && (
        <p role="status" className="civitas-feedback mb-6">
          Cargando unidad…
        </p>
      )}
      {mensaje && (
        <div className="mb-6 civitas-panel p-4 sm:p-6">
          <p role="alert" data-tone="danger" className="civitas-feedback">{mensaje}</p>
          {idValido && actual.estado === "error" && (
            <Boton
              icono={RotateCw}
              type="button"
              onClick={() => setIntento((valor) => valor + 1)}
            >
              Reintentar
            </Boton>
          )}
        </div>
      )}
      {unidad && (
        <section
          aria-labelledby="unidad-information-title"
          className="mb-6 max-w-[760px] civitas-panel p-4 sm:p-6"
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
            className="civitas-link"
          >
            Editar unidad
          </Link>
        )}
        <Link
          to={{ pathname: "/unidades", search }}
          className="civitas-link"
        >
          Volver al listado
        </Link>
      </div>
    </>
  );
}

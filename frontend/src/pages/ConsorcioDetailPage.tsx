import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import Boton from "../components/common/Boton";
import { ApiError } from "../services/http-client.service";
import { obtenerConsorcio } from "../services/consorcios-api.service";
import type { Consorcio } from "../types/consorcio.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; consorcio: Consorcio }
  | { estado: "no-encontrado" }
  | { estado: "error" };

export default function ConsorcioDetailPage() {
  const { id } = useParams();
  const { search, state } = useLocation();
  const numeroId = Number(id);
  const idValido = id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const guardado: { id?: number; operacion?: string } | undefined = state?.consorcioGuardado;
  const operacionGuardado = guardado?.id === numeroId ? guardado.operacion : undefined;
  const confirmacion = operacionGuardado === "alta"
    ? "Consorcio creado correctamente."
    : operacionGuardado === "edicion"
      ? "Consorcio actualizado correctamente."
      : undefined;
  const [detalle, setDetalle] = useState<EstadoDetalle & { id?: string }>({ id, estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ id, estado: "cargando" });
    obtenerConsorcio(numeroId, { signal: controller.signal })
      .then((consorcio) => {
        if (!controller.signal.aborted) setDetalle({ id, estado: "listo", consorcio });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado = error instanceof ApiError && error.status === 404
          ? "no-encontrado"
          : "error";
        setDetalle({ id, estado });
      });

    return () => controller.abort();
  }, [id, numeroId, idValido, intento]);

  const actual: EstadoDetalle = detalle.id === id ? detalle : { estado: "cargando" };
  const consorcio = idValido && actual.estado === "listo" ? actual.consorcio : undefined;
  const mensaje = !idValido
    ? "ID de consorcio inválido."
    : actual.estado === "no-encontrado"
      ? "Consorcio no encontrado."
      : actual.estado === "error"
        ? "No se pudo cargar el consorcio."
        : undefined;

  return (
    <>
      <h1 className="mb-6">Detalle de consorcio</h1>
      {confirmacion && (
        <p role="status" data-tone="success" className="civitas-feedback mb-6">{confirmacion}</p>
      )}
      {idValido && actual.estado === "cargando" && (
        <p role="status" className="civitas-feedback mb-6">
          Cargando consorcio…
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
      {consorcio && (
        <section
          aria-labelledby="consorcio-information-title"
          className="mb-6 max-w-[760px] civitas-panel p-4 sm:p-6"
        >
          <h2 id="consorcio-information-title" className="m-0 mb-6 text-lg/[1.3] font-bold">
            Datos del consorcio
          </h2>
          <dl className="m-0 grid grid-cols-2 gap-6 [@media(width<=600px)]:grid-cols-1 [@media(width<=600px)]:gap-4">
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">ID</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{consorcio.id}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Nombre</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{consorcio.nombre}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Calle</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{consorcio.calle}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Número</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{consorcio.numero}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Ciudad</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{consorcio.ciudad}</dd>
            </div>
          </dl>
        </section>
      )}
      <div className="flex flex-wrap gap-4">
        {consorcio && (
          <Link
            to={{ pathname: `/consorcios/${id}/editar`, search }}
            className="civitas-link"
          >
            Editar consorcio
          </Link>
        )}
        <Link
          to={{ pathname: "/consorcios", search }}
          className="civitas-link"
        >
          Volver al listado
        </Link>
      </div>
    </>
  );
}

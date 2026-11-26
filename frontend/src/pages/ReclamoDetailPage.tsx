import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { obtenerReclamo } from "../services/reclamos-api.service";
import { ApiError } from "../services/http-client.service";
import type { Reclamo } from "../types/reclamo.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; reclamo: Reclamo }
  | { estado: "no-encontrada" }
  | { estado: "error" };

const linkClassName =
  "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

export default function ReclamoDetailPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const numeroId = Number(id);
  const idValido =
    id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;

  const [detalle, setDetalle] = useState<EstadoDetalle & { id?: string }>({
    id,
    estado: "cargando",
  });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ id, estado: "cargando" });

    obtenerReclamo(numeroId, { signal: controller.signal })
      .then((reclamo) => {
        if (controller.signal.aborted) return;
        if (!reclamo || typeof reclamo !== "object" || reclamo.id !== numeroId){
            setDetalle({id, estado: "error"});
            return
        }
        setDetalle({ id, estado: "listo", reclamo });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado =
          error instanceof ApiError && error.status === 404 ? "no-encontrada" : "error";
        setDetalle({ id, estado });
      });

    return () => controller.abort();
  }, [id, numeroId, idValido, intento]);

  const actual: EstadoDetalle = detalle.id === id ? detalle : { estado: "cargando" };
  const reclamo = idValido && actual.estado === "listo" ? actual.reclamo : undefined;
  const mensaje = !idValido
    ? "ID de reclamo inválido."
    : actual.estado === "no-encontrada"
      ? "Reclamo no encontrado."
      : actual.estado === "error"
        ? "No se pudo cargar el reclamo."
        : undefined;

  return (
    <>
      <h1 className="mb-6">Detalle de reclamo</h1>

      {idValido && actual.estado === "cargando" && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">
          Cargando reclamo…
        </p>
      )}

      {mensaje && (
        <div className="mb-6 rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
          <p role="alert" className="m-0">
            {mensaje}
          </p>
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

      {reclamo && (
        <section
          aria-labelledby="reclamo-information-title"
          className="mb-6 max-w-[760px] rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4"
        >
          <h2 id="reclamo-information-title" className="m-0 mb-6 text-lg/[1.3] font-bold">
            Datos del reclamo
          </h2>
          <dl className="m-0 grid grid-cols-3 gap-6 [@media(width<=600px)]:grid-cols-1 [@media(width<=600px)]:gap-4">
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">ID</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{reclamo.id}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Título</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{reclamo.titulo}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Estado</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{reclamo.estado}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Tipo de reclamo</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{reclamo.tipo_reclamo}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Unidad funcional</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">
                {reclamo.unidad_funcional_id}
              </dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Fecha de creación</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">
                {new Date(reclamo.fecha_creacion).toLocaleDateString("es-AR")}
              </dd>
            </div>
            <div className="col-span-3 [@media(width<=600px)]:col-span-1">
              <dt className="text-sm/normal text-civitas-text-muted">Descripción</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{reclamo.descripcion}</dd>
            </div>
          </dl>
        </section>
      )}

      <div className="flex flex-wrap gap-4">
        {reclamo && (
          <Link
            to={{ pathname: `/reclamos/${reclamo.id}/editar`, search }}
            className={linkClassName}
          >
            Editar reclamo
          </Link>
        )}
        <Link to={{ pathname: "/reclamos", search }} className={linkClassName}>
          Volver al listado
        </Link>
      </div>
    </>
  );
}
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ApiError } from "../services/http-client.service";
import { obtenerResidente } from "../services/residentes-api.service";
import type { Residente } from "../types/residente.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; residente: Residente }
  | { estado: "no-encontrado" }
  | { estado: "invalido" }
  | { estado: "error"; mensaje: string };

export default function ResidenteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [respuesta, setRespuesta] = useState<{ id: string; intento: number; detalle: EstadoDetalle }>();
  const [intento, setIntento] = useState(0);
  const numeroId = Number(id);
  const idValido = id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const detalle: EstadoDetalle = !idValido
    ? { estado: "invalido" }
    : respuesta?.id === id && respuesta.intento === intento
      ? respuesta.detalle
      : { estado: "cargando" };

  const estadoNavegacion = location.state as
    | { residenteGuardado?: { id: number; operacion: "alta" | "edicion" } }
    | null;

  useEffect(() => {
    if (!idValido) return;

    let activo = true;

    obtenerResidente(numeroId)
      .then((residente) => {
        if (activo) setRespuesta({ id, intento, detalle: { estado: "listo", residente } });
      })
      .catch((err: unknown) => {
        if (!activo) return;
        const msg = err instanceof Error ? err.message : "";
        if (err instanceof ApiError && err.status === 404) {
          setRespuesta({ id, intento, detalle: { estado: "no-encontrado" } });
        } else {
          setRespuesta({
            id,
            intento,
            detalle: { estado: "error", mensaje: msg || "No se pudo cargar el detalle del residente." },
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [id, idValido, numeroId, intento]);

  if (detalle.estado === "cargando") {
    return (
      <p role="status" className="text-sm text-civitas-text-muted">
        Cargando detalle del residente...
      </p>
    );
  }

  if (detalle.estado === "invalido" || detalle.estado === "no-encontrado") {
    return (
      <div className="max-w-2xl rounded-xl border border-civitas-border bg-white p-6">
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-civitas-text">
          {detalle.estado === "invalido"
            ? "ID de residente inválido"
            : "Residente no encontrado"}
        </h1>
        <p role="alert" className="mb-4 text-sm text-civitas-text-muted">
          {detalle.estado === "invalido"
            ? "El identificador proporcionado no es válido."
            : "No existe ningún residente registrado con el identificador solicitado."}
        </p>
        <Link
          to="/residentes"
          className="inline-block rounded-lg bg-civitas-primary px-4 py-2 text-xs font-bold text-white no-underline"
        >
          Volver al listado
        </Link>
      </div>
    );
  }

  if (detalle.estado === "error") {
    return (
      <div className="max-w-2xl rounded-xl border border-civitas-border bg-white p-6">
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-civitas-text">
          Error al cargar el residente
        </h1>
        <p role="alert" className="mb-4 text-sm text-rose-700">
          {detalle.mensaje}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIntento((v) => v + 1)}
            className="rounded-lg bg-civitas-primary px-4 py-2 text-xs font-bold text-white"
          >
            Reintentar
          </button>
          <Link
            to="/residentes"
            className="text-xs font-semibold text-civitas-text-secondary underline"
          >
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const { residente } = detalle;
  const guardado = estadoNavegacion?.residenteGuardado;

  return (
    <div className="min-w-0 max-w-[760px]">
      {guardado?.id === residente.personaId && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          {guardado.operacion === "alta"
            ? "Residente creado correctamente."
            : "Residente actualizado correctamente."}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/residentes"
            className="text-xs font-semibold text-civitas-text-muted hover:text-civitas-text no-underline"
          >
            ← Volver a Residentes
          </Link>
          <h1 className="m-0 mt-1 wrap-anywhere font-extrabold text-civitas-text">
            {residente.nombreCompleto || `${residente.nombre} ${residente.apellido}`}
          </h1>
        </div>

        <Link
          to={`/residentes/${residente.personaId}/editar`}
          className="rounded-xl bg-civitas-primary px-4 py-2 text-xs font-bold text-white no-underline shadow-xs hover:opacity-95"
        >
          Editar Residente
        </Link>
      </div>

      <div className="rounded-xl border border-solid border-civitas-border bg-white p-6">
        <dl className="m-0 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              ID Persona
            </dt>
            <dd className="m-0 mt-1 font-mono text-sm font-semibold text-civitas-text">
              #{residente.personaId}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              DNI
            </dt>
            <dd className="m-0 mt-1 font-mono text-sm font-semibold text-civitas-text">
              {residente.dni}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              Nombre
            </dt>
            <dd className="m-0 mt-1 text-sm text-civitas-text">{residente.nombre}</dd>
          </div>

          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              Apellido
            </dt>
            <dd className="m-0 mt-1 text-sm text-civitas-text">{residente.apellido}</dd>
          </div>

          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              Correo Electrónico
            </dt>
            <dd className="m-0 mt-1 text-sm text-civitas-text">{residente.email}</dd>
          </div>

          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
              Teléfono de Contacto
            </dt>
            <dd className="m-0 mt-1 text-sm text-civitas-text">
              {residente.telefono || "No informado"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

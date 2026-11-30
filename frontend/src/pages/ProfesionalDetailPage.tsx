import { RotateCw } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { obtenerProfesional } from "../services/profesionales-api.service";
import { ApiError } from "../services/http-client.service";
import type { Profesional } from "../types/profesional.types";

type EstadoDetalle =
  | { estado: "cargando" }
  | { estado: "listo"; profesional: Profesional }
  | { estado: "no-encontrada" }
  | { estado: "error" };


export default function ProfesionalDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { search } = location;
  const estadoNavegacion = location.state as
    | { profesionalGuardado?: { id: number; operacion: "alta" | "edicion" } }
    | null;
  const numeroId = Number(id);
  const idValido = id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const [detalle, setDetalle] = useState<EstadoDetalle & { id?: string }>({ id, estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ id, estado: "cargando" });
    obtenerProfesional(numeroId, { signal: controller.signal })
      .then((profesional) => {
        if (!controller.signal.aborted) setDetalle({ id, estado: "listo", profesional });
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
  const profesional = idValido && actual.estado === "listo" ? actual.profesional : undefined;
  const mensaje = !idValido
    ? "ID de profesional inválido."
    : actual.estado === "no-encontrada"
      ? "Profesional no encontrado."
      : actual.estado === "error"
        ? "No se pudo cargar el profesional."
        : undefined;

  const guardado = estadoNavegacion?.profesionalGuardado;

  return (
    <>
      {profesional && guardado?.id === profesional.id && (
        <p role="status" data-tone="success" className="civitas-feedback mb-4">
          {guardado.operacion === "alta"
            ? "Profesional creado correctamente."
            : "Profesional actualizado correctamente."}
        </p>
      )}
      <h1 className="mb-6">Detalle de profesional</h1>
      {idValido && actual.estado === "cargando" && (
        <p role="status" className="civitas-feedback mb-6">
          Cargando profesional…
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
      {profesional && (
        <section
          aria-labelledby="profesional-information-title"
          className="mb-6 max-w-[760px] civitas-panel p-4 sm:p-6"
        >
          <h2 id="profesional-information-title" className="m-0 mb-6 text-lg/[1.3] font-bold">
            Datos del profesional
          </h2>
          <dl className="m-0 grid grid-cols-3 gap-6 [@media(width<=600px)]:grid-cols-1 [@media(width<=600px)]:gap-4">
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">ID</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.id}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Nombre</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.nombre}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Apellido</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.apellido}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">DNI</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.dni}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Email</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.email}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Teléfono</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.telefono}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Matrícula</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.matricula}</dd>
            </div>
            <div>
              <dt className="text-sm/normal text-civitas-text-muted">Especialidad</dt>
              <dd className="m-0 mt-1.5 wrap-anywhere font-medium">{profesional.especialidad}</dd>
            </div>
          </dl>
        </section>
      )}
      <div className="flex flex-wrap gap-4">
        {profesional && (
          <Link
            to={{ pathname: `/profesionales/${id}/editar`, search }}
            className="civitas-link"
          >
            Editar profesional
          </Link>
        )}
        <Link
          to={{ pathname: "/profesionales", search }}
          className="civitas-link"
        >
          Volver al listado
        </Link>
      </div>
    </>
  );
}
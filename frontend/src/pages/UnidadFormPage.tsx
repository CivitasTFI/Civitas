import { useEffect, useRef, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { crearUnidad, obtenerUnidad, reemplazarUnidad } from "../services/unidades-api.service";
import { ApiError } from "../services/http-client.service";
import type { UnidadFuncional } from "../types/unidad-funcional.types";

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

type EstadoGuardado =
  | { estado: "listo" }
  | { estado: "guardando" }
  | { estado: "error"; mensaje: string };

function obtenerMensajeErrorGuardado(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "No se pudo guardar la unidad funcional. Intentá nuevamente.";
  }

  const detalles = Array.isArray(error.details)
    ? error.details.flatMap((detalle: unknown) =>
      detalle !== null && typeof detalle === "object" &&
      "message" in detalle && typeof detalle.message === "string"
        ? [detalle.message]
        : []
    )
    : [];
  return [error.message, ...detalles].join(" ");
}

function UnidadForm({ search, unidad }: { search: string; unidad?: UnidadFuncional }) {
  const navigate = useNavigate();
  const [piso, setPiso] = useState(unidad?.piso_dpto ?? "");
  const [consorcio, setConsorcio] = useState(String(unidad?.consorcio_id ?? ""));
  const [guardado, setGuardado] = useState<EstadoGuardado>({ estado: "listo" });
  const envioEnCurso = useRef(false);
  const formularioActivo = useRef(false);
  const guardando = guardado.estado === "guardando";

  useEffect(() => {
    formularioActivo.current = true;
    return () => {
      formularioActivo.current = false;
    };
  }, []);

  const enviar: SubmitEventHandler<HTMLFormElement> = async (event) => {
    const esValido = event.currentTarget.reportValidity();
    if (!esValido || envioEnCurso.current) return;

    envioEnCurso.current = true;
    setGuardado({ estado: "guardando" });
    try {
      const datos = { piso_dpto: piso, consorcio_id: Number(consorcio) };
      const confirmada = unidad
        ? await reemplazarUnidad(unidad.id, datos)
        : await crearUnidad(datos);
      if (!formularioActivo.current) return;
      navigate({ pathname: `/unidades/${confirmada.id}`, search }, {
        replace: true,
        state: { unidadGuardada: { id: confirmada.id, operacion: unidad ? "edicion" : "alta" } },
      });
    } catch (error: unknown) {
      if (!formularioActivo.current) return;
      setGuardado({ estado: "error", mensaje: obtenerMensajeErrorGuardado(error) });
    } finally {
      envioEnCurso.current = false;
    }
  };

  return (
    <FormLayout
      title={unidad ? "Editar unidad funcional" : "Nueva unidad funcional"}
      onSubmit={enviar}
      actions={
        <>
          <Link
            to={{ pathname: unidad ? `/unidades/${unidad.id}` : "/unidades", search }}
            className={linkClassName}
          >
            {unidad ? "Cancelar" : "Volver al listado"}
          </Link>
          <button type="submit" disabled={guardando} className="disabled:cursor-wait disabled:opacity-60">
            {guardando ? "Guardando…" : unidad ? "Guardar cambios" : "Guardar unidad"}
          </button>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        {unidad
          ? "Modificá los datos para actualizar la unidad funcional."
          : "Completá los datos para crear una unidad funcional."}
      </p>
      <label>
        Piso y departamento
        <input
          type="text"
          name="piso_dpto"
          required
          maxLength={20}
          pattern={".*\\S.*"}
          title="Ingresá hasta 20 caracteres y al menos uno que no sea un espacio."
          value={piso}
          disabled={guardando}
          onChange={(event) => {
            setPiso(event.currentTarget.value);
            setGuardado({ estado: "listo" });
          }}
        />
      </label>
      <label>
        ID de consorcio
        <input
          type="number"
          name="consorcio_id"
          required
          min={1}
          max={Number.MAX_SAFE_INTEGER}
          step={1}
          value={consorcio}
          disabled={guardando}
          onChange={(event) => {
            setConsorcio(event.currentTarget.value);
            setGuardado({ estado: "listo" });
          }}
        />
      </label>
      {guardado.estado === "guardando" && (
        <p role="status" className="m-0 text-civitas-text-muted">Guardando unidad…</p>
      )}
      {guardado.estado === "error" && (
        <p role="alert" className="m-0">{guardado.mensaje}</p>
      )}
    </FormLayout>
  );
}

type EstadoEdicion =
  | { estado: "cargando" }
  | { estado: "listo"; unidad: UnidadFuncional }
  | { estado: "no-encontrada" }
  | { estado: "error" };

function EditarUnidadForm({ id, search }: { id: string; search: string }) {
  const numeroId = Number(id);
  const idValido = /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const [detalle, setDetalle] = useState<EstadoEdicion>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ estado: "cargando" });
    obtenerUnidad(numeroId, { signal: controller.signal })
      .then((unidad) => {
        if (!controller.signal.aborted) setDetalle({ estado: "listo", unidad });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado = error instanceof ApiError && error.status === 404
          ? "no-encontrada"
          : "error";
        setDetalle({ estado });
      });

    return () => controller.abort();
  }, [id, numeroId, idValido, intento]);

  if (idValido && detalle.estado === "listo") {
    return <UnidadForm search={search} unidad={detalle.unidad} />;
  }

  const mensaje = !idValido
    ? "ID de unidad funcional inválido."
    : detalle.estado === "no-encontrada"
      ? "Unidad funcional no encontrada."
      : detalle.estado === "error"
        ? "No se pudo cargar la unidad funcional."
        : undefined;
  const volverAlListado = !idValido || detalle.estado === "no-encontrada";

  return (
    <>
      <h1 className="mb-6">Editar unidad funcional</h1>
      {idValido && detalle.estado === "cargando" && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">
          Cargando unidad…
        </p>
      )}
      {mensaje && (
        <div className="mb-6 rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
          <p role="alert" className="m-0">{mensaje}</p>
          {idValido && detalle.estado === "error" && (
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
      <Link
        to={{ pathname: volverAlListado ? "/unidades" : `/unidades/${id}`, search }}
        className={linkClassName}
      >
        {volverAlListado ? "Volver al listado" : "Cancelar"}
      </Link>
    </>
  );
}

export default function UnidadFormPage() {
  const { id } = useParams();
  const { search } = useLocation();

  if (id === undefined) return <UnidadForm search={search} />;

  return <EditarUnidadForm key={id} id={id} search={search} />;
}

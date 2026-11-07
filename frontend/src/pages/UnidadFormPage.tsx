import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { obtenerUnidad, UnidadesApiError } from "../services/UnidadesApi.service";
import type { UnidadFuncional } from "../types/UnidadFuncional.types";

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

function UnidadForm({ search, unidad }: { search: string; unidad?: UnidadFuncional }) {
  const [piso, setPiso] = useState(unidad?.piso_dpto ?? "");
  const [consorcio, setConsorcio] = useState(String(unidad?.consorcio_id ?? ""));
  const [validado, setValidado] = useState(false);

  const validar: SubmitEventHandler<HTMLFormElement> = (event) => {
    setValidado(event.currentTarget.reportValidity());
  };

  return (
    <FormLayout
      title={unidad ? "Editar unidad funcional" : "Nueva unidad funcional"}
      onSubmit={validar}
      actions={
        <>
          <Link
            to={{ pathname: unidad ? `/unidades/${unidad.id}` : "/unidades", search }}
            className={linkClassName}
          >
            {unidad ? "Cancelar" : "Volver al listado"}
          </Link>
          <button type="submit">Validar datos</button>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        Podés completar y validar los datos. El guardado está pendiente de una próxima actualización.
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
          onChange={(event) => {
            setPiso(event.currentTarget.value);
            setValidado(false);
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
          onChange={(event) => {
            setConsorcio(event.currentTarget.value);
            setValidado(false);
          }}
        />
      </label>
      {validado && (
        <p role="status" className="m-0 text-civitas-text-muted">
          Datos válidos. No se guardaron cambios.
        </p>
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
        const estado = error instanceof UnidadesApiError && error.status === 404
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

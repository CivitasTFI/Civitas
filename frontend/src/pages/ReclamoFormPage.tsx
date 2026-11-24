import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { ApiError, getErrorMessage } from "../services/http-client.service";
import { obtenerReclamo, crearReclamo, actualizarReclamo } from "../services/reclamos-api.service";
import type { EstadoReclamo, Reclamo, TipoReclamo } from "../types/reclamo.types";

const linkClassName =
  "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

const ESTADOS_RECLAMO: EstadoReclamo[] = [
  "Abierto",
  "En Licitacion",
  "Adjudicado",
  "En Tramite Admin",
  "Resuelto",
  "Cancelado",
];

const TIPOS_RECLAMO: TipoReclamo[] = ["Mantenimiento", "Convivencia"];

type EstadoValidacionBorrador =
  | { estado: "sin-validar" }
  | { estado: "valido"; mensaje: string }
  | { estado: "invalido"; mensaje: string };

interface ReclamoFormProps {
  search: string;
  reclamo?: Reclamo;
}

function ReclamoForm({ search, reclamo }: ReclamoFormProps) {
  const navigate = useNavigate();

  const [titulo, setTitulo] = useState(() => reclamo?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(() => reclamo?.descripcion ?? "");
  const [estado, setEstado] = useState<EstadoReclamo | "">(
    () => reclamo?.estado ?? "Abierto"
  );
  const [tipoReclamo, setTipoReclamo] = useState<TipoReclamo | "">(
    () => reclamo?.tipo_reclamo ?? "Mantenimiento"
  );
  const [unidadFuncionalId, setUnidadFuncionalId] = useState(() =>
    reclamo ? String(reclamo.unidad_funcional_id) : ""
  );
  const [validacion, setValidacion] = useState<EstadoValidacionBorrador>({
    estado: "sin-validar",
  });
  const [enviando, setEnviando] = useState(false);
  const [mensajeEnvio, setMensajeEnvio] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");

  const destinoCancelar = reclamo ? `/reclamos/${reclamo.id}` : "/reclamos";

  const validarBorrador = (): EstadoValidacionBorrador => {
    const tituloLimpio = titulo.trim();
    const descripcionLimpia = descripcion.trim();
    const unidadNumero = Number(unidadFuncionalId);
    const unidadValida =
      /^\d+$/.test(unidadFuncionalId.trim()) &&
      Number.isSafeInteger(unidadNumero) &&
      unidadNumero > 0;

    if (!tituloLimpio) {
      return {
        estado: "invalido",
        mensaje: "El borrador no es válido: ingresá un título. No se guardaron cambios.",
      };
    }

    if (!descripcionLimpia) {
      return {
        estado: "invalido",
        mensaje: "El borrador no es válido: ingresá una descripción. No se guardaron cambios.",
      };
    }

    if (!estado || !ESTADOS_RECLAMO.includes(estado)) {
      return {
        estado: "invalido",
        mensaje: "El borrador no es válido: seleccioná un estado. No se guardaron cambios.",
      };
    }

    if (!tipoReclamo || !TIPOS_RECLAMO.includes(tipoReclamo)) {
      return {
        estado: "invalido",
        mensaje:
          "El borrador no es válido: seleccioná un tipo de reclamo. No se guardaron cambios.",
      };
    }

    if (!unidadValida) {
      return {
        estado: "invalido",
        mensaje:
          "El borrador no es válido: ingresá un ID de unidad funcional válido. No se guardaron cambios.",
      };
    }

    return {
      estado: "valido",
      mensaje:
        "El borrador es válido. No se guardaron cambios: el envío y guardado se integran en la tarjeta CRUD de S3.",
    };
  };

  const manejarSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();

    const resultado = validarBorrador();
    setValidacion(resultado);
    setErrorEnvio("");
    setMensajeEnvio("");

    if (resultado.estado !== "valido" || enviando) return;

    const datos = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      estado: estado as EstadoReclamo,
      unidad_funcional_id: Number(unidadFuncionalId),
      tipo_reclamo: tipoReclamo as TipoReclamo,
    };

    setEnviando(true);

    try {
      if (reclamo) {
        await actualizarReclamo(reclamo.id, datos);
      } else {
        await crearReclamo(datos);
      }

      setMensajeEnvio(
        reclamo
          ? "El reclamo se actualizó correctamente."
          : "El reclamo se creó correctamente."
      );
    } catch (error: unknown) {
      setErrorEnvio(getErrorMessage(error));
    } finally {
      setEnviando(false);
    }
  };

  const manejarCancelar = () => {
    setValidacion({ estado: "sin-validar" });
    navigate({ pathname: destinoCancelar, search });
  };

  return (
    <FormLayout
      title={reclamo ? "Editar reclamo" : "Nuevo reclamo"}
      onSubmit={manejarSubmit}
      actions={
        <>
          <button type="button" onClick={manejarCancelar} className="cursor-pointer">
            Cancelar
          </button>
          <Link to={{ pathname: destinoCancelar, search }} className={linkClassName}>
            {reclamo ? "Volver al detalle" : "Volver al listado"}
          </Link>
          <button type="submit" disabled={enviando}>
            {enviando
              ? "Guardando..."
              : reclamo
                ? "Guardar cambios"
                : "Crear reclamo"}
          </button>
        </>
      }
    >
      <p role="status" className="m-0 text-civitas-text-muted">
        Guardando reclamo..
      </p>

      <label>
        Título
        <input
          type="text"
          name="titulo"
          value={titulo}
          onChange={(event) => {
            setTitulo(event.currentTarget.value);
            setValidacion({ estado: "sin-validar" });
          }}
        />
      </label>

      <label>
        Descripción
        <textarea
          name="descripcion"
          value={descripcion}
          onChange={(event) => {
            setDescripcion(event.currentTarget.value);
            setValidacion({ estado: "sin-validar" });
          }}
        />
      </label>

      <label>
        Estado
        <select
          name="estado"
          value={estado}
          onChange={(event) => {
            setEstado(event.currentTarget.value as EstadoReclamo | "");
            setValidacion({ estado: "sin-validar" });
          }}
        >
          <option value="">Seleccioná un estado</option>
          {ESTADOS_RECLAMO.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label>
        Tipo de reclamo
        <select
          name="tipo_reclamo"
          value={tipoReclamo}
          onChange={(event) => {
            setTipoReclamo(event.currentTarget.value as TipoReclamo | "");
            setValidacion({ estado: "sin-validar" });
          }}
        >
          <option value="">Seleccioná un tipo</option>
          {TIPOS_RECLAMO.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>
      </label>

      <label>
        Unidad funcional
        <input
          type="number"
          name="unidad_funcional_id"
          min={1}
          step={1}
          value={unidadFuncionalId}
          onChange={(event) => {
            setUnidadFuncionalId(event.currentTarget.value);
            setValidacion({ estado: "sin-validar" });
          }}
        />
      </label>

      {validacion.estado === "valido" && (
        <p role="status" className="m-0 text-civitas-text-muted">
          {validacion.mensaje}
        </p>
      )}

      {validacion.estado === "invalido" && (
        <p role="alert" className="m-0">
          {validacion.mensaje}
        </p>
      )}

      {enviando && (
        <p role="status">
          Guardando reclamo...
        </p>
      )}

      {mensajeEnvio && (
        <p role="status">
          {mensajeEnvio}
        </p>
      )}

      {errorEnvio && (
        <p role="alert">
          {errorEnvio}
        </p>
      )}

    </FormLayout>
  );
}

type EstadoEdicion =
  | { estado: "cargando" }
  | { estado: "listo"; reclamo: Reclamo }
  | { estado: "no-encontrada" }
  | { estado: "error" };

function EditarReclamoForm({ id, search }: { id: string; search: string }) {
  const numeroId = Number(id);
  const idValido = /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const [detalle, setDetalle] = useState<EstadoEdicion>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ estado: "cargando" });

    obtenerReclamo(numeroId, { signal: controller.signal })
      .then((reclamo) => {
        if (controller.signal.aborted) return;
        if (!reclamo || typeof reclamo !== "object" || reclamo.id !== numeroId){
            setDetalle({ estado: "error"});
            return;
        }
        setDetalle({ estado: "listo", reclamo});
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado =
          error instanceof ApiError && error.status === 404 ? "no-encontrada" : "error";
        setDetalle({ estado });
      });

    return () => controller.abort();
  }, [id, numeroId, idValido, intento]);

  if (idValido && detalle.estado === "listo") {
    return <ReclamoForm search={search} reclamo={detalle.reclamo} />;
  }

  const mensaje = !idValido
    ? "ID de reclamo inválido."
    : detalle.estado === "no-encontrada"
      ? "Reclamo no encontrado."
      : detalle.estado === "error"
        ? "No se pudo cargar el reclamo."
        : undefined;
  const volverAlListado = !idValido || detalle.estado === "no-encontrada";

  return (
    <>
      <h1 className="mb-6">Editar reclamo</h1>
      {idValido && detalle.estado === "cargando" && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">
          Cargando reclamo…
        </p>
      )}
      {mensaje && (
        <div className="mb-6 rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
          <p role="alert" className="m-0">
            {mensaje}
          </p>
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
        to={{ pathname: volverAlListado ? "/reclamos" : `/reclamos/${id}`, search }}
        className={linkClassName}
      >
        {volverAlListado ? "Volver al listado" : "Cancelar"}
      </Link>
    </>
  );
}

export default function ReclamoFormPage() {
  const { id } = useParams();
  const { search } = useLocation();

  if (id === undefined) return <ReclamoForm search={search} />;

  return <EditarReclamoForm key={id} id={id} search={search} />;
}
import { RotateCw } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { ApiError, getErrorMessage } from "../services/http-client.service";
import { obtenerReclamo, crearReclamo, actualizarReclamo } from "../services/reclamos-api.service";
import {
  estadosReclamo,
  tiposReclamo,
  type EstadoReclamo,
  type Reclamo,
  type TipoReclamo,
} from "../types/reclamo.types";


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
    () => reclamo?.estado ?? ""
  );
  const [tipoReclamo, setTipoReclamo] = useState<TipoReclamo | "">(
    () => reclamo?.tipo_reclamo ?? ""
  );
  const [unidadFuncionalId, setUnidadFuncionalId] = useState(() =>
    reclamo?.unidad_funcional_id == null ? "" : String(reclamo.unidad_funcional_id)
  );
  const [consorcioId, setConsorcioId] = useState(() => reclamo ? String(reclamo.consorcio_id) : "");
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
    const consorcioNumero = Number(consorcioId);
    const consorcioValido = /^\d+$/.test(consorcioId.trim()) && Number.isSafeInteger(consorcioNumero) && consorcioNumero > 0;
    const unidadValida = !unidadFuncionalId.trim() ||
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

    if (!estado || !estadosReclamo.includes(estado)) {
      return {
        estado: "invalido",
        mensaje: "El borrador no es válido: seleccioná un estado. No se guardaron cambios.",
      };
    }

    if (!tipoReclamo || !tiposReclamo.includes(tipoReclamo)) {
      return {
        estado: "invalido",
        mensaje:
          "El borrador no es válido: seleccioná un tipo de reclamo. No se guardaron cambios.",
      };
    }

    if (!consorcioValido) {
      return { estado: "invalido", mensaje: "El borrador no es válido: ingresá un ID de consorcio válido." };
    }

    if (!unidadValida) {
      return {
        estado: "invalido",
        mensaje:
          "El ID de unidad funcional debe ser válido o quedar vacío para un reclamo general del consorcio.",
      };
    }

    return {
      estado: "valido",
      mensaje:
        "El formulario es válido",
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
      consorcio_id: Number(consorcioId),
      unidad_funcional_id: unidadFuncionalId.trim() ? Number(unidadFuncionalId) : null,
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
          <Boton type="button" onClick={manejarCancelar}>
            Cancelar
          </Boton>
          <Link to={{ pathname: destinoCancelar, search }} className="civitas-link">
            {reclamo ? "Volver al detalle" : "Volver al listado"}
          </Link>
          <Boton variante="primary" type="submit" cargando={enviando}>
            {enviando
              ? "Guardando..."
              : reclamo
                ? "Guardar cambios"
                : "Crear reclamo"}
          </Boton>
        </>
      }
    >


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
          {estadosReclamo.map((item) => (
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
          {tiposReclamo.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>
      </label>

      <label>
        Consorcio
        <input type="number" name="consorcio_id" min={1} step={1} value={consorcioId}
          onChange={(event) => { setConsorcioId(event.currentTarget.value); setValidacion({ estado: "sin-validar" }); }} />
      </label>

      <label>
        Unidad funcional (opcional; dejar vacío para espacio común)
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
        <p role="status" className="civitas-feedback">
          {validacion.mensaje}
        </p>
      )}

      {validacion.estado === "invalido" && (
        <p role="alert" data-tone="danger" className="civitas-feedback">
          {validacion.mensaje}
        </p>
      )}

      {enviando && (
        <p role="status" className="civitas-feedback">
          Guardando reclamo...
        </p>
      )}

      {mensajeEnvio && (
        <p role="status" data-tone="success" className="civitas-feedback">
          {mensajeEnvio}
        </p>
      )}

      {errorEnvio && (
        <p role="alert" data-tone="danger" className="civitas-feedback">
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
        <p role="status" className="civitas-feedback mb-6">
          Cargando reclamo…
        </p>
      )}
      {mensaje && (
        <div className="mb-6 civitas-panel p-4 sm:p-6">
          <p role="alert" data-tone="danger" className="civitas-feedback">
            {mensaje}
          </p>
          {idValido && detalle.estado === "error" && (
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
      <Link
        to={{ pathname: volverAlListado ? "/reclamos" : `/reclamos/${id}`, search }}
        className="civitas-link"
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

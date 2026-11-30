import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import Boton from "../components/common/Boton";
import FormLayout from "../components/common/FormLayout";
import { ApiError } from "../services/http-client.service";
import { actualizarConsorcio, crearConsorcio, obtenerConsorcio } from "../services/consorcios-api.service";
import type { ActualizarConsorcioInput, Consorcio } from "../types/consorcio.types";

type EstadoGuardado =
  | { estado: "listo" }
  | { estado: "guardando" }
  | { estado: "sin-cambios" }
  | { estado: "error"; mensaje: string };

function esBorradorValido(nombre: string, calle: string, numero: string, ciudad: string): boolean {
  const numeroDomicilio = Number(numero);

  return nombre.trim().length > 0
    && calle.trim().length > 0
    && ciudad.trim().length > 0
    && numero.trim().length > 0
    && Number.isInteger(numeroDomicilio)
    && numeroDomicilio >= 1
    && numeroDomicilio <= 9999;
}

function obtenerMensajeErrorGuardado(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "No se pudo guardar el consorcio. Intentá nuevamente.";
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

function ConsorcioForm({ search, consorcio }: { search: string; consorcio?: Consorcio }) {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState(consorcio?.nombre ?? "");
  const [calle, setCalle] = useState(consorcio?.calle ?? "");
  const [numero, setNumero] = useState(String(consorcio?.numero ?? ""));
  const [ciudad, setCiudad] = useState(consorcio?.ciudad ?? "");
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

  const validar: SubmitEventHandler<HTMLFormElement> = async (event) => {
    const esValido = event.currentTarget.reportValidity() && esBorradorValido(nombre, calle, numero, ciudad);
    if (!esValido || envioEnCurso.current) return;

    const cambios: ActualizarConsorcioInput = {};
    if (consorcio) {
      if (nombre.trim() !== consorcio.nombre.trim()) cambios.nombre = nombre.trim();
      if (calle.trim() !== consorcio.calle.trim()) cambios.calle = calle.trim();
      const numeroDomicilio = Number(numero);
      if (numeroDomicilio !== consorcio.numero) cambios.numero = numeroDomicilio;
      if (ciudad.trim() !== consorcio.ciudad.trim()) cambios.ciudad = ciudad.trim();

      if (Object.keys(cambios).length === 0) {
        setGuardado({ estado: "sin-cambios" });
        return;
      }
    }

    envioEnCurso.current = true;
    setGuardado({ estado: "guardando" });
    try {
      const confirmado = consorcio
        ? await actualizarConsorcio(consorcio.id, cambios)
        : await crearConsorcio({
          nombre: nombre.trim(),
          calle: calle.trim(),
          numero: Number(numero),
          ciudad: ciudad.trim(),
        });
      if (!formularioActivo.current) return;
      navigate({ pathname: `/consorcios/${confirmado.id}`, search }, {
        replace: true,
        state: { consorcioGuardado: { id: confirmado.id, operacion: consorcio ? "edicion" : "alta" } },
      });
    } catch (error: unknown) {
      if (!formularioActivo.current) return;
      setGuardado({ estado: "error", mensaje: obtenerMensajeErrorGuardado(error) });
    } finally {
      envioEnCurso.current = false;
    }
  };

  const reiniciarGuardado = () => setGuardado({ estado: "listo" });

  return (
    <FormLayout
      title={consorcio ? "Editar consorcio" : "Nuevo consorcio"}
      onSubmit={validar}
      actions={
        <>
          <Link
            to={{ pathname: consorcio ? `/consorcios/${consorcio.id}` : "/consorcios", search }}
            className="civitas-link"
          >
            {consorcio ? "Cancelar" : "Volver al listado"}
          </Link>
          <Boton variante="primary" type="submit" cargando={guardando}>
            {guardando ? "Guardando…" : consorcio ? "Guardar cambios" : "Guardar consorcio"}
          </Boton>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        {consorcio
          ? "Modificá los datos que quieras actualizar en el consorcio."
          : "Completá los datos para crear el consorcio."}
      </p>
      <label>
        Nombre
        <input
          type="text"
          name="nombre"
          required
          pattern={".*\\S.*"}
          title="Ingresá un nombre que no esté vacío ni contenga solo espacios."
          value={nombre}
          disabled={guardando}
          onChange={(event) => {
            setNombre(event.currentTarget.value);
            reiniciarGuardado();
          }}
        />
      </label>
      <label>
        Calle
        <input
          type="text"
          name="calle"
          required
          pattern={".*\\S.*"}
          title="Ingresá una calle que no esté vacía ni contenga solo espacios."
          value={calle}
          disabled={guardando}
          onChange={(event) => {
            setCalle(event.currentTarget.value);
            reiniciarGuardado();
          }}
        />
      </label>
      <label>
        Número
        <input
          type="number"
          name="numero"
          required
          min={1}
          max={9999}
          step={1}
          value={numero}
          disabled={guardando}
          onChange={(event) => {
            setNumero(event.currentTarget.value);
            reiniciarGuardado();
          }}
        />
      </label>
      <label>
        Ciudad
        <input
          type="text"
          name="ciudad"
          required
          pattern={".*\\S.*"}
          title="Ingresá una ciudad que no esté vacía ni contenga solo espacios."
          value={ciudad}
          disabled={guardando}
          onChange={(event) => {
            setCiudad(event.currentTarget.value);
            reiniciarGuardado();
          }}
        />
      </label>
      {guardado.estado === "guardando" && (
        <p role="status" className="civitas-feedback">Guardando consorcio…</p>
      )}
      {guardado.estado === "error" && (
        <p role="alert" data-tone="danger" className="civitas-feedback">{guardado.mensaje}</p>
      )}
      {guardado.estado === "sin-cambios" && (
        <p role="status" className="civitas-feedback">No hay cambios para guardar.</p>
      )}
    </FormLayout>
  );
}

type EstadoEdicion =
  | { estado: "cargando" }
  | { estado: "listo"; consorcio: Consorcio }
  | { estado: "no-encontrado" }
  | { estado: "error" };

function EditarConsorcioForm({ id, search }: { id: string; search: string }) {
  const numeroId = Number(id);
  const idValido = /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const [detalle, setDetalle] = useState<EstadoEdicion>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ estado: "cargando" });
    obtenerConsorcio(numeroId, { signal: controller.signal })
      .then((consorcio) => {
        if (!controller.signal.aborted) setDetalle({ estado: "listo", consorcio });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const estado = error instanceof ApiError && error.status === 404
          ? "no-encontrado"
          : "error";
        setDetalle({ estado });
      });

    return () => controller.abort();
  }, [id, numeroId, idValido, intento]);

  if (idValido && detalle.estado === "listo") {
    return <ConsorcioForm key={id} search={search} consorcio={detalle.consorcio} />;
  }

  const mensaje = !idValido
    ? "ID de consorcio inválido."
    : detalle.estado === "no-encontrado"
      ? "Consorcio no encontrado."
      : detalle.estado === "error"
        ? "No se pudo cargar el consorcio."
        : undefined;
  const volverAlListado = !idValido || detalle.estado === "no-encontrado";

  return (
    <>
      <h1 className="mb-6">Editar consorcio</h1>
      {idValido && detalle.estado === "cargando" && (
        <p role="status" className="civitas-feedback mb-6">Cargando consorcio…</p>
      )}
      {mensaje && (
        <div className="mb-6 civitas-panel p-4 sm:p-6">
          <p role="alert" data-tone="danger" className="civitas-feedback">{mensaje}</p>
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
        to={{ pathname: volverAlListado ? "/consorcios" : `/consorcios/${id}`, search }}
        className="civitas-link"
      >
        {volverAlListado ? "Volver al listado" : "Cancelar"}
      </Link>
    </>
  );
}

export default function ConsorcioFormPage() {
  const { id } = useParams();
  const { search } = useLocation();

  if (id === undefined) return <ConsorcioForm search={search} />;

  return <EditarConsorcioForm key={id} id={id} search={search} />;
}

import { RotateCw } from "lucide-react";
import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useParams } from "react-router";
import Boton from "../components/common/Boton";
import FormLayout from "../components/common/FormLayout";
import { ApiError } from "../services/http-client.service";
import { obtenerConsorcio } from "../services/consorcios-api.service";
import type { Consorcio } from "../types/consorcio.types";

type EstadoValidacion = "sin-validar" | "valido" | "invalido";

const avisoGuardadoPendiente =
  "El borrador es válido. El guardado está pendiente: los cambios no se enviaron al servidor.";

function esBorradorValido(nombre: string, calle: string, numero: string, ciudad: string): boolean {
  return nombre.trim().length > 0
    && calle.trim().length > 0
    && ciudad.trim().length > 0
    && numero.trim().length > 0
    && Number.isFinite(Number(numero));
}

function ConsorcioForm({ search, consorcio }: { search: string; consorcio?: Consorcio }) {
  const [nombre, setNombre] = useState(consorcio?.nombre ?? "");
  const [calle, setCalle] = useState(consorcio?.calle ?? "");
  const [numero, setNumero] = useState(String(consorcio?.numero ?? ""));
  const [ciudad, setCiudad] = useState(consorcio?.ciudad ?? "");
  const [validacion, setValidacion] = useState<EstadoValidacion>("sin-validar");

  const validar: SubmitEventHandler<HTMLFormElement> = (event) => {
    const esValido = event.currentTarget.reportValidity() && esBorradorValido(nombre, calle, numero, ciudad);
    setValidacion(esValido ? "valido" : "invalido");
  };

  const reiniciarValidacion = () => setValidacion("sin-validar");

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
          <Boton variante="primary" type="submit">
            {consorcio ? "Guardar cambios" : "Guardar consorcio"}
          </Boton>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        {consorcio
          ? "Modificá los datos para validar el borrador. Todavía no se enviarán al servidor."
          : "Completá los datos para validar el borrador. Todavía no se enviará al servidor."}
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
          onChange={(event) => {
            setNombre(event.currentTarget.value);
            reiniciarValidacion();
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
          onChange={(event) => {
            setCalle(event.currentTarget.value);
            reiniciarValidacion();
          }}
        />
      </label>
      <label>
        Número
        <input
          type="number"
          name="numero"
          required
          step="any"
          value={numero}
          onChange={(event) => {
            setNumero(event.currentTarget.value);
            reiniciarValidacion();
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
          onChange={(event) => {
            setCiudad(event.currentTarget.value);
            reiniciarValidacion();
          }}
        />
      </label>
      {validacion === "valido" && (
        <p role="status" className="civitas-feedback">{avisoGuardadoPendiente}</p>
      )}
      {validacion === "invalido" && (
        <p role="alert" data-tone="danger" className="civitas-feedback">
          El borrador no es válido. Corregí los campos indicados; no se guardaron cambios.
        </p>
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

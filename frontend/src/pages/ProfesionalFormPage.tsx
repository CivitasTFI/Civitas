import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { obtenerProfesional } from "../services/profesionales-api.service";
import { ApiError } from "../services/http-client.service";
import type { Profesional } from "../types/profesional.types";
import { AVISO_GUARDADO_PENDIENTE } from "./profesionales.constants";

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

type EstadoValidacion =
  | { estado: "listo" }
  | { estado: "validado" };

function ProfesionalForm({ search, profesional }: { search: string; profesional?: Profesional }) {
  const [nombre, setNombre] = useState(profesional?.nombre ?? "");
  const [apellido, setApellido] = useState(profesional?.apellido ?? "");
  const [dni, setDni] = useState(profesional?.dni ?? "");
  const [email, setEmail] = useState(profesional?.email ?? "");
  const [telefono, setTelefono] = useState(profesional?.telefono ?? "");
  const [matricula, setMatricula] = useState(profesional?.matricula ?? "");
  const [especialidad, setEspecialidad] = useState(profesional?.especialidad ?? "");
  const [validacion, setValidacion] = useState<EstadoValidacion>({ estado: "listo" });

  const borradorValido = () =>
    [nombre, apellido, matricula, especialidad].every((valor) => /\S/.test(valor))
    && /^[0-9]{7,8}$/.test(dni.trim())
    && email.trim().length > 0;

  const enviar: SubmitEventHandler<HTMLFormElement> = (event) => {
    if (!event.currentTarget.reportValidity() || !borradorValido()) return;
    setValidacion({ estado: "validado" });
  };

  const reiniciarEstado = () => setValidacion({ estado: "listo" });

  return (
    <FormLayout
      title={profesional ? "Editar profesional" : "Nuevo profesional"}
      onSubmit={enviar}
      actions={
        <>
          <Link
            to={{ pathname: profesional ? `/profesionales/${profesional.id}` : "/profesionales", search }}
            className={linkClassName}
          >
            {profesional ? "Cancelar" : "Volver al listado"}
          </Link>
          <button type="submit">
            {profesional ? "Guardar cambios" : "Guardar profesional"}
          </button>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        {profesional
          ? "Modificá los datos del profesional. La validación no envía cambios al servidor hasta integrar el guardado."
          : "Completá los datos del profesional. La validación no envía el alta al servidor hasta integrar el guardado."}
      </p>
      <label>
        Nombre
        <input
          type="text"
          name="nombre"
          required
          maxLength={80}
          value={nombre}
          onChange={(event) => {
            setNombre(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        Apellido
        <input
          type="text"
          name="apellido"
          required
          maxLength={80}
          value={apellido}
          onChange={(event) => {
            setApellido(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        DNI
        <input
          type="text"
          name="dni"
          required
          inputMode="numeric"
          maxLength={8}
          value={dni}
          onChange={(event) => {
            setDni(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          maxLength={120}
          value={email}
          onChange={(event) => {
            setEmail(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        Teléfono
        <input
          type="tel"
          name="telefono"
          maxLength={30}
          value={telefono}
          onChange={(event) => {
            setTelefono(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        Matrícula
        <input
          type="text"
          name="matricula"
          required
          maxLength={50}
          value={matricula}
          onChange={(event) => {
            setMatricula(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      <label>
        Especialidad
        <input
          type="text"
          name="especialidad"
          required
          maxLength={80}
          value={especialidad}
          onChange={(event) => {
            setEspecialidad(event.currentTarget.value);
            reiniciarEstado();
          }}
        />
      </label>
      {validacion.estado === "validado" && (
        <p role="status" className="m-0 text-civitas-text-muted">
          {AVISO_GUARDADO_PENDIENTE}
        </p>
      )}
    </FormLayout>
  );
}

type EstadoEdicion =
  | { estado: "cargando" }
  | { estado: "listo"; profesional: Profesional }
  | { estado: "no-encontrada" }
  | { estado: "error" };

function EditarProfesionalForm({ id, search }: { id: string; search: string }) {
  const numeroId = Number(id);
  const idValido = /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;
  const [detalle, setDetalle] = useState<EstadoEdicion>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    setDetalle({ estado: "cargando" });
    obtenerProfesional(numeroId, { signal: controller.signal })
      .then((profesional) => {
        if (!controller.signal.aborted) setDetalle({ estado: "listo", profesional });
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
    return <ProfesionalForm key={id} search={search} profesional={detalle.profesional} />;
  }

  const mensaje = !idValido
    ? "ID de profesional inválido."
    : detalle.estado === "no-encontrada"
      ? "Profesional no encontrado."
      : detalle.estado === "error"
        ? "No se pudo cargar el profesional."
        : undefined;
  const volverAlListado = !idValido || detalle.estado === "no-encontrada";

  return (
    <>
      <h1 className="mb-6">Editar profesional</h1>
      {idValido && detalle.estado === "cargando" && (
        <p role="status" className="m-0 mb-6 text-civitas-text-muted">
          Cargando profesional…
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
        to={{ pathname: volverAlListado ? "/profesionales" : `/profesionales/${id}`, search }}
        className={linkClassName}
      >
        {volverAlListado ? "Volver al listado" : "Cancelar"}
      </Link>
    </>
  );
}

export default function ProfesionalFormPage() {
  const { id } = useParams();
  const { search } = useLocation();

  if (id === undefined) return <ProfesionalForm search={search} />;

  return <EditarProfesionalForm key={id} id={id} search={search} />;
}
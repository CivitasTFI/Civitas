import { RotateCw } from "lucide-react";
import Boton from "../components/common/Boton";
import { useEffect, useRef, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import {
  crearProfesional,
  obtenerProfesional,
  reemplazarProfesional,
} from "../services/profesionales-api.service";
import { ApiError } from "../services/http-client.service";
import type { DatosProfesional, Profesional } from "../types/profesional.types";

function obtenerMensajeErrorGuardado(error: unknown): string {
  if (error instanceof ApiError && error.message) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "No se pudo guardar el profesional. Intentá nuevamente.";
}

function ProfesionalForm({ search, profesional }: { search: string; profesional?: Profesional }) {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState(profesional?.nombre ?? "");
  const [apellido, setApellido] = useState(profesional?.apellido ?? "");
  const [dni, setDni] = useState(profesional?.dni ?? "");
  const [email, setEmail] = useState(profesional?.email ?? "");
  const [telefono, setTelefono] = useState(profesional?.telefono ?? "");
  const [matricula, setMatricula] = useState(profesional?.matricula ?? "");
  const [especialidad, setEspecialidad] = useState(profesional?.especialidad ?? "");
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const envioEnCurso = useRef(false);
  const formularioActivo = useRef(false);

  useEffect(() => {
    formularioActivo.current = true;
    return () => {
      formularioActivo.current = false;
    };
  }, []);

  const borradorValido = () =>
    [nombre, apellido, matricula, especialidad].every((valor) => /\S/.test(valor))
    && /^[0-9]{7,8}$/.test(dni.trim())
    && email.trim().length > 0;

  const enviar: SubmitEventHandler<HTMLFormElement> = async (event) => {
    if (!event.currentTarget.reportValidity() || !borradorValido() || envioEnCurso.current) return;

    const payload: DatosProfesional = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      dni: dni.trim(),
      email: email.trim(),
      matricula: matricula.trim(),
      especialidad: especialidad.trim(),
      ...(telefono.trim() ? { telefono: telefono.trim() } : {}),
    };

    envioEnCurso.current = true;
    setGuardando(true);
    setErrorGuardado(null);

    try {
      const guardado = profesional
        ? await reemplazarProfesional(profesional.id, payload)
        : await crearProfesional(payload);
      if (!formularioActivo.current) return;

      navigate(
        { pathname: `/profesionales/${guardado.id}`, search },
        {
          replace: true,
          state: {
            profesionalGuardado: {
              id: guardado.id,
              operacion: profesional ? "edicion" : "alta",
            },
          },
        },
      );
    } catch (error: unknown) {
      if (!formularioActivo.current) return;
      setErrorGuardado(obtenerMensajeErrorGuardado(error));
    } finally {
      envioEnCurso.current = false;
      if (formularioActivo.current) setGuardando(false);
    }
  };

  const limpiarError = () => {
    if (errorGuardado) setErrorGuardado(null);
  };

  return (
    <FormLayout
      title={profesional ? "Editar profesional" : "Nuevo profesional"}
      onSubmit={enviar}
      actions={
        <>
          <Link
            to={{ pathname: profesional ? `/profesionales/${profesional.id}` : "/profesionales", search }}
            className="civitas-link"
          >
            {profesional ? "Cancelar" : "Volver al listado"}
          </Link>
          <Boton variante="primary" type="submit" cargando={guardando}>
            {guardando
              ? "Guardando…"
              : profesional
                ? "Guardar cambios"
                : "Guardar profesional"}
          </Boton>
        </>
      }
    >
      {errorGuardado && (
        <p role="alert" data-tone="danger" className="civitas-feedback m-0">
          {errorGuardado}
        </p>
      )}
      <label>
        Nombre
        <input
          type="text"
          name="nombre"
          required
          maxLength={80}
          disabled={guardando}
          value={nombre}
          onChange={(event) => {
            setNombre(event.currentTarget.value);
            limpiarError();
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
          disabled={guardando}
          value={apellido}
          onChange={(event) => {
            setApellido(event.currentTarget.value);
            limpiarError();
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
          disabled={guardando}
          value={dni}
          onChange={(event) => {
            setDni(event.currentTarget.value);
            limpiarError();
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
          disabled={guardando}
          value={email}
          onChange={(event) => {
            setEmail(event.currentTarget.value);
            limpiarError();
          }}
        />
      </label>
      <label>
        Teléfono
        <input
          type="tel"
          name="telefono"
          maxLength={30}
          disabled={guardando}
          value={telefono}
          onChange={(event) => {
            setTelefono(event.currentTarget.value);
            limpiarError();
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
          disabled={guardando}
          value={matricula}
          onChange={(event) => {
            setMatricula(event.currentTarget.value);
            limpiarError();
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
          disabled={guardando}
          value={especialidad}
          onChange={(event) => {
            setEspecialidad(event.currentTarget.value);
            limpiarError();
          }}
        />
      </label>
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
      .then((prof) => {
        if (!controller.signal.aborted) setDetalle({ estado: "listo", profesional: prof });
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
        <p role="status" className="civitas-feedback mb-6">
          Cargando profesional…
        </p>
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
        to={{ pathname: volverAlListado ? "/profesionales" : `/profesionales/${id}`, search }}
        className="civitas-link"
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
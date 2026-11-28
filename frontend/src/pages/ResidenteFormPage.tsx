import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";
import { ApiError } from "../services/http-client.service";
import { actualizarResidente, crearResidente, obtenerResidente } from "../services/residentes-api.service";
import type { CrearResidenteInput } from "../types/residente.types";

interface FormValues {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  nombre: "",
  apellido: "",
  dni: "",
  email: "",
  telefono: "",
};

export default function ResidenteFormPage() {
  const { id } = useParams<{ id: string }>();
  return <FormularioResidente key={id ?? "nuevo"} id={id} />;
}

function FormularioResidente({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEditing = id !== undefined;
  const numeroId = Number(id);
  const idValido = id !== undefined && /^\d+$/.test(id) && Number.isSafeInteger(numeroId) && numeroId > 0;

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [cargando, setCargando] = useState(idValido);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [noEncontrado, setNoEncontrado] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const envioEnCurso = useRef(false);
  const formularioActivo = useRef(false);

  useEffect(() => {
    formularioActivo.current = true;
    return () => { formularioActivo.current = false; };
  }, []);

  useEffect(() => {
    if (!idValido) return;
    let activo = true;

    obtenerResidente(numeroId)
      .then((data) => {
        if (!activo) return;
        setValues({
          nombre: data.nombre,
          apellido: data.apellido,
          dni: data.dni,
          email: data.email,
          telefono: data.telefono ?? "",
        });
      })
      .catch((err: unknown) => {
        if (!activo) return;
        const msg = err instanceof Error ? err.message : "";
        if (err instanceof ApiError && err.status === 404) {
          setNoEncontrado(true);
        } else {
          setErrorCarga(msg || "No se pudo cargar el residente para editar.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [idValido, numeroId]);

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.nombre.trim()) {
      nextErrors.nombre = "El nombre es obligatorio.";
    }
    if (!form.apellido.trim()) {
      nextErrors.apellido = "El apellido es obligatorio.";
    }
    if (!form.dni.trim()) {
      nextErrors.dni = "El DNI es obligatorio.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "El correo electrónico es obligatorio.";
    }

    return nextErrors;
  };

  const handleChange = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrorGuardado(null);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    if (envioEnCurso.current) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload: CrearResidenteInput = {
      nombre: values.nombre.trim(),
      apellido: values.apellido.trim(),
      dni: values.dni.trim(),
      email: values.email.trim(),
      ...(values.telefono.trim() ? { telefono: values.telefono.trim() } : { telefono: "" }),
    };

    envioEnCurso.current = true;
    setGuardando(true);
    setErrorGuardado(null);

    try {
      const guardado = isEditing
        ? await actualizarResidente(numeroId, payload)
        : await crearResidente(payload);
      if (!formularioActivo.current) return;

      navigate(`/residentes/${guardado.personaId}`, {
        replace: true,
        state: {
          residenteGuardado: {
            id: guardado.personaId,
            operacion: isEditing ? "edicion" : "alta",
          },
        },
      });
    } catch (err: unknown) {
      if (!formularioActivo.current) return;
      setErrorGuardado(
        err instanceof Error && err.message
          ? err.message
          : "No se pudo guardar el residente. Intentá nuevamente."
      );
    } finally {
      envioEnCurso.current = false;
      if (formularioActivo.current) setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <p role="status" className="text-sm text-civitas-text-muted">
        Cargando datos del residente...
      </p>
    );
  }

  if (noEncontrado || (isEditing && !idValido)) {
    return (
      <div className="max-w-2xl rounded-xl border border-civitas-border bg-white p-6">
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-civitas-text">
          {idValido ? "Residente no encontrado" : "ID de residente inválido"}
        </h1>
        <p role="alert" className="mb-4 text-sm text-civitas-text-muted">
          {idValido
            ? "No existe el residente solicitado para editar."
            : "El identificador proporcionado no es válido."}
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

  if (errorCarga) {
    return (
      <div className="max-w-2xl rounded-xl border border-civitas-border bg-white p-6">
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-civitas-text">
          Error al cargar el formulario
        </h1>
        <p role="alert" className="mb-4 text-sm text-rose-700">
          {errorCarga}
        </p>
        <Link
          to="/residentes"
          className="text-xs font-semibold text-civitas-text-secondary underline"
        >
          Volver al listado
        </Link>
      </div>
    );
  }

  return (
    <FormLayout
      title={isEditing ? "Editar Residente" : "Nuevo Residente"}
      onSubmit={handleSubmit}
      actions={
        <>
          <Link
            to={isEditing ? `/residentes/${id}` : "/residentes"}
            className="inline-flex items-center rounded-md border border-solid border-civitas-control-border bg-white px-3.5 py-2.5 text-sm text-civitas-text-secondary no-underline hover:bg-civitas-hover"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={guardando}
            className="disabled:cursor-wait disabled:opacity-60"
          >
            {guardando
              ? "Guardando…"
              : isEditing
                ? "Guardar cambios"
                : "Guardar residente"}
          </button>
        </>
      }
    >
      {errorGuardado && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900"
        >
          {errorGuardado}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label>
          Nombre
          <input
            type="text"
            name="nombre"
            value={values.nombre}
            disabled={guardando}
            onChange={(e) => handleChange("nombre", e.target.value)}
            placeholder="Ej. Martín"
            aria-invalid={Boolean(errors.nombre)}
          />
          {errors.nombre && (
            <span role="alert" className="text-xs font-normal text-rose-600">
              {errors.nombre}
            </span>
          )}
        </label>

        <label>
          Apellido
          <input
            type="text"
            name="apellido"
            value={values.apellido}
            disabled={guardando}
            onChange={(e) => handleChange("apellido", e.target.value)}
            placeholder="Ej. Alcaraz"
            aria-invalid={Boolean(errors.apellido)}
          />
          {errors.apellido && (
            <span role="alert" className="text-xs font-normal text-rose-600">
              {errors.apellido}
            </span>
          )}
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label>
          DNI
          <input
            type="text"
            name="dni"
            value={values.dni}
            disabled={guardando}
            onChange={(e) => handleChange("dni", e.target.value)}
            placeholder="Ej. 38123456"
            aria-invalid={Boolean(errors.dni)}
          />
          {errors.dni && (
            <span role="alert" className="text-xs font-normal text-rose-600">
              {errors.dni}
            </span>
          )}
        </label>

        <label>
          Correo Electrónico
          <input
            type="email"
            name="email"
            value={values.email}
            disabled={guardando}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="nombre@ejemplo.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <span role="alert" className="text-xs font-normal text-rose-600">
              {errors.email}
            </span>
          )}
        </label>
      </div>

      <label>
        Teléfono (opcional)
        <input
          type="tel"
          name="telefono"
          value={values.telefono}
          disabled={guardando}
          onChange={(e) => handleChange("telefono", e.target.value)}
          placeholder="+54 291 456-7890"
        />
      </label>
    </FormLayout>
  );
}

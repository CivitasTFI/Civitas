import { useId, useState, type SubmitEventHandler } from "react";
import { Link } from "react-router";
import FormLayout from "../components/common/FormLayout";

export default function RegisterPage() {
  const [registrationState, setRegistrationState] = useState<
    "idle" | "password-mismatch" | "success"
  >("idle");
  const passwordErrorId = useId();
  const passwordsMismatch = registrationState === "password-mismatch";

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    const data = new FormData(event.currentTarget);

    if (data.get("password") !== data.get("confirmPassword")) {
      setRegistrationState("password-mismatch");
      return;
    }

    setRegistrationState("success");
  };

  return (
    <>
      {registrationState === "success" ? (
        <div className="min-w-0 max-w-[760px]">
          <h1 className="m-0 mb-6">Crear cuenta</h1>
          <p
            role="status"
            className="m-0 rounded-xl border border-solid border-civitas-accent bg-civitas-active-background p-6 text-civitas-active-text [@media(width<=600px)]:p-4"
          >
            Cuenta creada de forma simulada. Podés volver a iniciar sesión para continuar.
          </p>
        </div>
      ) : (
        <FormLayout
          title="Crear cuenta"
          onSubmit={handleSubmit}
          actions={<button type="submit">Crear cuenta</button>}
        >
          <p className="m-0 text-sm/normal text-civitas-text-muted">
            Registro de demostración: completá los datos para simular la creación de una cuenta.
          </p>
          <label>
            Nombre
            <input name="firstName" autoComplete="given-name" required />
          </label>
          <label>
            Apellido
            <input name="lastName" autoComplete="family-name" required />
          </label>
          <label>
            Correo electrónico
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Confirmar contraseña
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              aria-invalid={passwordsMismatch || undefined}
              aria-describedby={passwordsMismatch ? passwordErrorId : undefined}
              required
            />
          </label>
          {passwordsMismatch && (
            <p
              id={passwordErrorId}
              role="alert"
              className="m-0 font-medium text-civitas-text"
            >
              Las contraseñas no coinciden.
            </p>
          )}
        </FormLayout>
      )}
      <div className="mt-6">
        <Link
          to="/login"
          className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Volver a iniciar sesión
        </Link>
      </div>
    </>
  );
}

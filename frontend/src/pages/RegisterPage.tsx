import Boton from "../components/common/Boton";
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
            data-tone="success" className="civitas-feedback"
          >
            Cuenta creada de forma simulada. Podés volver a iniciar sesión para continuar.
          </p>
        </div>
      ) : (
        <FormLayout
          title="Crear cuenta"
          onSubmit={handleSubmit}
          actions={<Boton variante="primary" type="submit">Crear cuenta</Boton>}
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
              data-tone="danger" className="civitas-feedback"
            >
              Las contraseñas no coinciden.
            </p>
          )}
        </FormLayout>
      )}
      <div className="mt-6">
        <Link
          to="/login"
          className="civitas-link"
        >
          Volver a iniciar sesión
        </Link>
      </div>
    </>
  );
}

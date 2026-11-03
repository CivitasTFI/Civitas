import { useState } from "react";
import { Link } from "react-router";
import FormLayout from "../components/common/FormLayout";

export default function PasswordRecoveryPage() {
  const [requestSent, setRequestSent] = useState(false);

  const handleSubmit = () => {
    setRequestSent(true);
  };

  return (
    <>
      {requestSent ? (
        <div className="min-w-0 max-w-[760px]">
          <h1 className="m-0 mb-6">Recuperar contraseña</h1>
          <p
            role="status"
            className="m-0 rounded-xl border border-solid border-civitas-accent bg-civitas-active-background p-6 text-civitas-active-text [@media(width<=600px)]:p-4"
          >
            Solicitud de recuperación simulada. Podés volver a iniciar sesión.
          </p>
        </div>
      ) : (
        <FormLayout
          title="Recuperar contraseña"
          onSubmit={handleSubmit}
          actions={<button type="submit">Enviar solicitud</button>}
        >
          <p className="m-0 text-sm/normal text-civitas-text-muted">
            Recuperación de demostración: ingresá tu correo para simular una solicitud.
          </p>
          <label>
            Correo electrónico
            <input type="email" name="email" autoComplete="email" required />
          </label>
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

import Boton from "../components/common/Boton";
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
            data-tone="success" className="civitas-feedback"
          >
            Solicitud de recuperación simulada. Podés volver a iniciar sesión.
          </p>
        </div>
      ) : (
        <FormLayout
          title="Recuperar contraseña"
          onSubmit={handleSubmit}
          actions={<Boton variante="primary" type="submit">Enviar solicitud</Boton>}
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
          className="civitas-link"
        >
          Volver a iniciar sesión
        </Link>
      </div>
    </>
  );
}

import Boton from "../components/common/Boton";
import { Link, useNavigate } from "react-router";
import FormLayout from "../components/common/FormLayout";

export default function LoginPage() {
  const navigate = useNavigate();

  const handleSubmit = () => {
    navigate("/", { replace: true });
  };

  return (
    <>
      <FormLayout
        title="Iniciar sesión"
        onSubmit={handleSubmit}
        actions={<Boton variante="primary" type="submit">Ingresar</Boton>}
      >
        <p className="m-0 text-sm/normal text-civitas-text-muted">
          Acceso de demostración: usá un correo válido y una contraseña para ingresar.
        </p>
        <label>
          Correo electrónico
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
      </FormLayout>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link
          to="/registro"
          className="civitas-link"
        >
          Crear cuenta
        </Link>
        <Link
          to="/recuperar-contrasena"
          className="civitas-link"
        >
          Olvidé mi contraseña
        </Link>
      </div>
    </>
  );
}

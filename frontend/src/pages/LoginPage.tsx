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
        actions={<button type="submit">Ingresar</button>}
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
          className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Crear cuenta
        </Link>
        <Link
          to="/recuperar-contrasena"
          className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Olvidé mi contraseña
        </Link>
      </div>
    </>
  );
}

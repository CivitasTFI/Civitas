import { Link } from "react-router";

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-[0.67em]">Iniciar sesión</h1>
      <div className="flex flex-wrap gap-4">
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

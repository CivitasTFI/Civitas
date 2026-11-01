import { Link } from "react-router";

export default function PasswordRecoveryPage() {
  return (
    <>
      <h1 className="mb-[0.67em]">Recuperar contraseña</h1>
      <Link
        to="/login"
        className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        Volver a iniciar sesión
      </Link>
    </>
  );
}

import { Link, useLocation } from "react-router";

export default function UnidadesPage() {
  const { search } = useLocation();

  return (
    <>
      <h1 className="mb-6">Unidades funcionales</h1>
      <Link
        to={{ pathname: "/unidades/nueva", search }}
        className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        Nueva unidad funcional
      </Link>
    </>
  );
}

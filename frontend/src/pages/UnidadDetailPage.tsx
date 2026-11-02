import { Link, useLocation, useParams } from "react-router";

export default function UnidadDetailPage() {
  const { id } = useParams();
  const { search } = useLocation();

  return (
    <>
      <h1 className="mb-6">Detalle de unidad funcional</h1>
      <div className="flex flex-wrap gap-4">
        <Link
          to={{ pathname: `/unidades/${id}/editar`, search }}
          className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Editar unidad
        </Link>
        <Link
          to={{ pathname: "/unidades", search }}
          className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Volver al listado
        </Link>
      </div>
    </>
  );
}

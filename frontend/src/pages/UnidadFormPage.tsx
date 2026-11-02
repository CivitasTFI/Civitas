import { Link, useLocation, useParams } from "react-router";

export default function UnidadFormPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const isEditing = id !== undefined;

  return (
    <>
      <h1 className="mb-6">
        {isEditing ? "Editar unidad funcional" : "Nueva unidad funcional"}
      </h1>
      <Link
        to={{ pathname: isEditing ? `/unidades/${id}` : "/unidades", search }}
        className="text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
      >
        {isEditing ? "Cancelar" : "Volver al listado"}
      </Link>
    </>
  );
}

import { useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useParams } from "react-router";
import FormLayout from "../components/common/FormLayout";

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

function NuevaUnidadForm({ search }: { search: string }) {
  const [piso, setPiso] = useState("");
  const [consorcio, setConsorcio] = useState("");
  const [validado, setValidado] = useState(false);

  const validar: SubmitEventHandler<HTMLFormElement> = (event) => {
    setValidado(event.currentTarget.reportValidity());
  };

  return (
    <FormLayout
      title="Nueva unidad funcional"
      onSubmit={validar}
      actions={
        <>
          <Link to={{ pathname: "/unidades", search }} className={linkClassName}>
            Volver al listado
          </Link>
          <button type="submit">Validar datos</button>
        </>
      }
    >
      <p className="m-0 text-civitas-text-muted">
        Podés completar y validar los datos. El guardado está pendiente de una próxima actualización.
      </p>
      <label>
        Piso y departamento
        <input
          type="text"
          name="piso_dpto"
          required
          maxLength={20}
          pattern={".*\\S.*"}
          title="Ingresá hasta 20 caracteres y al menos uno que no sea un espacio."
          value={piso}
          onChange={(event) => {
            setPiso(event.currentTarget.value);
            setValidado(false);
          }}
        />
      </label>
      <label>
        ID de consorcio
        <input
          type="number"
          name="consorcio_id"
          required
          min={1}
          max={Number.MAX_SAFE_INTEGER}
          step={1}
          value={consorcio}
          onChange={(event) => {
            setConsorcio(event.currentTarget.value);
            setValidado(false);
          }}
        />
      </label>
      {validado && (
        <p role="status" className="m-0 text-civitas-text-muted">
          Datos válidos. No se guardaron cambios.
        </p>
      )}
    </FormLayout>
  );
}

export default function UnidadFormPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const isEditing = id !== undefined;

  if (!isEditing) return <NuevaUnidadForm search={search} />;

  return (
    <>
      <h1 className="mb-6">
        {isEditing ? "Editar unidad funcional" : "Nueva unidad funcional"}
      </h1>
      <Link
        to={{ pathname: isEditing ? `/unidades/${id}` : "/unidades", search }}
        className={linkClassName}
      >
        {isEditing ? "Cancelar" : "Volver al listado"}
      </Link>
    </>
  );
}

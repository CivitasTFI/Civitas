import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import ProfesionalesPagination from "../components/profesionales/ProfesionalesPagination";
import { listarProfesionales } from "../services/profesionales-api.service";
import type { Profesional, ProfesionalesPaginados, ProfesionalesQuery } from "../types/profesional.types";

type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: ProfesionalesPaginados }
  | { estado: "error" };

const linkClassName = "text-civitas-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const inputClassName = "w-full min-w-0 rounded-md border border-solid border-civitas-control-border bg-white px-3 py-2.5 text-civitas-text [font:inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";
const primaryButtonClassName = "cursor-pointer rounded-md border border-solid border-civitas-accent bg-civitas-accent px-3.5 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent";

function leerEntero(params: URLSearchParams, nombre: string, valorPredeterminado?: number) {
  const valor = params.get(nombre);
  if (valor === null) return valorPredeterminado;

  const numero = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
    throw new Error(`El parámetro ${nombre} debe ser un entero seguro positivo`);
  }
  return numero;
}

function leerConsulta(search: string): ProfesionalesQuery {
  const params = new URLSearchParams(search);
  const sortBy = params.get("sortBy") ?? "id";
  const order = params.get("order") ?? "asc";
  if (sortBy !== "id") throw new Error("Ordenamiento inválido");
  if (order !== "asc" && order !== "desc") throw new Error("Dirección de ordenamiento inválida");

  return {
    page: leerEntero(params, "page", 1),
    limit: leerEntero(params, "limit", 10),
    sortBy,
    order,
    nombre: params.get("nombre")?.trim() || undefined,
    apellido: params.get("apellido")?.trim() || undefined,
    especialidad: params.get("especialidad")?.trim() || undefined,
    matricula: params.get("matricula")?.trim() || undefined,
  };
}

function nombreCompleto(profesional: Profesional) {
  return `${profesional.nombre} ${profesional.apellido}`;
}

export default function ProfesionalesPage() {
  const { search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [nombre, setNombre] = useState(() => searchParams.get("nombre") ?? "");
  const [apellido, setApellido] = useState(() => searchParams.get("apellido") ?? "");
  const [especialidad, setEspecialidad] = useState(() => searchParams.get("especialidad") ?? "");
  const [matricula, setMatricula] = useState(() => searchParams.get("matricula") ?? "");
  const [listado, setListado] = useState<EstadoListado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  const ordenActual = (() => {
    try {
      const params = new URLSearchParams(search);
      const order = params.get("order") ?? "asc";
      return order === "desc" ? "desc" : "asc";
    } catch {
      return "asc";
    }
  })();

  useEffect(() => {
    const params = new URLSearchParams(search);
    setNombre(params.get("nombre") ?? "");
    setApellido(params.get("apellido") ?? "");
    setEspecialidad(params.get("especialidad") ?? "");
    setMatricula(params.get("matricula") ?? "");
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setListado({ estado: "cargando" });

    try {
      listarProfesionales(leerConsulta(search), { signal: controller.signal })
        .then((resultado) => {
          if (!controller.signal.aborted) setListado({ estado: "listo", resultado });
        })
        .catch(() => {
          if (!controller.signal.aborted) setListado({ estado: "error" });
        });
    } catch {
      setListado({ estado: "error" });
    }

    return () => controller.abort();
  }, [search, intento]);

  const aplicarFiltros = (
    nuevoNombre: string,
    nuevoApellido: string,
    nuevaEspecialidad: string,
    nuevaMatricula: string,
  ) => {
    const params = new URLSearchParams(search);
    const campos = [
      ["nombre", nuevoNombre.trim()],
      ["apellido", nuevoApellido.trim()],
      ["especialidad", nuevaEspecialidad.trim()],
      ["matricula", nuevaMatricula.trim()],
    ] as const;
    for (const [clave, valor] of campos) {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    }
    params.set("page", "1");
    params.set("limit", searchParams.get("limit") ?? "10");
    if (!params.has("sortBy")) params.set("sortBy", "id");
    if (!params.has("order")) params.set("order", "asc");

    setNombre(campos[0][1]);
    setApellido(campos[1][1]);
    setEspecialidad(campos[2][1]);
    setMatricula(campos[3][1]);
    if (params.toString() === searchParams.toString()) {
      setIntento((actual) => actual + 1);
    } else {
      setSearchParams(params);
    }
  };

  const buscar: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    aplicarFiltros(nombre, apellido, especialidad, matricula);
  };

  const limpiarFiltros = () => aplicarFiltros("", "", "", "");

  const cambiarPaginacion = (page: number, limit: number) => {
    const params = new URLSearchParams(search);
    params.set("page", String(page));
    params.set("limit", String(limit));
    setSearchParams(params);
  };

  const cambiarOrden = (order: "asc" | "desc") => {
    const params = new URLSearchParams(search);
    params.set("sortBy", "id");
    params.set("order", order);
    params.set("page", "1");
    setSearchParams(params);
  };

  const filtros = (
    <div className="mb-6 grid gap-4">
      <form
        aria-label="Buscar profesionales"
        onSubmit={buscar}
        className="flex flex-wrap items-end gap-4 rounded-xl border border-solid border-civitas-border bg-white p-4"
      >
        <label className="grid min-w-0 flex-1 basis-40 gap-2 font-medium">
          Nombre
          <input
            type="text"
            name="nombre"
            value={nombre}
            onChange={(event) => setNombre(event.currentTarget.value)}
            className={inputClassName}
          />
        </label>
        <label className="grid min-w-0 flex-1 basis-40 gap-2 font-medium">
          Apellido
          <input
            type="text"
            name="apellido"
            value={apellido}
            onChange={(event) => setApellido(event.currentTarget.value)}
            className={inputClassName}
          />
        </label>
        <label className="grid min-w-0 flex-1 basis-40 gap-2 font-medium">
          Especialidad
          <input
            type="text"
            name="especialidad"
            value={especialidad}
            onChange={(event) => setEspecialidad(event.currentTarget.value)}
            className={inputClassName}
          />
        </label>
        <label className="grid min-w-0 flex-1 basis-40 gap-2 font-medium">
          Matrícula
          <input
            type="text"
            name="matricula"
            value={matricula}
            onChange={(event) => setMatricula(event.currentTarget.value)}
            className={inputClassName}
          />
        </label>
        <button type="submit" className={primaryButtonClassName}>Buscar</button>
        <button
          type="button"
          onClick={limpiarFiltros}
          className="cursor-pointer rounded-md border border-solid border-civitas-control-border bg-white px-3.5 py-2.5 text-civitas-text-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          Limpiar filtros
        </button>
      </form>
      <label className="flex w-fit flex-wrap items-center gap-2 font-medium">
        Orden por ID
        <select
          value={ordenActual}
          onChange={(event) => cambiarOrden(event.currentTarget.value === "desc" ? "desc" : "asc")}
          className="rounded-md border border-solid border-civitas-control-border bg-white px-3 py-2.5 text-civitas-text [font:inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </label>
    </div>
  );

  const nuevoProfesional = (
    <Link
      to={{ pathname: "/profesionales/nueva", search }}
      className={linkClassName}
    >
      Nuevo profesional
    </Link>
  );

  const columns: ListColumn<Profesional>[] = [
    { key: "id", header: "ID", render: (profesional) => profesional.id },
    {
      key: "nombre",
      header: "Nombre y apellido",
      render: (profesional) => (
        <Link
          to={{ pathname: `/profesionales/${profesional.id}`, search }}
          className={linkClassName}
        >
          {nombreCompleto(profesional)}
        </Link>
      ),
    },
    { key: "especialidad", header: "Especialidad", render: (profesional) => profesional.especialidad },
    { key: "matricula", header: "Matrícula", render: (profesional) => profesional.matricula },
  ];

  const content = listado.estado === "cargando" ? (
    <p role="status" className="m-0 text-civitas-text-muted">
      Cargando profesionales…
    </p>
  ) : listado.estado === "error" ? (
    <div className="rounded-xl border border-solid border-civitas-border bg-white p-6 [@media(width<=600px)]:p-4">
      <p role="alert" className="m-0 mb-4">
        No se pudieron cargar los profesionales.
      </p>
      <button
        type="button"
        onClick={() => setIntento((actual) => actual + 1)}
        className={primaryButtonClassName}
      >
        Reintentar
      </button>
    </div>
  ) : undefined;

  return (
    <>
      <ListLayout
        title="Profesionales"
        columns={columns}
        items={listado.estado === "listo" ? listado.resultado.data : []}
        getRowKey={(profesional) => profesional.id}
        actions={nuevoProfesional}
        toolbar={filtros}
        content={content}
        emptyMessage="No hay profesionales para mostrar."
      />
      {listado.estado === "listo" && (
        <ProfesionalesPagination resultado={listado.resultado} onChange={cambiarPaginacion} />
      )}
    </>
  );
}
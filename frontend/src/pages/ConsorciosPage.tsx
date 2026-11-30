import { Plus, RotateCw, Search } from "lucide-react";
import { useEffect, useState, type SubmitEventHandler } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import Boton from "../components/common/Boton";
import ListLayout, { type ListColumn } from "../components/common/ListLayout";
import Paginacion from "../components/common/Paginacion";
import { listarConsorcios } from "../services/consorcios-api.service";
import type { Consorcio, ConsorciosPaginados, ConsorciosQuery } from "../types/consorcio.types";

type EstadoListado =
  | { estado: "cargando" }
  | { estado: "listo"; resultado: ConsorciosPaginados }
  | { estado: "error" };

function leerEntero(params: URLSearchParams, nombre: string, valorPredeterminado: number): number {
  const valor = params.get(nombre);
  if (valor === null) return valorPredeterminado;

  const numero = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
    throw new Error(`El parámetro ${nombre} debe ser un entero seguro positivo`);
  }
  return numero;
}

function leerConsulta(search: string): ConsorciosQuery {
  const params = new URLSearchParams(search);
  return {
    page: leerEntero(params, "page", 1),
    limit: leerEntero(params, "limit", 10),
    nombre: params.get("nombre")?.trim() || undefined,
    calle: params.get("calle")?.trim() || undefined,
    ciudad: params.get("ciudad")?.trim() || undefined,
  };
}

function crearColumnas(search: string): ListColumn<Consorcio>[] {
  return [
    { key: "id", header: "ID", render: (consorcio) => consorcio.id },
    {
      key: "nombre",
      header: "Nombre",
      render: (consorcio) => (
        <Link
          to={{ pathname: `/consorcios/${consorcio.id}`, search }}
          className="civitas-link"
        >
          {consorcio.nombre}
        </Link>
      ),
    },
    { key: "calle", header: "Calle", render: (consorcio) => consorcio.calle },
    { key: "numero", header: "Número", render: (consorcio) => consorcio.numero },
    { key: "ciudad", header: "Ciudad", render: (consorcio) => consorcio.ciudad },
  ];
}

export default function ConsorciosPage() {
  const { search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [nombre, setNombre] = useState(() => searchParams.get("nombre") ?? "");
  const [calle, setCalle] = useState(() => searchParams.get("calle") ?? "");
  const [ciudad, setCiudad] = useState(() => searchParams.get("ciudad") ?? "");
  const [listado, setListado] = useState<EstadoListado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const columnas = crearColumnas(search);

  useEffect(() => {
    const params = new URLSearchParams(search);
    setNombre(params.get("nombre") ?? "");
    setCalle(params.get("calle") ?? "");
    setCiudad(params.get("ciudad") ?? "");
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setListado({ estado: "cargando" });

    try {
      listarConsorcios(leerConsulta(search), { signal: controller.signal })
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

  const aplicarFiltros = (nuevoNombre: string, nuevaCalle: string, nuevaCiudad: string) => {
    const params = new URLSearchParams(search);
    const campos = [
      ["nombre", nuevoNombre.trim()],
      ["calle", nuevaCalle.trim()],
      ["ciudad", nuevaCiudad.trim()],
    ] as const;
    for (const [clave, valor] of campos) {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    }
    params.set("page", "1");
    params.set("limit", searchParams.get("limit") ?? "10");

    setNombre(campos[0][1]);
    setCalle(campos[1][1]);
    setCiudad(campos[2][1]);
    if (params.toString() === searchParams.toString()) {
      setIntento((actual) => actual + 1);
    } else {
      setSearchParams(params);
    }
  };

  const buscar: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    aplicarFiltros(nombre, calle, ciudad);
  };

  const cambiarPaginacion = (page: number, limit: number) => {
    const params = new URLSearchParams(search);
    params.set("page", String(page));
    params.set("limit", String(limit));
    setSearchParams(params);
  };

  const filtros = (
    <form
      aria-label="Buscar consorcios"
      onSubmit={buscar}
      className="civitas-toolbar"
    >
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Nombre
        <input
          type="text"
          name="nombre"
          value={nombre}
          onChange={(event) => setNombre(event.currentTarget.value)}
          className="civitas-control w-full"
        />
      </label>
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Calle
        <input
          type="text"
          name="calle"
          value={calle}
          onChange={(event) => setCalle(event.currentTarget.value)}
          className="civitas-control w-full"
        />
      </label>
      <label className="grid min-w-0 flex-1 basis-48 gap-2 font-medium">
        Ciudad
        <input
          type="text"
          name="ciudad"
          value={ciudad}
          onChange={(event) => setCiudad(event.currentTarget.value)}
          className="civitas-control w-full"
        />
      </label>
      <Boton icono={Search} type="submit">Buscar</Boton>
      <Boton type="button" onClick={() => aplicarFiltros("", "", "")}>Limpiar filtros</Boton>
    </form>
  );

  const nuevoConsorcio = (
    <Link
      to={{ pathname: "/consorcios/nuevo", search }}
      className="civitas-btn civitas-btn-primary"
    >
      <Plus size={16} aria-hidden="true" />
      Nuevo consorcio
    </Link>
  );

  const contenido = listado.estado === "cargando" ? (
    <p role="status" className="civitas-feedback">
      Cargando consorcios…
    </p>
  ) : listado.estado === "error" ? (
    <div className="civitas-panel p-4 sm:p-6">
      <p role="alert" data-tone="danger" className="civitas-feedback mb-4">
        No se pudieron cargar los consorcios.
      </p>
      <Boton
        icono={RotateCw}
        type="button"
        onClick={() => setIntento((actual) => actual + 1)}
      >
        Reintentar
      </Boton>
    </div>
  ) : undefined;

  return (
    <ListLayout
      title="Consorcios"
      columns={columnas}
      items={listado.estado === "listo" ? listado.resultado.data : []}
      getRowKey={(consorcio) => consorcio.id}
      actions={nuevoConsorcio}
      toolbar={filtros}
      content={contenido}
      emptyMessage={
        searchParams.get("nombre") || searchParams.get("calle") || searchParams.get("ciudad")
          ? "No hay consorcios que coincidan con la búsqueda."
          : "No hay consorcios para mostrar."
      }
      pagination={listado.estado === "listo" && (
        <Paginacion
          paginaActual={listado.resultado.meta.page}
          totalPaginas={listado.resultado.meta.totalPages}
          totalRegistros={listado.resultado.meta.total}
          registrosPorPagina={listado.resultado.meta.limit}
          alCambiarPagina={(page) => cambiarPaginacion(page, listado.resultado.meta.limit)}
          alCambiarRegistrosPorPagina={(limit) => cambiarPaginacion(1, limit)}
        />
      )}
    />
  );
}

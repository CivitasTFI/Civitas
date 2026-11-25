import React from "react";
import { Link } from "react-router";

const estadisticasMock = [
  { label: "Unidades Funcionales", valor: "48", detalle: "100% ocupadas · Ejemplo mock" },
  { label: "Residentes Activos", valor: "112", detalle: "+4 este mes · Ejemplo mock" },
  { label: "Expensas Cobradas", valor: "87%", detalle: "Período Nov 2026 · Ejemplo mock" },
  { label: "Reclamos Abiertos", valor: "3", detalle: "1 urgente · Ejemplo mock" },
];

const accesosRapidos = [
  {
    titulo: "Consorcios",
    descripcion: "Administración de edificios y complejos.",
    ruta: "/consorcios",
    icono: "🏢",
  },
  {
    titulo: "Unidades funcionales",
    descripcion: "Listado de departamentos, cocheras y lotes.",
    ruta: "/unidades",
    icono: "🏠",
  },
  {
    titulo: "Residentes",
    descripcion: "Padrón de propietarios e inquilinos.",
    ruta: "/residentes",
    icono: "👥",
  },
  {
    titulo: "Profesionales",
    descripcion: "Padrón de matriculados, proveedores y especialidades.",
    ruta: "/profesionales",
    icono: "🛠️",
  },
  {
    titulo: "Reclamos",
    descripcion: "Seguimiento de mantenimiento y solicitudes.",
    ruta: "/reclamos",
    icono: "⚠️",
  },
];

export const Home: React.FC = () => {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 font-sans text-civitas-text">
      <section className="border-b border-civitas-border pb-5">
        <h1 className="m-0 text-4xl font-extrabold tracking-tight text-civitas-text">
          Civitas
        </h1>
        <p className="m-0 mt-1 text-base font-medium text-civitas-text-muted">
          Sistema de Gestión Integral de Consorcios
        </p>
      </section>

      {/* Estadísticas Mock */}
      <section aria-label="Estadísticas generales">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-sm font-bold uppercase tracking-wider text-civitas-text-muted">
            Resumen General
          </h2>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            Datos de ejemplo (Mock)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {estadisticasMock.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-civitas-border bg-white p-5 shadow-xs"
            >
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
                {stat.label}
              </p>
              <p className="m-0 mt-2 font-mono text-3xl font-extrabold text-civitas-text">
                {stat.valor}
              </p>
              <p className="m-0 mt-1 text-xs text-civitas-text-muted">{stat.detalle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Accesos Rápidos */}
      <section aria-label="Accesos rápidos">
        <h2 className="m-0 mb-4 text-sm font-bold uppercase tracking-wider text-civitas-text-muted">
          Accesos Rápidos
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accesosRapidos.map((item) => (
            <Link
              key={item.ruta}
              to={item.ruta}
              className="group flex flex-col justify-between rounded-xl border border-civitas-border bg-white p-5 no-underline shadow-xs transition-all hover:border-civitas-accent hover:shadow-md"
            >
              <div>
                <span
                  aria-hidden="true"
                  className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-civitas-control-border bg-civitas-background text-lg"
                >
                  {item.icono}
                </span>
                <h3 className="m-0 text-base font-bold text-civitas-text group-hover:text-civitas-primary">
                  {item.titulo}
                </h3>
                <p className="m-0 mt-1 text-xs leading-relaxed text-civitas-text-muted">
                  {item.descripcion}
                </p>
              </div>
              <span className="mt-4 text-xs font-bold text-civitas-primary">
                Ingresar →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
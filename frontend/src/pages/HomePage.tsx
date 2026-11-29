import { ArrowRight, Building2, ClipboardList, DoorOpen, HardHat, UsersRound } from "lucide-react";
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
    icono: Building2,
  },
  {
    titulo: "Unidades funcionales",
    descripcion: "Listado de departamentos, cocheras y lotes.",
    ruta: "/unidades",
    icono: DoorOpen,
  },
  {
    titulo: "Residentes",
    descripcion: "Padrón de propietarios e inquilinos.",
    ruta: "/residentes",
    icono: UsersRound,
  },
  {
    titulo: "Profesionales",
    descripcion: "Padrón de matriculados, proveedores y especialidades.",
    ruta: "/profesionales",
    icono: HardHat,
  },
  {
    titulo: "Reclamos",
    descripcion: "Seguimiento de mantenimiento y solicitudes.",
    ruta: "/reclamos",
    icono: ClipboardList,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 font-sans text-civitas-text">
      <section className="border-b border-civitas-border pb-5">
        <h1 className="m-0 text-civitas-text">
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
          <span className="civitas-badge" data-tone="warning">
            Datos de ejemplo (Mock)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {estadisticasMock.map((stat) => (
            <div
              key={stat.label}
              className="civitas-panel bg-civitas-chrome p-5"
            >
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
                {stat.label}
              </p>
              <p className="m-0 mt-2 font-display text-3xl font-bold tabular-nums text-civitas-primary">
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
          {accesosRapidos.map(({ icono: Icono, ...item }) => (
            <Link
              key={item.ruta}
              to={item.ruta}
              className="civitas-panel group flex flex-col justify-between p-5 no-underline motion-safe:transition-colors hover:border-civitas-focus"
            >
              <div>
                <span
                  aria-hidden="true"
                  className="mb-3 flex size-10 items-center justify-center rounded-lg bg-civitas-selected text-civitas-primary"
                >
                  <Icono size={20} />
                </span>
                <h3 className="m-0 text-base font-bold text-civitas-text group-hover:text-civitas-primary">
                  {item.titulo}
                </h3>
                <p className="m-0 mt-1 text-sm leading-relaxed text-civitas-text-muted">
                  {item.descripcion}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-civitas-primary">
                Ingresar <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

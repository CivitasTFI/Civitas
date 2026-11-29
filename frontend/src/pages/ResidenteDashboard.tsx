import { ArrowRight, CalendarDays, ClipboardList, CreditCard, Megaphone, Receipt } from "lucide-react";
import Boton from "../components/common/Boton";
import React from "react";
import { NavLink } from "react-router";

interface ExpensaResumen {
  periodo: string;
  monto: string;
  vencimiento: string;
  estado: "Pendiente" | "Pagado";
}

const expensaActual: ExpensaResumen = {
  periodo: "Noviembre 2026",
  monto: "$ 48.500,00",
  vencimiento: "15/11/2026",
  estado: "Pendiente",
};

const accesosRapidos = [
  {
    titulo: "Mis Expensas",
    descripcion: "Ver liquidación detallada y comprobantes.",
    icon: Receipt,
    path: "/mis-expensas",
  },
  {
    titulo: "Nuevo Reclamo",
    descripcion: "Notificar filtraciones, ruidos u homologaciones.",
    icon: ClipboardList,
    path: "/reclamos/nuevo",
  },
  {
    titulo: "Espacios Comunes",
    descripcion: "Reservar el SUM, parrilla o quincho.",
    icon: CalendarDays,
    path: "/reservas",
  },
  {
    titulo: "Comunidad & Avisos",
    descripcion: "Comunicados de la administración y reglamento.",
    icon: Megaphone,
    path: "/avisos",
  },
];

export const ResidenteDashboard: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto font-sans text-civitas-text">
      {/* Saludo y UF asignada */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-civitas-border pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-civitas-text-muted">
            Consorcio Las Luces - Lote 12
          </span>
          <h1 className="text-civitas-text mt-1">
            Hola, Alex
          </h1>
          <p className="text-sm text-civitas-text-muted mt-0.5">
            Unidad Funcional: <strong className="text-civitas-text">Piso 4 - Dpto B</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="civitas-badge" data-tone="info">
            Propietario
          </span>
        </div>
      </section>

      {/* Widget destacado: Estado de Cuenta / Expensas */}
      <section className="civitas-panel flex flex-col items-start justify-between gap-6 p-4 md:flex-row md:items-center md:p-6">
        <div className="flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-civitas-selected text-civitas-primary">
            <CreditCard size={24} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
                Próximo Vencimiento ({expensaActual.periodo})
              </span>
              <span className="civitas-badge" data-tone={expensaActual.estado === "Pagado" ? "success" : "warning"}>
                {expensaActual.estado}
              </span>
            </div>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums sm:text-3xl">
              {expensaActual.monto}
            </p>
            <p className="text-xs text-civitas-text-muted mt-0.5">
              Vence el {expensaActual.vencimiento}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Boton variante="primary" className="flex-1 md:flex-none">
            Pagar Expensas
          </Boton>
          <NavLink
            to="/mis-expensas"
            className="civitas-btn civitas-btn-secondary flex-1 md:flex-none"
          >
            Ver Detalle
          </NavLink>
        </div>
      </section>

      {/* Accesos directos a gestiones del residente */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accesosRapidos.map(({ icon: Icono, ...item }) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="civitas-panel group flex flex-col justify-between p-5 no-underline motion-safe:transition-colors hover:border-civitas-focus"
          >
            <div>
              <span
                aria-hidden="true"
                className="mb-4 flex size-10 items-center justify-center rounded-lg bg-civitas-selected text-civitas-primary"
              >
                <Icono size={20} />
              </span>
              <h2 className="text-base font-bold text-civitas-text group-hover:text-civitas-primary transition-colors">
                {item.titulo}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-civitas-text-muted">
                {item.descripcion}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-civitas-primary">
              <span>Acceder</span>
              <ArrowRight size={16} aria-hidden="true" />
            </div>
          </NavLink>
        ))}
      </section>
    </div>
  );
};

export default ResidenteDashboard;

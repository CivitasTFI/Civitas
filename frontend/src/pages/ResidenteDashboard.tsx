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
    icon: "🧾",
    path: "/mis-expensas",
  },
  {
    titulo: "Nuevo Reclamo",
    descripcion: "Notificar filtraciones, ruidos u homologaciones.",
    icon: "⚠️",
    path: "/reclamos/nuevo",
  },
  {
    titulo: "Espacios Comunes",
    descripcion: "Reservar el SUM, parrilla o quincho.",
    icon: "📅",
    path: "/reservas",
  },
  {
    titulo: "Comunidad & Avisos",
    descripcion: "Comunicados de la administración y reglamento.",
    icon: "📢",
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
          <h1 className="text-3xl font-extrabold tracking-tight text-civitas-text mt-1">
            Hola, Martín 👋
          </h1>
          <p className="text-sm text-civitas-text-muted mt-0.5">
            Unidad Funcional: <strong className="text-civitas-text">Piso 4 - Dpto B</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-civitas-primary/10 text-civitas-primary rounded-full text-xs font-bold border border-civitas-primary/20">
            Propietario
          </span>
        </div>
      </section>

      {/* Widget destacado: Estado de Cuenta / Expensas */}
      <section className="bg-civitas-surface border border-civitas-border rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-civitas-active-background rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-inner">
            💳
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-civitas-text-muted">
                Próximo Vencimiento ({expensaActual.periodo})
              </span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                {expensaActual.estado}
              </span>
            </div>
            <p className="text-3xl font-black text-civitas-text mt-1">
              {expensaActual.monto}
            </p>
            <p className="text-xs text-civitas-text-muted mt-0.5">
              Vence el {expensaActual.vencimiento}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none px-5 py-2.5 bg-civitas-primary text-white rounded-xl text-sm font-bold hover:opacity-95 transition-opacity shadow-sm">
            Pagar Expensas
          </button>
          <NavLink
            to="/mis-expensas"
            className="flex-1 md:flex-none px-4 py-2.5 border border-civitas-control-border rounded-xl text-sm font-semibold text-center hover:bg-civitas-hover transition-colors no-underline text-civitas-text"
          >
            Ver Detalle
          </NavLink>
        </div>
      </section>

      {/* Accesos directos a gestiones del residente */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accesosRapidos.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="group flex flex-col justify-between p-5 bg-civitas-surface border border-civitas-border rounded-2xl shadow-xs no-underline hover:border-civitas-accent hover:shadow-md transition-all duration-200"
          >
            <div>
              <span
                aria-hidden="true"
                className="w-10 h-10 bg-civitas-background rounded-xl flex items-center justify-center text-xl shadow-xs border border-civitas-control-border mb-4"
              >
                {item.icon}
              </span>
              <h2 className="text-base font-bold text-civitas-text group-hover:text-civitas-primary transition-colors">
                {item.titulo}
              </h2>
              <p className="text-xs text-civitas-text-muted mt-1 leading-relaxed">
                {item.descripcion}
              </p>
            </div>
            <div className="mt-4 text-xs font-bold text-civitas-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Acceder</span>
              <span>→</span>
            </div>
          </NavLink>
        ))}
      </section>
    </div>
  );
};

export default ResidenteDashboard;
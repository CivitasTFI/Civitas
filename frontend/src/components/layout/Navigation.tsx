import { useState } from "react";
import { NavLink, useMatch } from "react-router";

const navigationItems = [
  { label: "Inicio", path: "/", icon: "📊" },
  { label: "Consorcios", path: "/consorcios", icon: "🏢" },
  { label: "Unidades funcionales", path: "/unidades", icon: "🏠" },
  { label: "Residentes", path: "/residentes", icon: "👥" },
  { label: "Profesionales", path: "/profesionales", icon: "🛠️" },
  { label: "Reclamos", path: "/reclamos", icon: "⚠️" },
  { label: "Perfil", path: "/perfil", icon: "👤" },
];

export default function Navigation() {
  const unidadDetailMatch = useMatch("/unidades/:id");
  const unidadEditMatch = useMatch("/unidades/:id/editar");
  const isUnidadSubroute = Boolean(unidadDetailMatch || unidadEditMatch);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      {/* Botón flotante para móviles */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Abrir menú de navegación"
        className="hidden [@media(width<=760px)]:flex fixed bottom-4 left-4 z-50 w-12 h-12 bg-civitas-primary text-white rounded-full items-center justify-center shadow-lg focus:outline-none"
      >
        {isMobileOpen ? "✕" : "☰"}
      </button>

      {/* Overlay para mobile */}
      {isMobileOpen && (
        <div
          className="hidden [@media(width<=760px)]:block fixed inset-0 bg-black/40 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Layout */}
      <aside
        className={`group sticky top-16 h-[calc(100vh-4rem)] bg-civitas-surface border-r border-civitas-border z-30 transition-all duration-300 ease-in-out flex flex-col justify-between p-3 font-sans text-civitas-text shrink-0 ${
          isMobileOpen
            ? "fixed top-16 left-0 w-64 translate-x-0 z-50 shadow-2xl overflow-y-auto"
            : "w-16 hover:w-64 [@media(width<=760px)]:-translate-x-full [@media(width<=760px)]:fixed overflow-hidden"
        }`}
      >
        <div className="w-full">
          {/* Selector de Consorcio */}
          <div className="relative mb-6">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center gap-3 p-1.5 bg-civitas-background text-civitas-text text-xs font-semibold rounded-xl border border-civitas-control-border hover:bg-civitas-hover transition-colors shadow-sm"
              title="Consorcio Las Luces - Lote 12"
            >
              <div
                aria-hidden="true"
                className="w-7 h-7 bg-civitas-primary rounded-lg flex items-center justify-center text-[11px] text-white font-bold shrink-0"
              >
                🏢
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap overflow-hidden flex items-center justify-between flex-1 pr-1">
                <span className="truncate">Consorcio Las Luces - Lote 12</span>
                <svg
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 text-civitas-text-muted transition-transform shrink-0 ml-1 ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {isDropdownOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-civitas-background rounded-lg shadow-lg border border-civitas-border z-50 p-2 hidden group-hover:block">
                <p className="text-[10px] font-bold text-civitas-text-muted px-2 py-1 uppercase tracking-wider">
                  Consorcios Activos
                </p>
                <button
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full text-left px-3 py-2 text-xs text-civitas-text bg-civitas-hover rounded font-medium"
                >
                  Consorcio Las Luces - Lote 12
                </button>
              </div>
            )}
          </div>

          {/* Menú de Operaciones */}
          <nav aria-label="Navegación principal">
            <p className="text-[10px] font-bold text-civitas-text-muted px-2 mb-2 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap overflow-hidden">
              Operaciones
            </p>

            <ul className="m-0 grid list-none gap-2 p-0">
              {navigationItems.map(({ label, path, icon }) => (
                <li key={path} className="w-full">
                  <NavLink
                    to={path}
                    end={path !== "/unidades" || !isUnidadSubroute}
                    onClick={() => setIsMobileOpen(false)}
                    aria-label={label}
                    className="flex items-center gap-3 p-1 rounded-xl border border-transparent text-sm font-medium text-civitas-text no-underline transition-all hover:bg-civitas-hover focus-visible:outline-2 focus-visible:outline-civitas-accent aria-[current=page]:bg-civitas-active-background aria-[current=page]:text-civitas-active-text aria-[current=page]:font-semibold shadow-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 flex items-center justify-center text-base shrink-0 rounded-lg"
                    >
                      {icon}
                    </span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap overflow-hidden truncate pr-2">
                      {label}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Footer Widget */}
        <div className="pt-3 border-t border-civitas-border w-full">
          <div className="flex items-center gap-3 p-0.5 rounded-xl hover:bg-civitas-hover transition-colors cursor-pointer">
            <div
              aria-hidden="true"
              className="w-9 h-9 bg-civitas-secondary text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm"
            >
              MA
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 overflow-hidden whitespace-nowrap">
              <p className="text-xs font-bold text-civitas-text truncate">Martín Alcaraz</p>
              <p className="text-[10px] text-civitas-text-muted truncate">Administrador</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
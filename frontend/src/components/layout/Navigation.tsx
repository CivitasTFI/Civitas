import { useState } from "react";
import {
  Building2, CalendarDays, ChevronDown, ClipboardList, DoorOpen, HardHat,
  House, LayoutDashboard, Menu, Receipt, UserRound, UsersRound, X,
} from "lucide-react";
import { NavLink, useMatch, useNavigate } from "react-router";
import { useRole } from "../../context/RoleContext";

// Items para la vista de Administrador
const adminNavigationItems = [
  { label: "Inicio", path: "/", icon: LayoutDashboard },
  { label: "Consorcios", path: "/consorcios", icon: Building2 },
  { label: "Unidades funcionales", path: "/unidades", icon: DoorOpen },
  { label: "Residentes", path: "/residentes", icon: UsersRound },
  { label: "Profesionales", path: "/profesionales", icon: HardHat },
  { label: "Reclamos", path: "/reclamos", icon: ClipboardList },
  { label: "Perfil", path: "/perfil", icon: UserRound },
];

// Items para la vista de Residente
const residenteNavigationItems = [
  { label: "Mi Panel", path: "/portal-residente", icon: House },
  { label: "Mis Expensas", path: "/mis-expensas", icon: Receipt },
  { label: "Reclamos", path: "/reclamos", icon: ClipboardList },
  { label: "Reservas", path: "/reservas", icon: CalendarDays },
  { label: "Perfil", path: "/perfil", icon: UserRound },
];

export default function Navigation() {
  const { role, setRole } = useRole();
  const navigate = useNavigate();

  const unidadDetailMatch = useMatch("/unidades/:id");
  const unidadEditMatch = useMatch("/unidades/:id/editar");
  const isUnidadSubroute = Boolean(unidadDetailMatch || unidadEditMatch);
  const residenteDetailMatch = useMatch("/residentes/:id");
  const residenteEditMatch = useMatch("/residentes/:id/editar");
  const isResidenteSubroute = Boolean(residenteDetailMatch || residenteEditMatch);
  const reclamoDetailMatch = useMatch("/reclamos/:id");
  const reclamoEditMatch = useMatch("/reclamos/:id/editar");
  const isReclamoSubroute = Boolean(reclamoDetailMatch || reclamoEditMatch);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const MobileIcon = isMobileOpen ? X : Menu;

  // Lista dinámica según el rol activo
  const navigationItems = role === "admin" ? adminNavigationItems : residenteNavigationItems;

  const profesionalNuevaMatch = useMatch("/profesionales/nueva");
  const profesionalDetailMatch = useMatch("/profesionales/:id");
  const profesionalEditMatch = useMatch("/profesionales/:id/editar");
  const isProfesionalSubroute = Boolean(
    profesionalNuevaMatch || profesionalDetailMatch || profesionalEditMatch,
  );

  const consorcioNuevaMatch = useMatch("/consorcios/nuevo");
  const consorcioDetailMatch = useMatch("/consorcios/:id");
  const consorcioEditMatch = useMatch("/consorcios/:id/editar");
  const isConsorcioSubroute = Boolean(
    consorcioNuevaMatch || consorcioDetailMatch || consorcioEditMatch,
  );

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextRole = e.target.value as "admin" | "residente";
    setRole(nextRole);
    setIsMobileOpen(false);
    navigate(nextRole === "admin" ? "/" : "/portal-residente");
  };

  return (
    <>
      {/* Botón flotante para móviles */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label={isMobileOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
        aria-controls="civitas-sidebar"
        aria-expanded={isMobileOpen}
        className="fixed bottom-4 left-4 z-50 hidden size-12 items-center justify-center rounded-full bg-civitas-primary text-civitas-on-primary shadow-lg [@media(width<=760px)]:flex"
      >
        <MobileIcon size={20} aria-hidden="true" />
      </button>

      {/* Overlay para mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 hidden bg-civitas-text/45 [@media(width<=760px)]:block"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Layout */}
      <aside
        id="civitas-sidebar"
        className={`peer group fixed top-16 bottom-0 left-0 z-20 flex w-16 flex-col justify-between gap-4 overflow-x-hidden overflow-y-auto border-r border-civitas-nav-hover bg-civitas-nav p-3 motion-safe:transition-[width] hover:w-64 has-[:focus-visible]:w-64 ${
          isMobileOpen
            ? "[@media(width<=760px)]:z-40 [@media(width<=760px)]:w-64"
            : "[@media(width<=760px)]:hidden"
        }`}
      >
        <div className="w-full">
          {/* Selector de Consorcio */}
          <div className="relative mb-6">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-expanded={isDropdownOpen}
              aria-label="Consorcio Las Luces - Lote 12"
              className="flex min-h-10 w-full items-center gap-2 rounded-lg bg-civitas-nav-hover px-1.5 text-left text-xs font-semibold text-civitas-on-primary hover:bg-civitas-nav-active focus-visible:outline-civitas-nav-focus"
              title="Consorcio Las Luces - Lote 12"
            >
              <div
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center"
              >
                <Building2 size={20} />
              </div>
              <div className="flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 [@media(width<=760px)]:opacity-100">
                <span className="truncate">Consorcio Las Luces - Lote 12</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 text-civitas-nav-text transition-transform shrink-0 ml-1 ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>

            {isDropdownOpen && (
              <div className="civitas-chrome absolute left-0 z-50 mt-2 hidden w-full min-w-48 rounded-lg border border-civitas-border p-2 shadow-lg group-hover:block group-has-[:focus-visible]:block [@media(width<=760px)]:block">
                <p className="text-[10px] font-bold text-civitas-text-muted px-2 py-1 uppercase tracking-wider">
                  Consorcios Activos
                </p>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(false)}
                  className="civitas-btn civitas-btn-ghost w-full justify-start text-left"
                >
                  Consorcio Las Luces - Lote 12
                </button>
              </div>
            )}
          </div>

          {/* Menú de Operaciones */}
          <nav aria-label="Navegación principal">
            <ul className="m-0 grid list-none gap-2 p-0">
              {navigationItems.map(({ label, path, icon: Icon }) => (
                <li key={path} className="w-full">
                  <NavLink
                    to={path}
                    end={
                      (path !== "/unidades" || !isUnidadSubroute) &&
                      (path !== "/residentes" || !isResidenteSubroute) &&
                      (path !== "/reclamos" || !isReclamoSubroute) &&
                      (path !== "/profesionales" || !isProfesionalSubroute) &&
                      (path !== "/consorcios" || !isConsorcioSubroute)
                    }
                    onClick={() => setIsMobileOpen(false)}
                    aria-label={label}
                    className="flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm font-medium text-civitas-nav-text no-underline motion-safe:transition-colors hover:bg-civitas-nav-hover hover:text-civitas-on-primary focus-visible:outline-civitas-nav-focus aria-[current=page]:bg-civitas-nav-active aria-[current=page]:font-semibold aria-[current=page]:text-civitas-on-primary pointer-coarse:min-h-11"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center"
                    >
                      <Icon size={20} />
                    </span>
                    <span className="truncate opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 [@media(width<=760px)]:opacity-100">
                      {label}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Footer Widget de Usuario con Selector de Rol para Demo */}
        <div className="pt-3 border-t border-civitas-nav-active w-full">
          <div className="flex flex-col gap-2 p-1">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-civitas-selected text-xs font-bold text-civitas-primary"
              >
                AM
              </div>
              <div className="truncate opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 [@media(width<=760px)]:opacity-100">
                <p className="text-xs font-bold text-civitas-on-primary truncate">
                  Alex Martínez
                </p>
                <span className="civitas-badge" data-tone="info">
                  {role === "admin" ? "Administrador" : "Residente"}
                </span>
              </div>
            </div>

            {/* Selector de Rol para Demo */}
            <div className="pt-1 opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 [@media(width<=760px)]:opacity-100">
              <select
                aria-label="Seleccionar modo de vista"
                value={role}
                onChange={handleRoleChange}
                className="civitas-control w-full focus-visible:outline-civitas-nav-focus"
              >
                <option value="admin">Modo: Administrador</option>
                <option value="residente">Modo: Residente</option>
              </select>
            </div>
          </div>
        </div>
      </aside>
      <div
        aria-hidden="true"
        className="w-16 shrink-0 motion-safe:transition-[width] peer-hover:w-64 peer-has-[:focus-visible]:w-64 [@media(width<=760px)]:hidden"
      />
    </>
  );
}

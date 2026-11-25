import { NavLink, useMatch } from "react-router";

const navigationItems = [
  { label: "Inicio", path: "/" },
  { label: "Consorcios", path: "/consorcios" },
  { label: "Unidades funcionales", path: "/unidades" },
  { label: "Residentes", path: "/residentes" },
  { label: "Profesionales", path: "/profesionales" },
  { label: "Reclamos", path: "/reclamos" },
  { label: "Perfil", path: "/perfil" },
];

export default function Navigation() {
  const unidadDetailMatch = useMatch("/unidades/:id");
  const unidadEditMatch = useMatch("/unidades/:id/editar");
  const isUnidadSubroute = Boolean(unidadDetailMatch || unidadEditMatch);

  const profesionalNuevaMatch = useMatch("/profesionales/nueva");
  const profesionalDetailMatch = useMatch("/profesionales/:id");
  const profesionalEditMatch = useMatch("/profesionales/:id/editar");
  const isProfesionalSubroute = Boolean(
    profesionalNuevaMatch || profesionalDetailMatch || profesionalEditMatch,
  );

  return (
    <nav
      className="border-0 border-r border-solid border-civitas-border bg-white px-4 py-6 [@media(width<=760px)]:border-r-0 [@media(width<=760px)]:border-b [@media(width<=760px)]:py-3"
      aria-label="Navegación principal"
    >
      <ul className="m-0 grid list-none gap-1 p-0 [@media(width<=760px)]:flex [@media(width<=760px)]:flex-wrap">
        {navigationItems.map(({ label, path }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={
                (path !== "/unidades" || !isUnidadSubroute)
                && (path !== "/profesionales" || !isProfesionalSubroute)
              }
              className="block rounded-lg border border-solid border-transparent px-3 py-2.5 text-civitas-text-secondary no-underline hover:bg-civitas-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent aria-[current=page]:border-civitas-accent aria-[current=page]:bg-civitas-active-background aria-[current=page]:font-semibold aria-[current=page]:text-civitas-active-text"
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

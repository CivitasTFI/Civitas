import { NavLink } from "react-router";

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
  return (
    <nav
      className="border-0 border-r border-solid border-[#dce3ea] bg-white px-4 py-6 [@media(width<=760px)]:border-r-0 [@media(width<=760px)]:border-b [@media(width<=760px)]:py-3"
      aria-label="Navegación principal"
    >
      <ul className="m-0 grid list-none gap-1 p-0 [@media(width<=760px)]:flex [@media(width<=760px)]:flex-wrap">
        {navigationItems.map(({ label, path }) => (
          <li key={path}>
            <NavLink
              to={path}
              end
              className="block rounded-lg border border-solid border-transparent px-3 py-2.5 text-[#213e50] no-underline hover:bg-[#edf2f5] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-[#256e62] aria-[current=page]:border-[#256e62] aria-[current=page]:bg-[#e1f0eb] aria-[current=page]:font-semibold aria-[current=page]:text-[#123f40]"
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

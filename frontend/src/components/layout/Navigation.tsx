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
    <nav className="app-navigation" aria-label="Navegación principal">
      <ul className="app-navigation__list">
        {navigationItems.map(({ label, path }) => (
          <li key={path}>
            <NavLink to={path} end className="app-navigation__link">
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

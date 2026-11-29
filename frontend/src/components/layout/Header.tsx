import { LogIn } from "lucide-react";
import { NavLink } from "react-router";
import Brand from "../common/Brand";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-civitas-border bg-civitas-surface px-4 sm:px-6">
      <Brand />
      <span className="hidden text-sm font-medium text-civitas-text-muted md:block">
        Gestión de Consorcios
      </span>
      <NavLink to="/login" className="civitas-btn civitas-btn-secondary">
        <LogIn size={16} aria-hidden="true" />
        Ingresar
      </NavLink>
    </header>
  );
}

export default Header;

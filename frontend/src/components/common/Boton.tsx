import { LoaderCircle, type LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

const variantes = {
  primary: "civitas-btn-primary",
  secondary: "civitas-btn-secondary",
  ghost: "civitas-btn-ghost",
  danger: "civitas-btn-danger",
};

interface BotonProps extends ComponentPropsWithoutRef<"button"> {
  variante?: keyof typeof variantes;
  icono?: LucideIcon;
  cargando?: boolean;
}

export default function Boton({
  variante = "secondary",
  icono: Icono,
  cargando = false,
  type = "button",
  className = "",
  children,
  disabled,
  ...props
}: BotonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`civitas-btn ${variantes[variante]} ${className}`}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
    >
      {cargando ? (
        <LoaderCircle aria-hidden="true" size={16} className="shrink-0 motion-safe:animate-spin" />
      ) : Icono && <Icono aria-hidden="true" size={16} className="shrink-0" />}
      {children}
    </button>
  );
}

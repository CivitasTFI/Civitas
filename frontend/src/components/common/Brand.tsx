import React from "react";
import { NavLink } from "react-router";
import CivitasLogo from "./CivitasLogo";

export const Brand: React.FC = () => {
  return (
    <NavLink
      to="/"
      className="group flex items-center gap-2 rounded-lg font-display text-xl font-bold tracking-tight text-civitas-primary no-underline"
    >
      <CivitasLogo className="h-8 w-7 shrink-0" />
      <span>Civitas</span>
    </NavLink>
  );
};

export default Brand;

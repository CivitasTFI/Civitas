import React from "react";
import { NavLink } from "react-router";
import CivitasLogo from "./CivitasLogo";

export const Brand: React.FC = () => {
  return (
    <NavLink
      to="/"
      className="group flex items-center gap-2.5 no-underline text-white"
    >
      <CivitasLogo className="h-9 w-9 shrink-0 text-[#003b72]" />
      <span
        style={{ fontFamily: "'Sora', sans-serif" }}
        className="text-xl font-bold tracking-tight text-white group-hover:text-white/95 transition-colors"
      >
        Civitas
      </span>
    </NavLink>
  );
};

export default Brand;
import React from 'react';
import { NavLink } from 'react-router';

export const Brand: React.FC = () => {
  return (
    <NavLink to="/" className="flex items-center gap-3 group no-underline">
      {/* Isotipo Provisorio de Civitas */}
      <div className="w-9 h-9 bg-white/15 border border-white/20 rounded-xl flex items-center justify-center text-white font-black text-base shadow-sm group-hover:bg-white/25 transition-all">
        C
      </div>
      <span className="text-xl font-extrabold tracking-tight text-white group-hover:text-white/95 transition-colors">
        Civitas
      </span>
    </NavLink>
  );
};

export default Brand;
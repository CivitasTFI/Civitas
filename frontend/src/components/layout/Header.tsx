import React from 'react';
import { NavLink } from 'react-router';
import Brand from '../common/Brand';

export const Header: React.FC = () => {
  return (
    <header className="relative h-16 w-full bg-civitas-primary border-b border-civitas-border px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm font-sans">
      
      {/* 1. Marca / Logo Izquierda */}
      <div className="flex items-center z-10">
        <Brand />
      </div>

      {/* 2. Subtítulo Centrado Estéticamente en el Medio */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 pointer-events-none">
        <span className="text-xs font-semibold tracking-widest text-white/80 uppercase">
          Gestión de Consorcios
        </span>
      </div>

      {/* 3. Acción de Ingreso bien a la Derecha */}
      <div className="flex items-center gap-4 z-10">
        <NavLink
          to="/login"
          className="px-5 py-2 bg-white text-civitas-text font-bold text-xs rounded-xl shadow-sm hover:bg-civitas-surface hover:text-civitas-text transition-all focus-visible:outline-2 focus-visible:outline-white no-underline"
        >
          Ingresar
        </NavLink>
      </div>

    </header>
  );
};

export default Header;
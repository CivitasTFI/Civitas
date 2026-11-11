import React from "react";

export interface PaginacionProps {
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  registrosPorPagina: number;
  alCambiarPagina: (nuevaPagina: number) => void;
  alCambiarRegistrosPorPagina?: (nuevoLimite: number) => void;
}

export const Paginacion: React.FC<PaginacionProps> = ({
  paginaActual,
  totalPaginas,
  totalRegistros,
  registrosPorPagina,
  alCambiarPagina,
  alCambiarRegistrosPorPagina,
}) => {
  const inicio = totalRegistros === 0 ? 0 : (paginaActual - 1) * registrosPorPagina + 1;
  const fin = Math.min(paginaActual * registrosPorPagina, totalRegistros);

  return (
    <nav
      aria-label="Paginación de resultados"
      className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 bg-civitas-surface border-t border-civitas-border text-xs text-civitas-text rounded-b-xl font-sans"
    >
      {/* Información del Rango */}
      <div className="text-civitas-text-muted">
        {totalRegistros > 0 ? (
          <>
            Mostrando <span className="font-bold text-civitas-text">{inicio}</span>–
            <span className="font-bold text-civitas-text">{fin}</span> de{" "}
            <span className="font-bold text-civitas-text">{totalRegistros}</span> registros
          </>
        ) : (
          "Sin registros"
        )}
      </div>

      {/* Controles de Navegación */}
      <div className="flex items-center gap-4">
        {alCambiarRegistrosPorPagina && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="limit-select" className="text-civitas-text-muted">
              Por página:
            </label>
            <select
              id="limit-select"
              value={registrosPorPagina}
              onChange={(e) => alCambiarRegistrosPorPagina(Number(e.target.value))}
              className="bg-civitas-background text-civitas-text border border-civitas-control-border rounded-lg px-2 py-1 outline-none focus:border-civitas-accent"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={() => alCambiarPagina(paginaActual - 1)}
            disabled={paginaActual <= 1}
            className="px-3 py-1 rounded-lg border border-civitas-control-border bg-civitas-background disabled:opacity-40 disabled:cursor-not-allowed hover:bg-civitas-hover transition-colors font-medium"
          >
            Anterior
          </button>
          <span className="px-2 text-civitas-text-muted">
            {totalPaginas > 0 ? `${paginaActual} de ${totalPaginas}` : "0 de 0"}
          </span>
          <button
            onClick={() => alCambiarPagina(paginaActual + 1)}
            disabled={paginaActual >= totalPaginas}
            className="px-3 py-1 rounded-lg border border-civitas-control-border bg-civitas-background disabled:opacity-40 disabled:cursor-not-allowed hover:bg-civitas-hover transition-colors font-medium"
          >
            Siguiente
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Paginacion;
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId } from "react";
import Boton from "./Boton";

export interface PaginacionProps {
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  registrosPorPagina: number;
  alCambiarPagina: (nuevaPagina: number) => void;
  alCambiarRegistrosPorPagina?: (nuevoLimite: number) => void;
}

export function Paginacion({
  paginaActual,
  totalPaginas,
  totalRegistros,
  registrosPorPagina,
  alCambiarPagina,
  alCambiarRegistrosPorPagina,
}: PaginacionProps) {
  const limiteId = useId();
  const inicio = totalRegistros === 0 ? 0 : (paginaActual - 1) * registrosPorPagina + 1;
  const fin = Math.min(paginaActual * registrosPorPagina, totalRegistros);

  return (
    <nav
      aria-label="Paginación de resultados"
      className="civitas-pagination"
    >
      {/* Información del Rango */}
      <div aria-live="polite" className="text-civitas-text-muted">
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
      <div className="flex flex-wrap items-center gap-4">
        {alCambiarRegistrosPorPagina && (
          <div className="flex items-center gap-1.5">
            <label htmlFor={limiteId} className="text-civitas-text-muted">
              Por página:
            </label>
            <select
              id={limiteId}
              value={registrosPorPagina}
              onChange={(e) => alCambiarRegistrosPorPagina(Number(e.target.value))}
              className="civitas-control"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1">
          <Boton
            onClick={() => alCambiarPagina(paginaActual - 1)}
            disabled={paginaActual <= 1}
            icono={ChevronLeft}
          >
            Anterior
          </Boton>
          <span className="px-2 text-civitas-text-muted">
            {totalPaginas > 0 ? `${paginaActual} de ${totalPaginas}` : "0 de 0"}
          </span>
          <Boton
            onClick={() => alCambiarPagina(paginaActual + 1)}
            disabled={paginaActual >= totalPaginas}
            icono={ChevronRight}
          >
            Siguiente
          </Boton>
        </div>
      </div>
    </nav>
  );
}

export default Paginacion;

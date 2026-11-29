import { ChevronLeft, ChevronRight } from "lucide-react";
import Boton from "../common/Boton";
import type { ProfesionalesPaginados } from "../../types/profesional.types";

interface ProfesionalesPaginationProps {
  resultado: ProfesionalesPaginados;
  onChange: (page: number, limit: number) => void;
}

export default function ProfesionalesPagination({ resultado, onChange }: ProfesionalesPaginationProps) {
  const { data, meta } = resultado;
  const desde = data.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const hasta = data.length > 0 ? Math.min(desde + data.length - 1, meta.total) : 0;
  const limites = [2, 5, 10];
  if (!limites.includes(meta.limit)) limites.unshift(meta.limit);

  const pagina = meta.totalPages === 0
    ? "Sin páginas"
    : meta.page > meta.totalPages
      ? "Página fuera de rango"
      : `Página ${meta.page} de ${meta.totalPages}`;

  return (
    <nav
      aria-label="Paginación de profesionales"
      className="civitas-pagination"
    >
      <div aria-live="polite" className="grid gap-1 text-civitas-text-muted">
        <p className="m-0">Mostrando {desde}–{hasta} de {meta.total} profesionales</p>
        <p className="m-0">{pagina}</p>
      </div>
      <label className="flex flex-wrap items-center gap-2 font-medium">
        Profesionales por página
        <select
          value={meta.limit}
          onChange={(event) => onChange(1, Number(event.currentTarget.value))}
          className="civitas-control"
        >
          {limites.map((limit) => <option key={limit} value={limit}>{limit}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        <Boton
          icono={ChevronLeft}
          disabled={meta.totalPages === 0 || meta.page <= 1}
          onClick={() => onChange(Math.min(meta.page - 1, meta.totalPages), meta.limit)}
        >
          Anterior
        </Boton>
        <Boton
          icono={ChevronRight}
          disabled={meta.totalPages === 0 || meta.page >= meta.totalPages}
          onClick={() => onChange(meta.page + 1, meta.limit)}
        >
          Siguiente
        </Boton>
      </div>
    </nav>
  );
}
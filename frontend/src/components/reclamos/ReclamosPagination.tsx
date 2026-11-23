// components/reclamos/ReclamosPagination.tsx
import type { ReclamosPaginados } from "../../types/reclamo.types";

interface ReclamosPaginationProps {
  resultado: ReclamosPaginados;
  onChange: (page: number, limit: number) => void;
}

const buttonClassName =
  "cursor-pointer rounded-md border border-solid border-civitas-control-border bg-white px-3.5 py-2.5 text-civitas-text-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent disabled:cursor-not-allowed disabled:opacity-50";

export default function ReclamosPagination({
  resultado,
  onChange,
}: ReclamosPaginationProps) {
  const { data, meta } = resultado;
  const desde = data.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const hasta = data.length > 0 ? Math.min(desde + data.length - 1, meta.total) : 0;
  const limites = [2, 5, 10];
  if (!limites.includes(meta.limit)) limites.unshift(meta.limit);

  const pagina =
    meta.totalPages === 0
      ? "Sin páginas"
      : meta.page > meta.totalPages
        ? "Página fuera de rango"
        : `Página ${meta.page} de ${meta.totalPages}`;

  return (
    <nav
      aria-label="Paginación de reclamos"
      className="mt-6 flex flex-wrap items-center justify-between gap-4"
    >
      <div aria-live="polite" className="grid gap-1 text-civitas-text-muted">
        <p className="m-0">
          Mostrando {desde}–{hasta} de {meta.total} reclamos
        </p>
        <p className="m-0">{pagina}</p>
      </div>

      <label className="flex flex-wrap items-center gap-2 font-medium">
        Reclamos por página
        <select
          value={meta.limit}
          onChange={(event) => onChange(1, Number(event.currentTarget.value))}
          className="rounded-md border border-solid border-civitas-control-border bg-white px-3 py-2.5 text-civitas-text [font:inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[3px] focus-visible:outline-civitas-accent"
        >
          {limites.map((limit) => (
            <option key={limit} value={limit}>
              {limit}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={meta.totalPages === 0 || meta.page <= 1}
          onClick={() => onChange(Math.min(meta.page - 1, meta.totalPages), meta.limit)}
          className={buttonClassName}
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={meta.totalPages === 0 || meta.page >= meta.totalPages}
          onClick={() => onChange(meta.page + 1, meta.limit)}
          className={buttonClassName}
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
import { useId, type Key, type ReactNode } from "react";

export interface ListColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
}

export interface ListLayoutProps<T> {
  title: string;
  columns: readonly ListColumn<T>[];
  items: readonly T[];
  getRowKey: (item: T) => Key;
  actions?: ReactNode;
  toolbar?: ReactNode;
  content?: ReactNode;
  emptyMessage?: string;
  pagination?: ReactNode;
}

export default function ListLayout<T>({
  title,
  columns,
  items,
  getRowKey,
  actions,
  toolbar,
  content,
  emptyMessage = "No hay registros para mostrar.",
  pagination,
}: ListLayoutProps<T>) {
  const titleId = useId();

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 id={titleId} className="m-0 wrap-anywhere font-extrabold text-civitas-text">
          {title}
        </h1>
        {actions != null && (
          <div className="flex flex-wrap gap-2">{actions}</div>
        )}
      </div>

      {toolbar}

      {content ?? (
        <div className="overflow-hidden rounded-xl border border-solid border-civitas-border bg-white shadow-xs">
          <div
            className="max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-3px] focus-visible:outline-civitas-accent"
            role="region"
            aria-label={`Tabla de ${title}`}
            tabIndex={0}
          >
            <table className="w-full border-collapse text-left" aria-labelledby={titleId}>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className="min-w-32 border-0 border-b border-solid border-civitas-border bg-civitas-table-header px-4 py-3.5 align-top text-sm/normal font-bold text-civitas-text-secondary"
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>td]:border-b-0">
                {items.map((item) => (
                  <tr key={getRowKey(item)}>
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="min-w-32 wrap-anywhere border-0 border-b border-solid border-civitas-border px-4 py-3.5 align-top text-sm"
                      >
                        {column.render(item)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {items.length === 0 && (
            <p className="m-0 wrap-anywhere px-4 py-8 text-center text-civitas-text-muted">
              {emptyMessage}
            </p>
          )}

          {/* Renderiza Paginacion al pie del contenedor si se pasa la prop */}
          {pagination}
        </div>
      )}
    </div>
  );
}
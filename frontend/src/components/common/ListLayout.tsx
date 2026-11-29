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
        <h1 id={titleId} className="m-0 wrap-anywhere">
          {title}
        </h1>
        {actions != null && (
          <div className="flex flex-wrap gap-2">{actions}</div>
        )}
      </div>

      {toolbar}

      {content ?? (
        <div className="civitas-panel overflow-hidden">
          <div
            className="max-w-full overflow-x-auto focus-visible:-outline-offset-2"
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
                      className="min-w-24 border-b border-civitas-border bg-civitas-background px-4 py-3 text-sm font-semibold text-civitas-text-muted"
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&>tr:last-child>td]:border-b-0">
                {items.map((item) => (
                  <tr key={getRowKey(item)} className="hover:bg-civitas-background focus-within:bg-civitas-background">
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="wrap-anywhere border-b border-civitas-border px-4 py-3 align-middle text-sm tabular-nums"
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
            <p className="m-0 wrap-anywhere px-4 py-8 text-center text-sm text-civitas-text-muted">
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

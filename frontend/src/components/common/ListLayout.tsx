import { useId, type Key, type ReactNode } from "react";
import "./ListLayout.css";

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
  emptyMessage?: string;
}

export default function ListLayout<T>({
  title,
  columns,
  items,
  getRowKey,
  actions,
  emptyMessage = "No hay registros para mostrar.",
}: ListLayoutProps<T>) {
  const titleId = useId();

  return (
    <div className="list-layout">
      <div className="list-layout__header">
        <h1 id={titleId}>{title}</h1>
        {actions != null && (
          <div className="list-layout__actions">{actions}</div>
        )}
      </div>

      <div className="list-layout__card">
        <div
          className="list-layout__table-container"
          role="region"
          aria-label={`Tabla de ${title}`}
          tabIndex={0}
        >
          <table className="list-layout__table" aria-labelledby={titleId}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={getRowKey(item)}>
                  {columns.map((column) => (
                    <td key={column.key}>{column.render(item)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {items.length === 0 && (
          <p className="list-layout__empty">{emptyMessage}</p>
        )}
      </div>
    </div>
  );
}

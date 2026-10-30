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
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 id={titleId} className="m-0 wrap-anywhere">{title}</h1>
        {actions != null && (
          <div className="flex flex-wrap gap-2">{actions}</div>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-solid border-[#dce3ea] bg-white">
        <div
          className="max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-3px] focus-visible:outline-[#256e62]"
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
                    className="min-w-32 border-0 border-b border-solid border-[#dce3ea] bg-[#eaf0f4] px-4 py-3.5 align-top text-sm/normal font-bold text-[#213e50]"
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
                      className="min-w-32 wrap-anywhere border-0 border-b border-solid border-[#dce3ea] px-4 py-3.5 align-top"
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
          <p className="m-0 wrap-anywhere px-4 py-8 text-center text-[#4c6070]">{emptyMessage}</p>
        )}
      </div>
    </div>
  );
}

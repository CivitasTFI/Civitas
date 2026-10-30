import type { Key, ReactNode } from "react";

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

export default function ListLayout<T>(_props: ListLayoutProps<T>) {
  return null;
}

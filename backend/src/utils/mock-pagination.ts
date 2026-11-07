import { PaginatedResponse } from "../types/pagination.types";

// SOLO USAR CLAVES NUMÉRICAS
export function paginateMock<T, K extends keyof T>(
  data: T[],
  key: K,
  page: number,
  limit: number,
  sort: 'asc' | 'desc' = 'asc',
): PaginatedResponse<T> {
  const sortedData = [...data].sort((a, b) => {
    if (sort === 'asc') {
      return (a[key] as number) - (b[key] as number);
    } else {
      return (b[key] as number) - (a[key] as number);
    }
  });
  const startIndex = (page - 1) * limit;
  const paginatedData = sortedData.slice(startIndex, startIndex + limit);
  return {
    data: paginatedData,
    meta: {
      page,
      limit,
      total: sortedData.length,
      totalPages: Math.ceil(sortedData.length / limit),
    },
  };
}

export function findMockByKey<T, K extends keyof T>(
  data: T[],
  key: K,
  value: T[K],
): T | undefined {
  return data.find((item) => item[key] === value);
}

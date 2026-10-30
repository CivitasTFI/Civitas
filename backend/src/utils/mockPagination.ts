import { PaginatedResponse } from "../types/pagination.types";

export function paginateMock<T, K extends keyof T>(
  data: T[],
  key: K,
  page: number,
  limit: number,
): PaginatedResponse<T> {
  const sortedData = [...data].sort((a, b) => (a[key] as number) - (b[key] as number));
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
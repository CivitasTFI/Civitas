import { PaginatedResponse } from "../types/pagination.types";

type WithNumericId = { id: number };

export function paginateMock<T extends WithNumericId>(data: T[], page: number, limit: number): PaginatedResponse<T> {
  const sortedData = [...data].sort((a, b) => a.id - b.id);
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

// Adapatar para los diferentes ids de las entidades
export function findMockById<T extends WithNumericId>(
  data: T[],
  id: number
): T | undefined {
  return data.find((item) => item.id === id);
}
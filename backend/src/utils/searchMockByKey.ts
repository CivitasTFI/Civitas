export function findMockByKey<T, K extends keyof T>(
    data: T[],
    key: K,
    value: T[K],
  ): T | undefined {
    return data.find((item) => item[key] === value);
  }
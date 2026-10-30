export function asMock<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) {
    throw new Error("Mock data must be a JSON array");
  }
  return raw as T[];
}

export function withDates<T>(rows: T[], keys: (keyof T)[]): T[] {
  return rows.map((row) => {
    const copy = { ...row };
    for (const key of keys) {
      const value = copy[key];
      if (typeof value === "string") {
        copy[key] = new Date(value) as T[keyof T];
      }
    }
    return copy;
  });
}

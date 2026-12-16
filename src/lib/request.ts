export function oneParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function manyParams(value: string | string[] | undefined) {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : [value];
  return raw.flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean);
}

export function queryRecord(search: Record<string, string | string[] | undefined>) {
  const record: Record<string, string> = {};
  for (const key of ["sort", "limit", "min", "max", "page", "q", "buy", "qty"]) {
    const value = oneParam(search[key]);
    if (value) record[key] = value;
  }
  const brands = manyParams(search.brands);
  if (brands.length) record.brands = brands.join(",");
  return record;
}

export function numberParam(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** First value of a query parameter, capped in length. */
export function param(values: Record<string, string | string[] | undefined>, key: string, max = 2048): string {
  const value = values[key];
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === "string" ? first.slice(0, max) : "";
}

export function authConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

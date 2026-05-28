import { db } from "./database";

export async function dbRun(
  query: string,
  params: any[] = []
) {
  return await db.runAsync(query, params);
}

export async function dbGet<T>(
  query: string,
  params: any[] = []
): Promise<T | null> {
  const result = await db.getFirstAsync<T>(
    query,
    params
  );

  return result || null;
}

export async function dbAll<T>(
  query: string,
  params: any[] = []
): Promise<T[]> {
  const result = await db.getAllAsync<T>(
    query,
    params
  );

  return result || [];
}
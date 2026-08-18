import { getDb } from "../db/client";

export async function getSetting(key: string, fallback: string): Promise<string> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = ?;", [key]);
  return row?.value ?? fallback;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;", [
    key,
    value,
  ]);
}

export async function clearAllData(): Promise<void> {
  const db = await getDb();
  await db.execAsync("DELETE FROM puzzles; DELETE FROM app_settings;");
}

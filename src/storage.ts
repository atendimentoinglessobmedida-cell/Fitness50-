/** Camada isolada de persistência; nenhuma migração destrutiva é executada automaticamente. */
export const STORAGE_KEY = 'fitness50-v1';
export const BACKUP_PREFIX = 'fitness50-backup-v2-';
export interface FitnessData { schemaVersion?: number; weeks: Record<string, unknown>; weekPlans: Record<string, unknown>; [key: string]: unknown }
export interface BackupSummary { weeks: number; completedDays: number; extraActivities: number; firstWeek: string | null; lastWeek: string | null }
export type StorageResult = { ok: true } | { ok: false; reason: string };
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export function validateData(value: unknown): value is FitnessData {
  if (!isRecord(value)) return false;
  const weeks = value.weeks;
  const weekPlans = value.weekPlans;
  if (!isRecord(weeks) || !isRecord(weekPlans)) return false;
  if (value.schemaVersion !== undefined && (!Number.isInteger(value.schemaVersion) || (value.schemaVersion as number) < 0)) return false;
  if (Object.keys(weeks).some(k => !/^\d{4}-\d{2}-\d{2}$/.test(k) || !isRecord(weeks[k]))) return false;
  if (Object.keys(weekPlans).some(k => !/^\d{4}-\d{2}-\d{2}$/.test(k) || !Array.isArray(weekPlans[k]))) return false;
  return true;
}
export function summarizeData(data: FitnessData): BackupSummary {
  const dates = Object.keys(data.weeks).sort();
  let completedDays = 0;
  for (const week of Object.values(data.weeks)) if (isRecord(week)) for (const day of Object.values(week)) if (isRecord(day) && typeof day.savedAt === 'string') completedDays++;
  return { weeks: dates.length, completedDays, extraActivities: Array.isArray(data.extraActivities) ? data.extraActivities.length : 0, firstWeek: dates[0] ?? null, lastWeek: dates[dates.length - 1] ?? null };
}
export function parseBackup(json: string): { data: FitnessData; summary: BackupSummary } {
  const value: unknown = JSON.parse(json);
  if (!validateData(value)) throw new Error('Backup inválido: estrutura de semanas ou planos incompatível.');
  return { data: value, summary: summarizeData(value) };
}
export function readStored(storage: Storage = localStorage): FitnessData | null {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return null;
  return parseBackup(raw).data;
}
export function writeStored(data: FitnessData, storage: Storage = localStorage): StorageResult {
  if (!validateData(data)) return { ok: false, reason: 'Dados inválidos; nada foi salvo.' };
  try { storage.setItem(STORAGE_KEY, JSON.stringify(data)); return { ok: true }; }
  catch (error) { return { ok: false, reason: 'Falha ao salvar (possível limite de armazenamento): ' + String(error) }; }
}
/** Backup anterior à importação, preservando o estado caso a escrita falhe. */
export function rotateBackups(storage: Storage = localStorage, now: number = Date.now()): StorageResult {
  try {
    const current = storage.getItem(STORAGE_KEY);
    if (current === null) return { ok: true };
    const key = BACKUP_PREFIX + now;
    storage.setItem(key, current);
    const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((k): k is string => Boolean(k?.startsWith(BACKUP_PREFIX))).sort().reverse();
    for (const stale of keys.slice(2)) storage.removeItem(stale);
    return { ok: true };
  } catch (error) { return { ok: false, reason: 'Backup de segurança falhou: ' + String(error) }; }
}
/** Requer confirmação explícita na UI antes da chamada. Falha de backup impede importação. */
export function importConfirmed(json: string, storage: Storage = localStorage): StorageResult {
  let parsed: ReturnType<typeof parseBackup>;
  try { parsed = parseBackup(json); } catch (error) { return { ok: false, reason: String(error) }; }
  // Nunca eliminar backups antigos antes de confirmar a escrita do novo estado.
  const current = storage.getItem(STORAGE_KEY);
  let backupKey: string | null = null;
  if (current !== null) {
    try {
      backupKey = BACKUP_PREFIX + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      storage.setItem(backupKey, current);
    } catch (error) {
      return { ok: false, reason: 'Não foi possível proteger os dados atuais: ' + String(error) };
    }
  }
  const result = writeStored(parsed.data, storage);
  if (!result.ok) return result; // Mantém o backup de segurança mesmo em caso de falha.
  try {
    const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i))
      .filter((k): k is string => Boolean(k?.startsWith(BACKUP_PREFIX))).sort().reverse();
    for (const stale of keys.slice(2)) storage.removeItem(stale);
  } catch { /* Falha de limpeza não deve desfazer uma importação já concluída. */ }
  return { ok: true };
}
export async function requestPersistentStorage(): Promise<boolean> {
  try { return typeof navigator !== 'undefined' && Boolean(navigator.storage?.persist) && await navigator.storage.persist(); }
  catch { return false; }
}

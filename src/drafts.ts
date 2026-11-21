/** Rascunhos isolados por semana e dia, com campos identificados por nome. */
export type DraftField = { value: string; checked?: boolean };
export type Draft = Record<string, DraftField>;
export const draftKey = (week: string, day: number): string => 'fitness50-draft-v4-' + week + '-' + day;
export function captureDraft(fields: Iterable<{ id?: string; name?: string; value: string; checked?: boolean }>): Draft {
  const draft: Draft = {};
  for (const field of fields) {
    const key = field.id || field.name;
    if (!key) continue;
    draft[key] = { value: field.value, checked: field.checked };
  }
  return draft;
}
export function saveDraft(week: string, day: number, draft: Draft, storage: Storage = localStorage): boolean {
  try { storage.setItem(draftKey(week, day), JSON.stringify(draft)); return true; } catch { return false; }
}
export function loadDraft(week: string, day: number, storage: Storage = localStorage): Draft {
  try {
    const raw = storage.getItem(draftKey(week, day));
    if (!raw) return {};
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return value as Draft;
  } catch { return {}; }
}
export function discardDraft(week: string, day: number, storage: Storage = localStorage): void {
  storage.removeItem(draftKey(week, day));
}

export interface MeasureEntry { id?: string; category?: string; name?: string; value?: string | number; date?: string; [key: string]: unknown }
export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
}
/** Não reescreve entradas antigas; acrescenta apenas medidas realmente alteradas. */
export function appendChangedMeasures<T extends MeasureEntry>(
  entries: readonly T[], date: string, weight: string, waist: string, createId: () => string = newId,
): MeasureEntry[] {
  const next: MeasureEntry[] = [...entries];
  for (const [name, value, unit] of [['Cintura', waist, 'cm'], ['Peso', weight, 'kg']]) {
    if (!value.trim()) continue;
    const latest = [...next].reverse().find(x => x.category === 'Medidas' && x.name === name && x.date === date);
    if (latest && String(latest.value) === value) continue;
    next.push({ id: createId(), category: 'Medidas', name, value, unit, date, notes: 'Evolução' });
  }
  return next;
}

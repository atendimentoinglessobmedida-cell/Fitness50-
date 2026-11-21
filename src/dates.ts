/** Datas civis: cálculos em UTC evitam deslocamentos por horário de verão. */
export function monday(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}
export function shift(iso: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('Data inválida');
  const d = new Date(iso + 'T00:00:00.000Z');
  if (Number.isNaN(d.valueOf()) || d.toISOString().slice(0, 10) !== iso) throw new Error('Data inválida');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

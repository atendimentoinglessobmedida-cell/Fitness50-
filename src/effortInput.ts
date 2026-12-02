export interface SetEffort {
  rpe?: number;
  rir?: number;
}

export const effortFields = '<details><summary>Esforço da série (opcional)</summary>' +
  '<div class="fields"><label>RPE (esforço de 0 a 10)<input type="number" min="0" max="10" step="1" data-rpe></label>' +
  '<label>RIR (repetições em reserva)<input type="number" min="0" max="10" step="1" data-rir></label></div></details>';

export function validEffort(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 10;
}

export function readSetEffort(root: ParentNode): SetEffort | null {
  const effort: SetEffort = {};
  for (const key of ['rpe', 'rir'] as const) {
    const input = root.querySelector<HTMLInputElement>('[data-' + key + ']');
    if (!input) continue;
    if (!input.reportValidity()) return null;
    if (input.value !== '') {
      if (!validEffort(input.valueAsNumber)) return null;
      effort[key] = input.valueAsNumber;
    }
  }
  return effort;
}

export function summarizeEffort(sets: SetEffort[]): SetEffort {
  const rpe = sets.flatMap(set => validEffort(set.rpe) ? [set.rpe] : []);
  const rir = sets.flatMap(set => validEffort(set.rir) ? [set.rir] : []);
  return {
    ...(rpe.length ? {rpe: Math.max(...rpe)} : {}),
    ...(rir.length ? {rir: Math.min(...rir)} : {}),
  };
}

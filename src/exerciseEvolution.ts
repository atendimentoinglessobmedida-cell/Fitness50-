export interface ExerciseSample {
  name: string;
  date: string;
  load: number | null;
  reps: number | null;
}

export function exerciseSessionDate(week: string, day: number) {
  if (!Number.isInteger(day) || day < 0 || day > 6) return '';
  const date = new Date(week + 'T00:00:00Z');
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== week) return '';
  date.setUTCDate(date.getUTCDate() + day);
  return date.toISOString().slice(0,10);
}

let dispose: (() => void) | undefined;

export function clearExerciseEvolution() {
  dispose?.();
  dispose = undefined;
}

export function addExerciseEvolution(root: HTMLElement, panelClass: string, samples: () => ExerciseSample[]) {
  const panel = document.createElement('details');
  panel.className = panelClass + ' exercise-evolution';
  panel.innerHTML = '<summary>Evolução por exercício</summary><div class="exercise-evolution-body"></div>';
  root.prepend(panel);
  const body = panel.querySelector<HTMLElement>('.exercise-evolution-body')!;
  let pending = false;

  panel.addEventListener('toggle', async () => {
    if (!panel.open || pending || dispose) return;
    pending = true;
    body.textContent = 'Carregando evolução…';
    try {
      const { showExerciseEvolution } = await import('./exerciseEvolutionPlot');
      if (panel.isConnected && panel.open) dispose = showExerciseEvolution(body, samples());
    } catch {
      body.textContent = 'Não foi possível carregar a evolução. Feche e abra esta seção para tentar novamente.';
    } finally {
      pending = false;
    }
  });
}

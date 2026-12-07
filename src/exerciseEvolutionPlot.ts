import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import './exerciseEvolution.css';
import type { ExerciseSample } from './exerciseEvolution';

type Metric = 'load' | 'reps';
type Day = {date: string; load: number | null; reps: number | null};
const number = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:2});
const dateLabel = (date: string) => date.split('-').reverse().join('/');
const dayTime = (date: string) => Date.parse(date + 'T00:00:00Z') / 1000;

export function showExerciseEvolution(root: HTMLElement, samples: ExerciseSample[]) {
  const exercises = new Map<string, {label:string; days:Map<string,Day>}>();
  for (const { name, date, load, reps } of samples) {
    if (!name?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(dayTime(date))) continue;
    const validLoad = typeof load === 'number' && Number.isFinite(load) && load > 0;
    const validReps = typeof reps === 'number' && Number.isInteger(reps) && reps > 0;
    if (!validLoad && !validReps) continue;
    const key = name.trim().toLocaleLowerCase('pt-BR').normalize('NFC');
    const exercise = exercises.get(key) ?? {label:name.trim(),days:new Map<string,Day>()};
    const day = exercise.days.get(date) ?? {date,load:null,reps:null};
    if (validLoad) day.load = Math.max(day.load ?? 0, load);
    if (validReps) day.reps = Math.max(day.reps ?? 0, reps);
    exercise.days.set(date,day);
    exercises.set(key,exercise);
  }
  if (!exercises.size) {
    root.textContent = 'Ainda não há cargas em kg ou repetições registradas para mostrar.';
    return () => {};
  }

  root.innerHTML = '<div class="exercise-evolution-filters"><div><label for="evolution-exercise">Exercício</label><select id="evolution-exercise" data-field="exercise"></select></div>' +
    '<div><label for="evolution-period">Período</label><select id="evolution-period" data-field="period"><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option><option value="0" selected>Todo o histórico</option></select></div>' +
    '<div><label for="evolution-metric">Métrica</label><select id="evolution-metric" data-field="metric"><option value="load">Carga (kg)</option><option value="reps">Repetições</option></select></div></div>' +
    '<p role="status"></p><div class="exercise-evolution-plot" aria-hidden="true"></div>' +
    '<table><caption>Maiores valores registrados por dia</caption><thead><tr><th scope="col">Data</th><th scope="col">Carga (kg)</th><th scope="col">Repetições</th></tr></thead><tbody></tbody></table>';

  const exercise = root.querySelector<HTMLSelectElement>('[data-field="exercise"]')!;
  const period = root.querySelector<HTMLSelectElement>('[data-field="period"]')!;
  const metric = root.querySelector<HTMLSelectElement>('[data-field="metric"]')!;
  const status = root.querySelector<HTMLElement>('[role="status"]')!;
  const mount = root.querySelector<HTMLElement>('.exercise-evolution-plot')!;
  const table = root.querySelector('table')!;
  const rows = table.tBodies[0];
  for (const [key, {label}] of [...exercises].sort((a,b)=>a[1].label.localeCompare(b[1].label,'pt-BR'))) {
    exercise.add(new Option(label,key));
  }

  let plot: uPlot | undefined;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const observer = new ResizeObserver(() => {
    if (plot && mount.clientWidth && plot.width !== mount.clientWidth) {
      plot.setSize({width:mount.clientWidth,height:plot.height});
    }
  });
  observer.observe(mount);

  function draw() {
    plot?.destroy();
    plot = undefined;
    const cutoff = Number(period.value) ? Math.floor(Date.now()/86400000)*86400-(Number(period.value)-1)*86400 : 0;
    const days = [...exercises.get(exercise.value)!.days.values()]
      .filter(day=>dayTime(day.date)>=cutoff).sort((a,b)=>a.date.localeCompare(b.date));
    const mode = metric.value as Metric;
    const points = days.filter(day=>day[mode] !== null);
    rows.replaceChildren();
    for (const day of days.slice().reverse()) {
      const row = rows.insertRow();
      row.insertCell().textContent = dateLabel(day.date);
      row.insertCell().textContent = day.load === null ? '—' : number.format(day.load);
      row.insertCell().textContent = day.reps === null ? '—' : number.format(day.reps);
    }
    table.hidden = days.length === 0;
    status.textContent = points.length < 2
      ? 'São necessários registros em pelo menos dois dias para desenhar esta métrica.'
      : (mode === 'load' ? 'Maior carga registrada por dia.' : 'Maior número de repetições registrado por dia.');
    if (points.length < 2 || !mount.clientWidth) return;

    const ink = dark.matches ? '#d7e4e7' : '#1b3036';
    const grid = dark.matches ? '#53656b' : '#d6e0e3';
    const line = dark.matches ? '#8fe5b3' : '#146747';
    const firstDay = dayTime(points[0].date);
    plot = new uPlot({
      width:mount.clientWidth, height:225, legend:{show:false}, cursor:{show:false},
      scales:{x:{time:false}},
      series:[{}, {label:mode === 'load' ? 'kg' : 'Repetições',stroke:line,width:2,points:{show:true,size:6}}],
      axes:[
        {stroke:ink, grid:{stroke:grid}, values:(_plot, values)=>values.map(value=>Number.isInteger(value) ? new Date((firstDay+value*86400)*1000).toISOString().slice(5,10).split('-').reverse().join('/') : '')},
        {stroke:ink, grid:{stroke:grid}, label:mode === 'load' ? 'kg' : 'Repetições'},
      ],
    }, [points.map(day=>(dayTime(day.date)-firstDay)/86400), points.map(day=>day[mode])], mount);
  }

  root.addEventListener('change',draw);
  dark.addEventListener('change',draw);
  draw();
  return () => {
    observer.disconnect();
    dark.removeEventListener('change',draw);
    root.removeEventListener('change',draw);
    plot?.destroy();
  };
}

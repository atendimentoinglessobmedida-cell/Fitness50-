import type {Chart as LoadChart} from 'chart.js';

const activeCharts = new Set<LoadChart<'line'>>();

export function clearExerciseLoadCharts() {
  for (const chart of activeCharts) chart.destroy();
  activeCharts.clear();
}

export function bindExerciseLoadCharts(root: ParentNode) {
  for (const details of root.querySelectorAll<HTMLDetailsElement>('details.workout-history')) {
    const canvas = details.querySelector<HTMLCanvasElement>('canvas[data-load-chart]');
    if (!canvas) continue;
    const container = canvas.parentElement!;
    let chart: LoadChart<'line'> | undefined;
    let rendering = false;
    details.addEventListener('toggle', async () => {
      if (!details.open || chart || rendering) return;
      rendering = true;
      try {
        const {Chart, CategoryScale, LinearScale, LineController, LineElement, PointElement} = await import('chart.js');
        if (!details.isConnected || !details.open) return;
        Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement);
        const points = JSON.parse(canvas.dataset.loadChart!) as {date: string; kg: number}[];
        container.hidden = false;
        chart = new Chart(canvas, {
          type: 'line',
          data: {
            labels: points.map(point => point.date.split('-').slice(1).reverse().join('/')),
            datasets: [{data: points.map(point => point.kg), borderColor:'#245844', backgroundColor:'#245844', pointRadius:4}],
          },
          options: {animation:false, maintainAspectRatio:false, events:[], scales:{y:{title:{display:true,text:'kg'}}}},
        });
        activeCharts.add(chart);
      } catch {
        container.hidden = true;
      } finally {
        rendering = false;
      }
    });
  }
}

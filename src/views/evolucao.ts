import {addExerciseEvolution, exerciseSessionDate, type ExerciseSample} from '../exerciseEvolution';
import {productData} from '../productStorage';
import {weeklySummary} from '../shape3d';
import {savedLesson} from '../treadmill';
import { $, DAYS, data, escapeHTML, monday, shift, week } from '../main';
import type { Activity, Challenge } from '../model';

export function rewards50(){
 const entries=Object.entries(data.weeks||{}).flatMap(([w,days])=>Object.entries(days||{}).filter(([,r])=>r?.savedAt&&Object.values(r).length>0).map(([i,r])=>({date:shift(w,Number(i)),r}))).sort((a,b)=>a.date.localeCompare(b.date));
 const unique=[...new Set(entries.map(x=>x.date))];const weeks:Record<string,typeof entries>={};entries.forEach(x=>{const w=monday(new Date(x.date+'T12:00:00'));(weeks[w]||=[]).push(x);});
 const weekly=Object.values(weeks).filter(x=>x.length>=4).length;
 const xp=entries.length*50+weekly*100;
 let streak=0;for(let i=unique.length-1;i>=0;i--){if(i===unique.length-1||Math.round((Date.parse(unique[i+1])-Date.parse(unique[i]))/86400000)<=2)streak++;else break;}
 const level=Math.floor(xp/250)+1;
 const achievements=[entries.length>=1?'Primeiro treino':'',entries.length>=10?'10 treinos':'',weekly>=1?'Meta semanal':'',streak>=4?'Constância':''].filter(Boolean);
 return '<section class="panel"><h2>🏆 Minhas conquistas · TreinoFlow Rewards</h2><p>Recompensas por consistência, sem incentivo a treinar com dor ou abrir mão do descanso.</p><div class="progress"><b>Nível '+level+' · '+xp+' XP · ⭐ '+achievements.length+' conquistas</b></div><p>🔥 Sequência de registros: '+streak+' · Próximo nível: '+(level*250)+' XP</p><p>Treino registrado: +50 XP · semana com 4 ou mais sessões: +100 XP.</p><h3>Conquistas</h3><p>'+(achievements.length?achievements.map(escapeHTML).join(' · '):'Registre o primeiro treino para começar')+'</p><p>Desafios pessoais e rankings são opcionais. Não são atribuídos pontos por treinar lesionado, pular descanso ou aumentar cargas sem segurança.</p></section>';
}

export function unifiedActivities(){const out:Activity[]=Object.entries(data.weeks||{}).flatMap(([w,days])=>Object.entries(days||{}).filter(([,r])=>r?.savedAt).map(([i,r])=>({date:shift(w,Number(i)),name:DAYS[Number(i)]?.[1]||'Treino',type:'Treino',duration:Number(r.duration)||0,notes:r.notes||'',details:r})));(data.extraActivities||[]).forEach(x=>out.push({date:x.date,name:x.type,type:'Atividade extra',duration:Number(x.minutes)||0,notes:x.notes||'',details:x}));const c:Partial<Challenge>=data.challenge10k||{};Object.entries(c.logs||{}).forEach(([k,r])=>{if(!r.savedAt&&!r.completed)return;const [w,kind]=k.split(':');out.push({date:shift('2026-11-18',Number(w)*7+(kind==='easy'?0:kind==='interval'?(c.moveToFriday?.[Number(w)]?2:3):4)),name:kind==='long'?'Corrida longa':kind==='easy'?'Corrida leve':'Intervalado',type:'Desafio 10 km',duration:Number(r.duration)||0,notes:r.notes||'',details:r});});return out.sort((x,y)=>y.date.localeCompare(x.date));}

function lessonLink(notes?: string) {
  const url = savedLesson(notes);
  return url ? '<p><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">Abrir a aula ↗</a></p>' : '';
}

export function renderHistory() {
  const rows=Object.entries(data.weeks||{}).flatMap(([wk,rs])=>DAYS.map((d,i)=>({name:d[0],focus:d[1],date:shift(wk,i),r:rs[i]}))).filter(x=>x.r?.savedAt).sort((a,b)=>b.date.localeCompare(a.date));
  const unified=unifiedActivities(),dates=[...new Set(unified.map(x=>x.date))];$('#content').innerHTML='<section class="panel"><h2>Histórico unificado</h2><p>Treinos, corridas e atividades extras por data.</p><div class="history-calendar">'+dates.slice(0,35).map(d=>'<button data-history-date="'+d+'">'+d.slice(5)+'<small>'+unified.filter(x=>x.date===d).length+' atividades</small></button>').join('')+'</div>'+unified.map(x=>'<details class="history-group" data-history-group="'+x.date+'"><summary>'+escapeHTML(x.date)+' · '+escapeHTML(x.name)+' <small>'+escapeHTML(x.type)+' · '+x.duration+' min</small></summary><p>'+escapeHTML(x.notes||'Sem observações')+'</p>'+lessonLink(x.notes)+'<pre>'+escapeHTML(JSON.stringify(x.details,null,2))+'</pre></details>').join('')+'</section>'+ '<section class="panel"><h2>Histórico de treinos</h2>' +
    (rows.length
      ? rows
          .map(
            x =>
              '<div class="history"><b>' +
              x.date + ' · ' + x.name +
              ' · ' +
              x.focus +
              '</b><p>' +
              escapeHTML(x.r.activityType || 'Treino') + ' · ' +
              escapeHTML(x.r.duration || '—') +
              ' min · Esforço ' +
              escapeHTML(x.r.effort || '—') +
              '/10</p><small>' +
              escapeHTML(x.r.notes || 'Sem observações') + '</small>' + ((x.r.extras || []).length ? '<p><b>Exercícios extras:</b> ' + (x.r.extras||[]).map(y=>escapeHTML(y.name)+' ('+escapeHTML(y.reps || 'sem séries')+', '+escapeHTML(y.load || 'sem carga')+')').join('; ') + '</p>' : '') + '</div>'
          )
          .join('')
      : '<p>Salve um treino para começar seu histórico.</p>') +
    '</section><button class="secondary" id="export">Exportar meus dados (JSON)</button>';
}

export function miniChart(rows:{label:string;value:string|number}[],title:string){const max=Math.max(1,...rows.map(x=>Number(x.value)||0));return '<section class="panel"><h3>'+escapeHTML(title)+'</h3>'+rows.map(x=>'<div class="chart-row"><small>'+escapeHTML(x.label)+'</small><div class="chart-track"><span style="width:'+Math.max(2,100*(Number(x.value)||0)/max)+'%"></span></div><b>'+escapeHTML(x.value)+'</b></div>').join('')+'</section>';}

function savedExerciseSamples(): ExerciseSample[] {
  const samples: ExerciseSample[] = Object.values(productData().series).map(set=>({
    name:set.name, date:exerciseSessionDate(set.week,set.day), load:set.load, reps:set.reps,
  }));
  const parseLoad = (value: unknown) => {
    const match = /^(\d+(?:[,.]\d+)?)\s*kg$/i.exec(String(value ?? '').trim());
    return match ? Number(match[1].replace(',','.')) : null;
  };
  const parseReps = (value: unknown) => /^\d+$/.test(String(value ?? '').trim()) ? Number(value) : null;
  for (const [week, days] of Object.entries(data.weeks)) {
    for (const [day, record] of Object.entries(days)) {
      if (!record?.savedAt) continue;
      const date = exerciseSessionDate(week,Number(day));
      const plan = data.weekPlans[week]?.[Number(day)] ?? [];
      for (const [index, [name]] of plan.entries()) {
        if (!record['done'+index]) continue;
        const sets = record['individualSets'+index];
        if (Array.isArray(sets) && sets.some(set=>set && (parseLoad(set.load)!==null || parseReps(set.reps)!==null))) {
          for (const set of sets) {
            if (set) samples.push({name,date,load:parseLoad(set.load),reps:parseReps(set.reps)});
          }
        } else {
          samples.push({name,date,load:parseLoad(record['load'+index]),reps:parseReps(record['repsOnly'+index])});
        }
      }
    }
  }
  return samples;
}

export function renderProgress() {
  const entries=Object.values(data.weeks||{}).flatMap(w=>Object.values(w)).filter(r=>r?.savedAt);
  const all=unifiedActivities(),weeks:Record<string,Activity[]>={};all.forEach(x=>{const w=monday(new Date(x.date+'T12:00:00'));(weeks[w]||=[]).push(x)});const keys=Object.keys(weeks).sort().slice(-8);const count=keys.map(w=>({label:w.slice(5),value:weeks[w].length}));const distance=keys.map(w=>({label:w.slice(5),value:weeks[w].filter(x=>/corrida/i.test(x.name+' '+x.type)).reduce((sum,x)=>sum+(Number('distance' in x.details ? x.details.distance : 0)||0),0).toFixed(1)}));const m=(data.healthTracking||[]).filter(x=>x.category==='Medidas'&&/peso|cintura/i.test(x.name));const name=m.at(-1)?.name;const mr=m.filter(x=>x.name===name).slice(-8).map(x=>({label:x.date.slice(5),value:Number(x.value)||0}));$('#content').innerHTML=miniChart(count,'Atividades por semana')+miniChart(distance,'Corrida · km por semana')+(mr.length?miniChart(mr,'Evolução de '+name):'')+'<section class="panel"><h2>Minha evolução</h2><div class="stats"><div><strong>' +
    entries.length +
    '</strong><span>treinos registrados</span></div><div><strong>' +
    entries.reduce((s, r) => s + (Number(r.duration) || 0), 0) +
    '</strong><span>minutos registrados</span></div></div><h3>Medidas corporais</h3><label>Cintura (cm)<input id="waist" type="number" step="0.1" value="' +
    escapeHTML(data.waist ?? 92) +
    '"></label><label>Peso (kg)<input id="weight" type="number" step="0.1" value="' +
    escapeHTML(data.weight ?? 90) +
    '"></label><button class="primary" id="save-measures">Salvar medidas</button><p class="footnote">Referências iniciais: 92 cm de cintura e 90 kg. Seus dados ficam somente neste navegador. Exporte uma cópia regularmente.</p></section>';
  addExerciseEvolution($('#content'), 'panel', savedExerciseSamples);
}

export function shapeWeeklyReport() {
  const summary = weeklySummary(data,week);
  const rows = (items:string[], empty:string) => items.length ? '<ul>'+items.map(item=>'<li>'+escapeHTML(item)+'</li>').join('')+'</ul>' : '<p>'+empty+'</p>';
  return '<details class="panel"><summary><strong>Relatório semanal · '+escapeHTML(week)+'</strong></summary>'+
    '<p>'+summary.training+' treinos salvos · '+summary.extras+' atividades extras · '+summary.minutes+' min registrados</p>'+
    '<h3>Séries efetivas por grupo</h3>'+rows(summary.series.map(([group,count])=>group+' · '+count+' séries com RIR 0–3'),'Sem séries com RIR registrado.')+
    '<h3>Cargas realizadas</h3>'+rows(summary.loads.map(row=>row.date+' · '+row.name+' · '+row.load),'Sem cargas registradas na semana.')+
    '<h3>Corridas e Desafio 10 km</h3>'+rows(summary.runs.map(run=>run.date+' · '+run.minutes+' min'+(run.notes?' · '+run.notes:'')),'Sem corridas registradas nesta semana.')+
    '<h3>Medidas, sono e recuperação</h3>'+rows(summary.metrics.map(metric=>metric.date+' · '+metric.name+': '+metric.value+' '+metric.unit),'Sem indicadores registrados nesta semana.')+'</details>';
}

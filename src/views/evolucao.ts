import {buildTrainingHistory, summarizePerformance} from '../performance';
import {downloadBackup} from '../backup';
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

function performancePanel(history:ReturnType<typeof buildTrainingHistory>) {
 const p=summarizePerformance(history);
 const pt=(n:number)=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
 const date=(d:string)=>d.split('-').reverse().join('/');
 const count='<p><b>'+p.days+'</b> dias com registros'+(p.start&&p.end?' · '+date(p.start)+' a '+date(p.end):'')+'</p>';
 const cadence='<p>Últimos 28 dias: <b>'+p.recentDays+'</b> dias com atividade.'+
  (p.completePeriods?' Nos 28 dias anteriores: <b>'+p.previousDays+'</b>.':' O histórico não cobre os dois períodos completos.')+'</p>';
 const strength=p.comparisons.length?'<ul>'+p.comparisons.slice(0,6).map(x=>'<li><b>'+escapeHTML(x.name)+'</b> · '+x.reps+' reps: '+pt(x.before)+' → '+pt(x.after)+' kg ('+date(x.start)+' → '+date(x.end)+')</li>').join('')+'</ul>':'<p>Ainda não há duas datas com carga registrada e o mesmo número de repetições em um mesmo exercício.</p>';
 const groups=p.groups.length?'<p>Séries por grupo, últimos 28 dias: '+p.groups.map(([g,n])=>escapeHTML(g)+' '+n).join(' · ')+'.</p>':'';
 const pace=(minutes:number,km:number)=>{const total=Math.round(60*minutes/km);return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');};
 const runs=p.measuredRuns.length?'<ul>'+p.measuredRuns.slice(-3).reverse().map(r=>'<li>'+date(r.date)+' · '+pt(r.km!)+' km em '+pt(r.minutes!)+' min · '+pace(r.minutes!,r.km!)+' min/km'+(r.source==='Desafio antigo'?' · registro do desafio antigo':'')+'</li>').join('')+'</ul>':'<p>Sem corridas com tempo e distância juntos.</p>';
 const historical=p.legacyComparisons.length?'<details><summary><strong>Fichas antigas · '+p.legacyComparisons.length+' exercícios comparáveis por reps</strong></summary><p>São indícios, não recordes confirmados: o nome e a carga vêm do registro antigo e o aparelho nem sempre foi identificado.</p><ul>'+p.legacyComparisons.slice(0,8).map(x=>'<li><b>'+escapeHTML(x.name)+'</b> · '+x.reps+' reps: '+pt(x.before)+' → '+pt(x.after)+' ('+escapeHTML(x.basis)+', '+date(x.start)+' a '+date(x.end)+')</li>').join('')+'</ul></details>':'';
 const focus=!p.comparisons.length?'Escolha dois exercícios de referência e registre as séries no mesmo equipamento, com carga, repetições e esforço.':
   p.setCount>p.withEffort?'Registre o esforço nas séries de referência para distinguir mais carga de mais esforço.':
   'Mantenha exercícios de referência no mesmo equipamento; compare a carga com as mesmas repetições e esforço parecido.';
 return '<section class="panel"><h2>Seu desempenho</h2>'+count+cadence+
  '<details open><summary><strong>Força e equilíbrio do treino</strong></summary>'+strength+groups+
  '<p>'+p.setCount+' séries salvas individualmente; '+p.setsComparable+' com carga e reps; '+p.withEffort+' com esforço. As fichas antigas aparecem separadas dos registros por série. Grupo com poucas séries registradas pode indicar falta de dados, não fraqueza.</p></details>'+historical+
  '<details><summary><strong>Corrida · '+p.measuredRuns.length+' de '+p.totalRuns+' com tempo e distância</strong></summary>'+runs+
  '<p>Compare sessões com percurso, inclinação e esforço parecidos.</p></details>'+
  '<h3>Onde focar</h3><p>'+focus+'</p>'+
  '<button type="button" class="secondary" id="export-performance">Exportar histórico de treino (JSON)</button>'+
  '<p class="footnote">O arquivo inclui datas, modalidades, séries e corridas deste aparelho, sem exames, medidas corporais, perfil ou observações livres. Nada é enviado automaticamente.</p></section>';
}

export function renderProgress() {
  const today=new Date();
 const history=buildTrainingHistory(data,shift(monday(today),(today.getDay()+6)%7));
  const entries=Object.values(data.weeks||{}).flatMap(w=>Object.values(w)).filter(r=>r?.savedAt);
  const all=unifiedActivities(),weeks:Record<string,Activity[]>={};all.forEach(x=>{const w=monday(new Date(x.date+'T12:00:00'));(weeks[w]||=[]).push(x)});const keys=Object.keys(weeks).sort().slice(-8);const count=keys.map(w=>({label:w.slice(5),value:weeks[w].length}));const distance=keys.map(w=>({label:w.slice(5),value:weeks[w].filter(x=>/corrida/i.test(x.name+' '+x.type)).reduce((sum,x)=>sum+(Number('distance' in x.details ? x.details.distance : 0)||0),0).toFixed(1)}));const m=(data.healthTracking||[]).filter(x=>x.category==='Medidas'&&/peso|cintura/i.test(x.name));const name=m.at(-1)?.name;const mr=m.filter(x=>x.name===name).slice(-8).map(x=>({label:x.date.slice(5),value:Number(x.value)||0}));$('#content').innerHTML=performancePanel(history)+miniChart(count,'Atividades por semana')+miniChart(distance,'Corrida · km por semana')+(mr.length?miniChart(mr,'Evolução de '+name):'')+'<section class="panel"><h2>Minha evolução</h2><div class="stats"><div><strong>' +
    entries.length +
    '</strong><span>treinos registrados</span></div><div><strong>' +
    entries.reduce((s, r) => s + (Number(r.duration) || 0), 0) +
    '</strong><span>minutos registrados</span></div></div><h3>Medidas corporais</h3><label>Cintura (cm)<input id="waist" type="number" step="0.1" value="' +
    escapeHTML(data.waist ?? 92) +
    '"></label><label>Peso (kg)<input id="weight" type="number" step="0.1" value="' +
    escapeHTML(data.weight ?? 90) +
    '"></label><button class="primary" id="save-measures">Salvar medidas</button><p class="footnote">Referências iniciais: 92 cm de cintura e 90 kg. Seus dados ficam somente neste navegador. Exporte uma cópia regularmente.</p></section>';
  document.getElementById('export-performance')?.addEventListener('click',()=>downloadBackup(JSON.stringify(history,null,2),'fitness50-historico-de-treino.json'));
}

export function shapeWeeklyReport() {
  const summary = weeklySummary(data,week);
  const review = [summary.loads.length ? 'Compare cargas e repetições do mesmo exercício em sessões equivalentes; aumente apenas se atingir 12 com 2 RIR duas vezes.' : 'Registre carga, repetições e RIR por série para medir progresso.', summary.series.length ? 'Confira a distribuição de séries por grupo; ajuste primeiro o grupo menos trabalhado, sem dobrar volume.' : 'Registre as séries por grupo antes de mudar volume.', 'Revise sono, recuperação e dor; mantenha ou reduza a carga se a recuperação piorar. Escolha até três ajustes para a próxima semana.'];
  const rows = (items:string[], empty:string) => items.length ? '<ul>'+items.map(item=>'<li>'+escapeHTML(item)+'</li>').join('')+'</ul>' : '<p>'+empty+'</p>';
  return '<details class="panel"><summary><strong>Relatório semanal · '+escapeHTML(week)+'</strong></summary>'+
    '<p>'+summary.training+' treinos salvos · '+summary.extras+' atividades extras · '+summary.minutes+' min registrados</p>'+
    '<h3>Séries efetivas por grupo</h3>'+rows(summary.series.map(([group,count])=>group+' · '+count+' séries com RIR 0–3'),'Sem séries com RIR registrado.')+
    '<h3>Cargas realizadas</h3>'+rows(summary.loads.map(row=>row.date+' · '+row.name+' · '+row.load),'Sem cargas registradas na semana.')+
    '<h3>Corridas e Desafio 10 km</h3>'+rows(summary.runs.map(run=>run.date+' · '+run.minutes+' min'+(run.notes?' · '+run.notes:'')),'Sem corridas registradas nesta semana.')+
    '<h3>Medidas, sono e recuperação</h3>'+rows(summary.metrics.map(metric=>metric.date+' · '+metric.name+': '+metric.value+' '+metric.unit),'Sem indicadores registrados nesta semana.')+'<h3>Próxima semana · revisão pelos resultados</h3>'+rows(review,'Sem ajustes confirmados.')+'</details>';
}

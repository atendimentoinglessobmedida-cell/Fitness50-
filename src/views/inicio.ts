import {Activity, ChartNoAxesCombined, CirclePlay, createElement, Dumbbell, HeartPulse} from 'lucide';
import {exerciseHistory, shapeNutrition, targetRepetitions} from '../shape3d';
import {bindTreadmill,treadmillForm} from '../treadmillForm';
import { $, DAYS, KEY, data, day, escapeHTML, monday, shapeForWorkout, shift, week } from '../main';
import { backupControls } from '../backup';

export function renderHome(){
 const records=Object.values(data.weeks||{}).flatMap(w=>Object.values(w||{})).filter(r=>r?.savedAt);
 const now=new Date();
 const todayIndex=(now.getDay()+6)%7;
 const todayWeek=monday(now);
 const shape = shapeForWorkout(todayWeek,todayIndex);
 const guidance = shape ? shapeNutrition(shape) : undefined;
 const currentPlan=shape?.rows ?? (data.weekPlans[todayWeek]||DAYS.map(x=>x[2]))[todayIndex] ?? [];
 $('#content').innerHTML='<div class="beta-eyebrow">SUA JORNADA FITNESS</div><h2 class="beta-title">Seu treino, <em>seu ritmo.</em></h2><p class="beta-muted">Todos os seus registros anteriores continuam aqui.</p><p><button class="primary" data-go="corrida" data-today type="button">Registrar corrida</button></p><section class="beta-hero"><div class="beta-eyebrow">TREINO EM DESTAQUE · '+escapeHTML(DAYS[todayIndex][0])+'</div><h2>'+escapeHTML(shape?.title ?? DAYS[todayIndex][1])+'</h2><p>Planejamento atual · '+currentPlan.length+' exercícios</p>'+(shape && guidance ? '<p>Shape 3D · '+escapeHTML(shape.location)+' · '+escapeHTML(shape.minutes)+'</p><details><summary>Exercícios, progressão e alimentação</summary><ul>'+currentPlan.map(([name,reps])=>'<li>'+escapeHTML(name)+' · '+escapeHTML(reps)+(targetRepetitions(reps) ? '<br><small>'+escapeHTML(exerciseHistory(data,name,shift(todayWeek,todayIndex),targetRepetitions(reps),Number(reps.split('×')[0])))+'</small>' : '')+'</li>').join('')+'</ul><p>RIR é o número de repetições que ainda conseguiria fazer. Registre-o nas séries realizadas.</p><p><b>Antes:</b> '+escapeHTML(guidance.before)+'</p><p><b>Depois:</b> '+escapeHTML(guidance.after)+'</p><p>Referências do plano, se compatíveis com sua orientação nutricional: 145–180 g de proteína ao dia e 3–5 g de creatina ao dia, caso já opte pelo suplemento. Evite estimulantes à tarde.</p><p><b>Recuperação:</b> '+escapeHTML(guidance.recovery)+'</p></details>' : '')+'<div class="beta-hero-stats"><span><b>'+records.length+'</b><small>Treinos salvos</small></span><span><b>'+((data.extraActivities||[]).length)+'</b><small>Extras</small></span><span><b>'+Object.keys(data.challenge10k?.logs||{}).filter(k=>data.challenge10k.logs[k]?.completed).length+'</b><small>Corridas 10 km</small></span></div><button class="beta-start" data-go="semana" data-today>Abrir meu treino →</button></section><button class="beta-add" data-go="atividade" data-today>＋ Adicionar atividade ao dia</button><div class="beta-quick"><button data-go="desafio10k"><strong>Corrida</strong><small>Desafio 10 km</small></button><button data-go="evolução"><strong>Evolução</strong><small>Resultados e histórico</small></button><button data-go="saúde"><strong>Saúde</strong><small>Exames, sono e medidas</small></button><button data-go="vídeos"><strong>Videoaulas</strong><small>Execução e mobilidade</small></button></div><section class="panel"><h3>Backup dos seus dados</h3>'+backupControls(KEY)+'</section>';
 const labels = $('#content').querySelectorAll('.beta-quick strong');
 [Activity, ChartNoAxesCombined, HeartPulse, CirclePlay].forEach((icon, index) => {
  labels[index]?.prepend(createElement(icon, {'aria-hidden':'true'}));
 });
 $('#content').querySelector('.beta-start')?.prepend(createElement(Dumbbell, {'aria-hidden':'true'}));
}

export function renderBackup() {
  $('#content').innerHTML = '<section class="panel"><h2>Backup dos seus dados</h2>' + backupControls(KEY) + '</section>';
}

export function renderMore(){
 const groups=[
  ['Treinos e histórico',[['biblioteca','Biblioteca de exercícios'],['planejamento','Calendário semanal'],['desafio10k','Desafio 10 km'],['histórico','Histórico de treinos'],['conquistas','Conquistas']]],
  ['Vídeos e atividades',[['vídeos','Vídeos por objetivo'],['complementares','Atividades complementares'],['spotify','Spotify'],['ideias','Ideias + Bluefit'],['agenda','Agenda integrada']]],
  ['Bem-estar e dados',[['alimentação','Alimentação'],['backup','Backup dos seus dados']]],
 ];
 $('#content').innerHTML='<section class="panel"><h2>Mais recursos</h2><label>Buscar opção<input type="search" id="more-search"></label><div id="more-results"></div><button class="beta-more-item" data-update-controls>Atualização do aplicativo <span aria-hidden="true">→</span></button></section>';
 const search=$<HTMLInputElement>('#more-search'),results=$('#more-results');
 const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const refresh=()=>{
  const query=normalize(search.value.trim());
  results.innerHTML=groups.map(([title,items])=>{
   if(typeof title!=='string'||typeof items==='string')return '';
   const buttons=items.filter(([,label])=>normalize(title+' '+label).includes(query));
   return buttons.length?'<section><h3>'+escapeHTML(title)+'</h3>'+buttons.map(([id,label])=>
    '<button class="beta-more-item" data-go="'+id+'">'+escapeHTML(label)+' <span aria-hidden="true">→</span></button>').join('')+'</section>':'';
  }).join('')||'<p role="status">Nenhuma opção encontrada.</p>';
 };
 search.addEventListener('input',refresh);refresh();
}

export function renderActivity(guidedRun = false){
 const selectedDate=shift(week,day);
 $('#content').innerHTML='<section class="panel"><div class="beta-eyebrow">REGISTRO RÁPIDO</div><h2>Adicionar atividade · '+escapeHTML(DAYS[day][0])+'</h2><p>Registro vinculado a <b>'+escapeHTML(selectedDate)+'</b>, sem alterar os treinos anteriores. Para mudar a data, volte a Meu treino e escolha o dia.</p><label>Modalidade<select id="extra-type"><option>Musculação</option><option'+(guidedRun?' selected':'')+'>Corrida</option><option>Caminhada</option><option>Bike Indoor</option><option>Funcional</option><option>Mobilidade</option><option>Outra</option></select></label><label>Data<input id="extra-date" type="date" value="'+escapeHTML(selectedDate)+'" readonly></label><label>Duração (min)<input id="extra-minutes" type="number" min="1"></label>'+treadmillForm()+'<label>Observações<textarea id="extra-notes" placeholder="Distância, intensidade, exercícios..."></textarea></label><button class="primary" id="save-extra-activity">Salvar atividade</button></section><section class="panel"><h3>Atividades extras</h3>'+(data.extraActivities||[]).filter(x=>x.date===selectedDate).slice().reverse().map(x=>'<div class="history"><b>'+escapeHTML(x.type)+'</b><p>'+escapeHTML(x.date)+' · '+escapeHTML(x.minutes)+' min</p><small>'+escapeHTML(x.notes||'')+'</small></div>').join('')+'</section>';
 bindTreadmill($('#content'),$<HTMLSelectElement>('#extra-type'),$<HTMLInputElement>('#extra-minutes'));
}

import {activeHolidayDay} from '../holidayPlan';
import {bindTreadmill,treadmillForm} from '../treadmillForm';
import { $, DAYS, KEY, data, day, escapeHTML, monday, shapeForWorkout, shift, week } from '../main';
import { backupControls } from '../backup';

export function renderHome(){
 const now=new Date();
 const todayIndex=(now.getDay()+6)%7;
 const todayWeek=monday(now);
 const shape = shapeForWorkout(todayWeek,todayIndex);
 const holiday = activeHolidayDay(data,todayWeek,todayIndex);
 const currentPlan=shape?.rows ?? (data.weekPlans[todayWeek]||DAYS.map(x=>x[2]))[todayIndex] ?? [];
 $('#content').innerHTML='<div class="beta-eyebrow">SUA JORNADA FITNESS</div><h2 class="beta-title">Seu treino, <em>seu ritmo.</em></h2><section class="beta-hero"><div class="beta-eyebrow">TREINO DE HOJE · '+escapeHTML(DAYS[todayIndex][0])+'</div><h2>'+escapeHTML(shape?.title ?? holiday?.title ?? DAYS[todayIndex][1])+'</h2><p>'+currentPlan.length+' exercícios planejados</p><button class="beta-start" data-go="semana" data-today>▶ Abrir meu treino →</button></section><div class="beta-quick"><button data-go="atividade" data-today><strong>＋ Registrar atividade</strong><small>Corrida, funcional ou extra</small></button><button data-go="evolução"><strong>📈 Evolução</strong><small>Resultados e histórico</small></button><button data-go="saúde"><strong>♡ Saúde</strong><small>Exames e medidas</small></button><button data-go="vídeos"><strong>▶ Aulas WeFlow</strong><small>Corridas guiadas</small></button></div>';
}

export function renderBackup() {
  $('#content').innerHTML = '<section class="panel"><h2>Backup dos seus dados</h2>' + backupControls(KEY) + '</section>';
}

export function renderMore(){
 const groups:[string,[string,string][]][]=[
  ['Treinos e histórico',[['biblioteca','Biblioteca de exercícios'],['planejamento','Planejar a semana'],['histórico','Histórico de treinos']]],
  ['Apoio',[['vídeos','Aulas WeFlow e vídeos'],['alimentação','Alimentação'],['backup','Backup dos dados']]],
 ];
 $('#content').innerHTML='<section class="panel"><h2>Mais recursos</h2>'+groups.map(([title,items])=>'<section><h3>'+escapeHTML(title)+'</h3>'+items.map(([id,label])=>'<button class="beta-more-item" data-go="'+id+'">'+escapeHTML(label)+' <span aria-hidden="true">→</span></button>').join('')+'</section>').join('')+'<button class="beta-more-item" data-update-controls>Atualização do aplicativo <span aria-hidden="true">→</span></button></section>';
}

export function renderActivity(guidedRun = false){
 const selectedDate=shift(week,day);
 $('#content').innerHTML='<section class="panel"><div class="beta-eyebrow">REGISTRO RÁPIDO</div><h2>Adicionar atividade · '+escapeHTML(DAYS[day][0])+'</h2><p>Registro vinculado a <b>'+escapeHTML(selectedDate)+'</b>, sem alterar os treinos anteriores. Para mudar a data, volte a Meu treino e escolha o dia.</p><label>Modalidade<select id="extra-type"><option>Musculação</option><option'+(guidedRun?' selected':'')+'>Corrida</option><option>Caminhada</option><option>Bike Indoor</option><option>Funcional</option><option>Mobilidade</option><option>Outra</option></select></label><label>Data<input id="extra-date" type="date" value="'+escapeHTML(selectedDate)+'" readonly></label><label>Duração (min)<input id="extra-minutes" type="number" min="1"></label>'+treadmillForm()+'<label>Observações<textarea id="extra-notes" placeholder="Distância, intensidade, exercícios..."></textarea></label><button class="primary" id="save-extra-activity">Salvar atividade</button></section><section class="panel"><h3>Atividades extras</h3>'+(data.extraActivities||[]).filter(x=>x.date===selectedDate).slice().reverse().map(x=>'<div class="history"><b>'+escapeHTML(x.type)+'</b><p>'+escapeHTML(x.date)+' · '+escapeHTML(x.minutes)+' min</p><small>'+escapeHTML(x.notes||'')+'</small></div>').join('')+'</section>';
 bindTreadmill($('#content'),$<HTMLSelectElement>('#extra-type'),$<HTMLInputElement>('#extra-minutes'));
}

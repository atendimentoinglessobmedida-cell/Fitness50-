import {bindTreadmill,treadmillForm} from '../treadmillForm';
import { $, DAYS, KEY, data, day, escapeHTML, monday, shift, week } from '../main';
import { backupControls } from '../backup';

export function renderHome(){
 const records=Object.values(data.weeks||{}).flatMap(w=>Object.values(w||{})).filter(r=>r?.savedAt);
 const now=new Date();
 const todayIndex=(now.getDay()+6)%7;
 const todayWeek=monday(now);
 const currentPlan=(data.weekPlans[todayWeek]||DAYS.map(x=>x[2]))[todayIndex]||[];
 $('#content').innerHTML='<div class="beta-eyebrow">SUA JORNADA FITNESS</div><h2 class="beta-title">Seu treino, <em>seu ritmo.</em></h2><p class="beta-muted">Todos os seus registros anteriores continuam aqui.</p><section class="beta-hero"><div class="beta-eyebrow">TREINO EM DESTAQUE · '+escapeHTML(DAYS[todayIndex][0])+'</div><h2>'+escapeHTML(DAYS[todayIndex][1])+'</h2><p>Planejamento atual · '+currentPlan.length+' exercícios</p><div class="beta-hero-stats"><span><b>'+records.length+'</b><small>Treinos salvos</small></span><span><b>'+((data.extraActivities||[]).length)+'</b><small>Extras</small></span><span><b>'+Object.keys(data.challenge10k?.logs||{}).filter(k=>data.challenge10k.logs[k]?.completed).length+'</b><small>Corridas 10 km</small></span></div><button class="beta-start" data-go="semana" data-today>▶ Abrir meu treino →</button></section><button class="beta-add" data-go="atividade" data-today>＋ Adicionar atividade ao dia</button><div class="beta-quick"><button data-go="desafio10k"><strong>🏃 Corrida</strong><small>Desafio 10 km</small></button><button data-go="evolução"><strong>📈 Evolução</strong><small>Resultados e histórico</small></button><button data-go="saúde"><strong>♡ Saúde</strong><small>Exames, sono e medidas</small></button><button data-go="vídeos"><strong>▶ Videoaulas</strong><small>Execução e mobilidade</small></button></div><section class="panel"><h3>Backup dos seus dados</h3>'+backupControls(KEY)+'</section>';
}

export function renderBackup() {
  $('#content').innerHTML = '<section class="panel"><h2>Backup dos seus dados</h2>' + backupControls(KEY) + '</section>';
}

export function renderMore(){
 const list=[['biblioteca','Biblioteca de exercícios'],['vídeos','Vídeos por objetivo'],['complementares','Atividades complementares'],['histórico','Histórico de treinos'],['conquistas','Conquistas'],['alimentação','Alimentação'],['saúde','Saúde'],['ideias','Ideias + Bluefit'],['spotify','Spotify'],['agenda','Agenda integrada'],['planejamento','Planejamento semanal'],['desafio10k','Desafio 10 km'],['backup','Backup dos seus dados']];
 $('#content').innerHTML='<section class="panel"><h2>Mais recursos</h2><p>Todos os módulos do Fitness 50 original continuam disponíveis.</p>'+list.map(([id,name])=>'<button class="beta-more-item" data-go="'+id+'">'+name+' <span>→</span></button>').join('')+'<button class="beta-more-item" data-update-controls>Atualização do aplicativo <span aria-hidden="true">→</span></button></section>';
}

export function renderActivity(){
 const selectedDate=shift(week,day);
 $('#content').innerHTML='<section class="panel"><div class="beta-eyebrow">REGISTRO RÁPIDO</div><h2>Adicionar atividade · '+escapeHTML(DAYS[day][0])+'</h2><p>Registro vinculado a <b>'+escapeHTML(selectedDate)+'</b>, sem alterar os treinos anteriores. Para mudar a data, volte a Meu treino e escolha o dia.</p><label>Modalidade<select id="extra-type"><option>Musculação</option><option>Corrida</option><option>Caminhada</option><option>Bike Indoor</option><option>Funcional</option><option>Mobilidade</option><option>Outra</option></select></label><label>Data<input id="extra-date" type="date" value="'+escapeHTML(selectedDate)+'" readonly></label><label>Duração (min)<input id="extra-minutes" type="number" min="1"></label>'+treadmillForm()+'<label>Observações<textarea id="extra-notes" placeholder="Distância, intensidade, exercícios..."></textarea></label><button class="primary" id="save-extra-activity">Salvar atividade</button></section><section class="panel"><h3>Atividades extras</h3>'+(data.extraActivities||[]).filter(x=>x.date===selectedDate).slice().reverse().map(x=>'<div class="history"><b>'+escapeHTML(x.type)+'</b><p>'+escapeHTML(x.date)+' · '+escapeHTML(x.minutes)+' min</p><small>'+escapeHTML(x.notes||'')+'</small></div>').join('')+'</section>';
 bindTreadmill($('#content'),$<HTMLSelectElement>('#extra-type'),$<HTMLInputElement>('#extra-minutes'));
}

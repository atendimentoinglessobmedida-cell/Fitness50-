import { $, data, escapeHTML } from '../main';
import { acetiTrainingHTML } from './alimentacao';

export function renderIdeas() {
  const exercises = [
    ['Face pull na polia','Ombros e postura','2×12–15, carga leve','Pode substituir parte do trabalho de deltoide posterior.'],
    ['Terra romeno com halteres','Posteriores e glúteos','2×8–10, leve','Aprender com o personal antes de progredir.'],
    ['Pallof press','Core anti-rotação','2×10 por lado','Alternativa ao dead bug, sem precisar de flexão de tronco.'],
    ['Step-up em caixa baixa','Força unilateral','2×10 por perna','Substitui, não soma, outro exercício de pernas.'],
    ['Remada unilateral apoiada','Costas','2–3×10–12','Boa alternativa à remada sentada.'],
    ['Elevação de panturrilha unilateral','Panturrilhas','2×12 por perna','Progressão de equilíbrio e força.'],
    ['Caminhada inclinada moderada','Cardio leve','15–25 min','Alternativa à corrida em dias de recuperação.']
  ];
  const classes = [
    ['Pilates / mobilidade','Recuperação e controle corporal','Preferir dia leve, sem somar a treino intenso.'],
    ['RPM / ciclismo indoor','Cardio sem impacto de corrida','Substituir uma sessão de corrida, sem acumular intensidades.'],
    ['Treinamento funcional','Condicionamento geral','Considerar a aula de sexta já praticada; reduzir musculação se necessário.'],
    ['BodyPump / localizada','Resistência muscular','Não encaixar após treino pesado de pernas.'],
    ['Alongamento / postural','Mobilidade e recuperação','Opção preferível após sessões exigentes.']
  ];
  const savedClasses = data.bluefitClasses || [];
  $('#content').innerHTML = acetiTrainingHTML() + '<section class="panel"><div class="eyebrow">NOVIDADES PARA SEU TREINO</div><h2>Exercícios para experimentar</h2><p>Use como substituições planejadas, não como séries extras. Evite trabalhar até a falha em todos os exercícios.</p>' +
    exercises.map(([name,focus,dose,note])=>'<div class="history"><b>'+name+'</b><p>'+focus+' · '+dose+'</p><small>'+note+'</small><div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q='+encodeURIComponent(name+' exercício execução')+'">Imagens ↗</a><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query='+encodeURIComponent(name+' exercício execução')+'">Vídeos ↗</a></div></div>').join('') +
    '</section><section class="panel"><div class="eyebrow">RUNNING · WEFLOW</div><h2>Videoaulas de corrida</h2><p>Todas as aulas abaixo são links diretos e gratuitos do canal oficial WeFlow no YouTube.</p>' + [['Leve / recuperação · 31 min','Caminhada 5–6; trote 8,5–9; corrida 9,5–10 km/h; inclinação 1%.','https://www.youtube.com/watch?v=b-OECuAqzhY'],['Progressiva · 30 min','6 / 9 / 10 / 11–12 km/h; inclinação 1%; no máximo uma sessão intensa por semana.','https://www.youtube.com/watch?v=zIVrNhv6sL8'],['Contínua / 5 km · 40 min','Aquecimento 6; contínuo 9–9,5; final 5–6 km/h; inclinação 1%.','https://www.youtube.com/watch?v=9f5G6aOXkIE'],['Longa · 48 min','8,5–9,5 km/h conversável; inclinação 1%; sem tiros.','https://www.youtube.com/watch?v=Mx54Lj81a3M'],['HIIT · 25 min','Tiros 11–12 km/h; caminhada 5–6; faça 6–8 dos 10 tiros se RPE passar de 8/10.','https://www.youtube.com/watch?v=RRYCJ_XZA5w']].map(([name,change,url])=>'<div class="history"><b>'+name+'</b><p><a href="'+url+'" target="_blank" rel="noopener">Abrir aula WeFlow ↗</a></p><small><b>Adaptação pessoal:</b> '+change+'</small></div>').join('') + '<small>As velocidades são sugestões baseadas no seu treino recente; reduza se perder a técnica ou não conseguir falar frases curtas.</small></section><section class="panel"><div class="eyebrow">BLUEFIT · VILA GALVÃO</div><h2>Aulas que combinam com seus objetivos</h2><p><b>Atenção:</b> estas são modalidades para verificar na unidade. Os horários da unidade Timóteo Penteado não foram confirmados publicamente; nenhuma sugestão abaixo é uma reserva ou aula agendada.</p>' +
    classes.map(([name,focus,note])=>'<div class="history"><b>'+name+'</b><p>'+focus+'</p><small>'+note+'</small></div>').join('') +
    '<p><a href="https://www.bluefit.com.br/academia/vila-galvao" target="_blank" rel="noopener">Consultar grade oficial da unidade ↗</a></p><p class="footnote">Confirme a grade na recepção antes de ir. Não utilizamos horários de outras unidades como referência.</p></section>' +
    '<section class="panel"><h2>Minha agenda de aulas</h2><p>Registre aqui horários confirmados diretamente pela academia.</p><label>Modalidade<input id="class-name" placeholder="Ex.: Funcional"></label><div class="fields"><label>Dia<select id="class-day">'+['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'].map(d=>'<option>'+d+'</option>').join('')+'</select></label><label>Horário<input id="class-time" type="time"></label></div><button id="save-class" class="primary">Adicionar aula confirmada</button>' +
    (savedClasses.length?savedClasses.map((c,i)=>'<div class="history"><b>'+escapeHTML(c.name)+'</b><p>'+escapeHTML(c.day)+' · '+escapeHTML(c.time)+'</p><button class="secondary" data-remove-class="'+i+'">Excluir aula</button></div>').join(''):'<p>Nenhuma aula cadastrada.</p>') + '</section>';
}

export const WORK_AGENDA = [
  [['07:30','08:15'],['08:15','09:00'],['09:00','09:45'],['09:15','10:00'],['10:00','10:45'],['11:00','11:00'],['15:30','16:15'],['16:15','17:00'],['16:30','17:15'],['17:00','17:45'],['17:15','18:00'],['18:00','18:45']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:20'],['09:15','10:00'],['11:00','11:00'],['11:15','12:00'],['12:00','12:45'],['12:30','13:15'],['15:00','15:45'],['15:45','16:30'],['16:15','17:00'],['16:30','17:15'],['17:00','17:45'],['17:15','18:00'],['18:00','18:45']],
  [['07:30','08:15'],['07:45','08:30'],['08:30','09:20'],['09:15','10:00'],['10:00','10:45'],['11:00','11:00'],['15:30','16:15'],['17:00','17:00'],['17:45','18:35']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:15'],['09:15','10:00'],['11:00','11:00'],['11:15','12:00'],['12:00','12:45'],['15:45','16:30'],['18:00','18:45']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:15'],['10:00','11:00'],['11:15','12:00'],['12:00','12:45']],
  [],[]
];

export const MINUTES = (t:string) => Number(t.split(':')[0])*60 + Number(t.split(':')[1]);

export function renderAgenda() {
 const names=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
 const tips=[
  '11h45–15h: musculação inferiores + core; sem acrescentar GAP.',
  '13h15–14h45: personal já previsto; se precisar, apenas mobilidade leve.',
  '12h–15h30: descanso preferencial ou Pilates, caso haja aula confirmada.',
  '12h45–15h45: personal; não acumular aula intensa.',
  '13h–17h: corrida leve; funcional 18h50 (confirmar na grade).',
  'Manhã: superiores e ombros, respeitando recuperação.',
  'Manhã: corrida contínua ou intervalada conforme fadiga.'
 ];
 const dayIdx = Number(data.agendaDay ?? 0);
 const blocks=WORK_AGENDA[dayIdx].filter(([a,b])=>a!==b).sort((a,b)=>MINUTES(a[0])-MINUTES(b[0]));
 const merged:[string,string][]=[];
 blocks.forEach(([start,end])=>{const last=merged[merged.length-1]; if(last && MINUTES(start)<=MINUTES(last[1])) {if(MINUTES(end)>MINUTES(last[1]))last[1]=end;} else merged.push([start,end]);});
 const free=[];let cursor=MINUTES('06:00');
 for(const [a,b] of merged){if(MINUTES(a)>cursor)free.push([cursor,MINUTES(a)]);cursor=Math.max(cursor,MINUTES(b));}
 if(cursor<MINUTES('21:00'))free.push([cursor,MINUTES('21:00')]);
 const fmt=(m:number)=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 $('#content').innerHTML='<section class="panel"><div class="eyebrow">AGENDA INTEGRADA 2026</div><h2>Trabalho + treinos</h2><p>Compromissos da agenda regular enviada. Horários “Treino” sem duração não bloqueiam uma janela automaticamente; confirme seus compromissos. Reserve deslocamento e refeições.</p><div class="days">'+names.map((n,i)=>'<button data-agenda-day="'+i+'" class="'+(i===dayIdx?'active':'')+'">'+n.slice(0,3)+'</button>').join('')+'</div><h3>'+names[dayIdx]+'</h3><p><b>Compromissos:</b> '+(merged.length?merged.map(([a,b])=>a+'–'+b).join(' · '):'Nenhum registrado')+'</p><p><b>Janelas livres (mínimo 30 min):</b> '+(free.filter(([a,b])=>b-a>=30).map(([a,b])=>fmt(a)+'–'+fmt(b)).join(' · ')||'Nenhuma')+'</p><div class="progress">Sugestão: '+tips[dayIdx]+'</div></section><section class="panel"><h2>Combinar com aulas Bluefit</h2><p>Grade fornecida: Pilates, RPM, Bike Indoor, funcional, Sprint, GAP e outras aulas. A tabela original está desalinhada em alguns dias, portanto confirme o dia e horário antes de encaixar.</p><p>Priorize Pilates em dia de recuperação, Bike Indoor como substituição de corrida e funcional na sexta às 18h50, se confirmado. Evite somar duas sessões intensas no mesmo dia.</p><button class="secondary" data-tab="ideias">Ver exercícios e registrar aula confirmada</button></section>';
}

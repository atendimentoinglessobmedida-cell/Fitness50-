import {activeHolidayDay, TRAINER_PROGRESSION} from '../holidayPlan';
import {effortFields} from '../effortInput';
import {exerciseRest, formatRest} from '../exerciseRest';
import {loadTarget,exerciseHistory, shapeNutrition, shapeReferences, targetRepetitions} from '../shape3d';
import {productData} from '../productStorage';
import {normalizeExercise} from '../productWeek';
import { $, DAYS, PERSONAL_FREE_WEIGHTS_LABELS, PPL_LABELS, data, day, escapeHTML, plan, shapeForWorkout, shift, week } from '../main';
import {FITNESS50_DEC14_LABELS} from '../planDec14';
import type { ExtraExercise, WeekRecord } from '../model';

export function renderPlanning(){const next=shift(week,7),p=(data.proposals||{})[next];$('#content').innerHTML='<section class="panel"><h2>Calendário da semana</h2><div class="planning-grid">'+DAYS.map((d,i)=>'<button data-planning-day="'+i+'"><strong>'+d[0].slice(0,3)+'</strong><small>'+(plan()[i]||[]).length+' exercícios</small></button>').join('')+'</div></section>'+'<section class="panel"><h2>Planejamento semanal</h2><p>Semana '+week+' a '+shift(week,6)+'. Os registros ficam separados por semana.</p><button class="secondary" id="prev-week">← Anterior</button> <button class="secondary" id="next-week">Próxima →</button><p>Gere uma proposta conservadora com base nos treinos. Exercícios extras continuam no histórico, sem entrar automaticamente no plano.</p><button class="primary" id="propose-week">Preparar próxima semana</button>'+(p?'<div class="history"><b>Proposta para '+next+'</b><p>'+escapeHTML(p.message)+'</p><button class="primary" id="approve-week">Aprovar</button> <button class="secondary" id="reject-week">Descartar</button></div>':'')+'</section>';}

export function extraExerciseHTML(x:ExtraExercise = {}) {
 return '<article class="exercise extra-exercise"><label>Nome do exercício<input class="extra-name" placeholder="Ex.: panturrilha no leg press" value="'+escapeHTML(x.name || '')+'"></label><div class="fields"><label>Séries / repetições<input class="extra-reps" placeholder="Ex.: 3×12" value="'+escapeHTML(x.reps || '')+'"></label><label>Carga / ritmo<input class="extra-load" placeholder="Ex.: 40 kg" value="'+escapeHTML(x.load || '')+'"></label></div><label>Observações (opcional)<input class="extra-notes" placeholder="Ex.: realizado após a corrida" value="'+escapeHTML(x.notes || '')+'"></label><button type="button" class="secondary remove-extra">Remover exercício</button></article>';
}

export function splitSetsReps(value:unknown, shapePreset = false){
 const s=String(value??'').trim();
 const m=shapePreset ? s.match(/^(\d+)\s*[×xX]\s*(.+)$/) : s.match(/^(\\d+)\\s*[×xX]\\s*(.+)$/);
 return m?{sets:m[1],reps:m[2]}:{sets:'',reps:s};
}

export function perSetFields(i:number,record:WeekRecord,reps:string,shapePreset: boolean){
 const parsed=splitSetsReps(record['reps'+i]??reps,shapePreset);
 const count=Math.min(12,Math.max(0,Number(record['sets'+i]??parsed.sets)||0));
 const existing=record['individualSets'+i]||[];
 return '<details class="per-set-details"><summary>Registrar cada série separadamente (opcional)</summary><p class="footnote">Informe o realizado em cada série. As cargas planejadas acima não serão substituídas.</p><div class="per-set-rows" data-set-rows="'+i+'">'+Array.from({length:count},(_,j)=>'<div class="fields" style="margin:8px 0"><label>Série '+(j+1)+' · repetições<input data-set-reps="'+i+':'+j+'" value="'+escapeHTML(existing[j]?.reps??'')+'" placeholder="Ex.: 12"></label><label>Carga realizada<input data-set-load="'+i+':'+j+'" value="'+escapeHTML(existing[j]?.load??'')+'" placeholder="Ex.: 40 kg"></label><label>RIR (0–10)<input type="number" min="0" max="10" step="1" data-set-rir="'+i+':'+j+'" value="'+escapeHTML(existing[j]?.rir??'')+'"></label></div>').join('')+'</div><p class="footnote">Se mudar o número de séries planejadas, salve e reabra o dia para atualizar estas linhas.</p></details>';
}

export function isCardioExercise(name:string){
 return /corrida|caminhada|bicicleta|bike|esteira|elíptico|aquecimento|funcional|mobilidade|alongamento|descanso|recuperação|cardio|hiit|tiros|intervalado/i.test(name);
}

export function cleanRepsOnly(value:unknown){
 const raw=String(value??'').trim();
 const match=raw.match(/^(?:\d+)\s*[×xX]\s*(\d+)$/);
 return match?match[1]:raw;
}

export function cardioFields(i:number,record:WeekRecord,reps:string,load:string){
 const p=record['cardio'+i]||{};
 const suggested=String(reps||'');
 const defaultTime=(suggested.match(/\d+(?:[–-]\d+)?\s*min/i)||[])[0]||'';
 const field=(label:string,key:string,placeholder:string,value='')=>'<label>'+label+'<input data-cardio-field="'+i+':'+key+'" value="'+escapeHTML(p[key]??value)+'" placeholder="'+placeholder+'"></label>';
 return '<div class="fields cardio-fields">'+
 field('Tempo (min)','time','Ex.: 30',defaultTime)+
 field('Distância (km)','distance','Ex.: 5')+
 field('Velocidade (km/h)','speed','Ex.: 11')+
 field('Pace (min/km)','pace','Ex.: 6:30')+
 field('Inclinação (%)','incline','Ex.: 1')+
 field('Carga / intensidade / nível','intensity','Ex.: nível 4, moderado',record['load'+i]??(/^https:\/\//.test(load)?'':load))+
 '</div>';
}

export function exerciseMetricFields(n:string,reps:string,load:string,i:number,record:WeekRecord,holidayPreset=false){
 if(isCardioExercise(n))return cardioFields(i,record,reps,load);
 const shapePreset=holidayPreset || load.startsWith('Descanso de ');
 const parsed=splitSetsReps(reps,shapePreset);
 const saved=splitSetsReps(record['reps'+i]??reps,shapePreset);
 const sets=record['sets'+i]??saved.sets??parsed.sets;
 const only=cleanRepsOnly(record['repsOnly'+i]??saved.reps??parsed.reps);
 return '<div class="fields"><label>Séries<input type="number" min="1" max="30" inputmode="numeric" data-sets="'+i+'" value="'+escapeHTML(sets)+'" placeholder="3"></label>'+
 '<label>Repetições<input type="number" min="1" max="100" inputmode="numeric" data-reps="'+i+'" value="'+escapeHTML(only)+'" placeholder="12"></label>'+
 '<label>Carga<input inputmode="decimal" data-load="'+i+'" value="'+escapeHTML(record['load'+i]??(shapePreset ? '' : load))+'" placeholder="Ex.: 40 kg"></label></div>'+
 perSetFields(i,record,reps,shapePreset);
}

function restBetweenSets(name: string, prescription: string, guidance: string) {
  if (isCardioExercise(name) || !/^\s*\d+\s*[×x]/i.test(prescription)) return '';
  const seconds = exerciseRest(name,guidance);
  const unilateral = /por (?:lado|perna|braço)|unilateral|búlgaro/i.test(name + ' ' + prescription);
  return '<p class="footnote" data-rest-seconds="'+seconds+'">Descanso entre séries: <strong>'+formatRest(seconds)+'</strong>'+
    (unilateral ? ' após completar os dois lados' : '')+'</p>';
}

function seriesButton(name:string,index:number,prescription:string){
 if(isCardioExercise(name)||!/^\s*\d+\s*[×x]/i.test(prescription))return '';
 const p=productData();
 const id=p.plans[week]?.[day]?.[index]?.id??normalizeExercise(name)+':'+index;
 const count=Object.values(p.series).filter(set=>set.week===week&&set.day===day&&set.exerciseId===id).length;
 // Preserve a ordem dos campos nos rascunhos antigos sem exibir a seção de esforço.
 return '<div hidden>'+effortFields+'</div><button class="secondary" data-product-set="'+index+'" type="button">Registrar série concluída'+(count?' ('+count+' salvas)':'')+'</button>';
}

export function renderWeek() {
  const shape = shapeForWorkout(week,day);
  const holiday=activeHolidayDay(data,week,day);
  function reference(name:string,reps:string,index:number){
    const date=shift(week,day);
    if(date<'2026-12-30'||record.savedAt||isCardioExercise(name)||!targetRepetitions(reps))return '';
    const reason=data.productV2?.plans[week]?.[day]?.[index]?.reason??'';
    if(/^(Dor ou inchaço|Semana de recuperação)/.test(reason))return '<p>'+escapeHTML(reason)+'</p>';
    const target=loadTarget(data,name,date);
    const advice=exerciseHistory(data,name,date,targetRepetitions(reps),Number(splitSetsReps(reps,true).sets));
    return '<p><strong>'+escapeHTML(target)+'</strong></p>'+
      (/^(Aumentar|Reduzir)/.test(advice)&&target.startsWith('Carga de referência:')?'<p class="footnote">'+escapeHTML(advice)+'</p>':'');
  }
  const planNote=holiday?.note ?? (week==='2026-12-14' && (day===1 || day===3) ? TRAINER_PROGRESSION : '');
  const guidance = shape ? shapeNutrition(shape) : undefined;
  const [name, defaultFocus] = DAYS[day];
  const specialFocus = ['','', 'Descanso · treino não realizado', 'Personal · musculação completa moderada', 'Pernas moderado + funcional 18h50', 'Superiores + core leve', 'Recuperação ativa · descanso se cansado'];
  const nextFocus = ['PUSH A · hipertrofia de peito e ombros','PULL A · costas e bíceps + corrida leve','Descanso','LEGS A · personal','PUSH + PULL B · hipertrofia; tiros opcionais','LEGS B + core · academia','Corrida confortável ou descanso'];
  const focus = week === '2026-11-02' && data.approvedPlanNov2026 ? (specialFocus[day] || defaultFocus) : week >= '2026-11-09' && data.pplPlanNov2026Applied ? nextFocus[day] : defaultFocus;
  const items=plan()[day];
  const record=(data.weeks[week]||{})[day]||{};
  const upperPattern=/supino|fly|crucifixo|desenvolvimento|elevação lateral|tríceps|bíceps|rosca|puxada|remada|face pull|peitoral|ombros/i;
  const lowerPattern=/agachamento|leg press|extensora|flexora|afundo|passada|glúteos|panturrilha|abdutora|adutora|stiff|terra romeno|posterior de coxa/i;
  const upperCount=items.filter(x=>upperPattern.test(x[0])).length;
  const lowerCount=items.filter(x=>lowerPattern.test(x[0])).length;
  const actualFocus=upperCount && lowerCount
    ? (upperCount>lowerCount*2 ? 'Superiores · treino combinado' : lowerCount>upperCount*2 ? 'Pernas · treino combinado' : 'Treino misto · superiores e inferiores')
    : upperCount ? 'Superiores · exercícios de braços, peito e costas'
    : lowerCount ? 'Pernas · exercícios de inferiores'
    : focus;
  const displayedFocus=week==='2026-12-14' && data.fitness50Dec14SplitApplied && !(data.weeks[week]||{})[day]?.savedAt ? FITNESS50_DEC14_LABELS[day] : week >= '2026-11-09' && data.personalFreeWeightsWeeks?.[week] && !(data.weeks[week]||{})[day]?.savedAt ? PERSONAL_FREE_WEIGHTS_LABELS[day] : week >= '2026-11-09' && data.pplLegsRestoredNov2026 && !(data.weeks[week]||{})[day]?.savedAt ? PPL_LABELS[day] : week >= '2026-11-09' ? actualFocus : focus;
  $('#content').innerHTML =
    '<section class="panel" data-focus-nav hidden><p data-focus-label></p><p data-focus-timer role="timer"></p><button class="secondary" data-focus-skip type="button" hidden>Pular descanso</button> <button class="secondary" data-focus-next type="button">Próximo exercício</button> <button class="secondary" data-focus-exit type="button">Sair da tela cheia</button></section>' +
    '<div class="days">' +
    DAYS.map(
      (d, i) =>
        '<button data-day="' +
        i +
        '" class="' +
        (day === i ? 'active' : '') +
        '">' +
        d[0].slice(0, 3) +
        '</button>'
    ).join('') +
    '</div><section class="panel workout-heading"><div class="eyebrow">SEMANA DE '+escapeHTML(week)+'</div><p><button type="button" class="secondary" id="prev-week">← Semana anterior</button> <button type="button" class="secondary" id="next-week">Próxima semana →</button></p><div class="eyebrow">' + escapeHTML(shift(week,day)) + ' · ' +
    name.toUpperCase() +
    '</div><h2>' +
    escapeHTML(shape?.title ?? holiday?.title ?? displayedFocus) +
    '</h2>'+(shape && guidance ? '<p>Shape 3D · '+escapeHTML(shape.location)+' · '+escapeHTML(shape.minutes)+'</p><p>'+escapeHTML(guidance.recovery)+'</p>' : '')+(planNote && !items.length ? '<p>'+escapeHTML(planNote)+'</p>' : '')+'<div class="workout-toolbar"><button class="secondary" data-go="corrida" type="button">Registrar corrida com foto e vídeo</button><button class="primary" data-focus-start type="button">Iniciar modo treino</button><button class="secondary" data-go="inicio">← Voltar ao início</button><button class="secondary" data-go="produto">Planejar semana</button><button class="secondary" data-go="biblioteca">＋ Exercício</button><button class="primary" data-go="atividade">＋ Atividade neste dia</button></div><div class="progress">' +
    items.filter((_, i) => record['done' + i]).length +
    ' de ' +
    items.length +
    ' exercícios concluídos</div></section><div id="exercise-list">' +
    items
      .map(
        ([n, reps, load], i) =>
          '<article class="exercise workout-exercise"><div class="exercise-step">EXERCÍCIO '+(i+1)+' DE '+items.length+'</div><label class="exercise-title"><input type="checkbox" data-done="' +
          i +
          '" ' +
          (record['done' + i] ? 'checked' : '') +
          '><span>' +
          escapeHTML(n) +
          '</span></label>' + (shape ? (shapeReferences.includes(n) ? '<p class="footnote"><strong>Referência Shape 3D</strong> · registre carga, repetições e RIR com o mesmo equipamento por quatro semanas.</p>' : '')+'<p class="footnote">Meta: '+escapeHTML(reps)+'</p>'+
            (isCardioExercise(n) ? '<p>'+escapeHTML(load)+'</p>' : '') : holiday ? '<p class="footnote">'+escapeHTML(reps+' · '+load)+'</p>' : '') + reference(n,reps,i) + restBetweenSets(n, /^\s*\d+\s*[×x]/i.test(String(record['reps'+i] ?? '')) ? record['reps'+i] : reps, load) + seriesButton(n,i,reps) +
          (/^https:\/\/www\.youtube\.com\/(?:watch\?v=|results\?search_query=)/.test(load)
            ? '<p><a href="' + escapeHTML(load) + '" target="_blank" rel="noopener noreferrer">Abrir videoaula ↗</a></p>'
            : '') +
          '<details class="workout-expand"><summary>Editar séries, carga e vídeos</summary>' + exerciseMetricFields(n,reps,load,i,record,!!holiday) + '<details><summary>▶ Demonstração e técnica</summary><p>Veja a execução e compare equipamento, postura e amplitude antes de treinar.</p><a target="_blank" rel="noopener noreferrer" href="https://musclewiki.com/exercises">Biblioteca MuscleWiki com vídeos ↗</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query='+encodeURIComponent(n+' execução correta exercício')+'">Buscar vídeo deste exercício ↗</a><p><small>Referências externas; confirme que o movimento corresponde ao aparelho utilizado.</small></p></details><div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=' +
          encodeURIComponent(n + ' exercício academia') +
          '">Imagens ↗</a><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' +
          encodeURIComponent(n + ' execução exercício') +
          '">Vídeos ↗</a><a target="_blank" rel="noopener" href="https://www.workout.cool/pt" title="Escolha o equipamento e o grupo muscular no Workout.cool para encontrar a demonstração">Workout.cool ↗</a></div></details></article>'
      )
      .join('') +
    '</div><section class="panel"><h3>Exercícios extras realizados</h3><p>Adicione exercícios feitos fora do planejamento. Você pode incluir quantos precisar.</p><div id="extra-list">' + (record.extras || []).map(x => extraExerciseHTML(x)).join('') + '</div><button type="button" class="secondary" id="add-extra">+ Adicionar exercício realizado</button></section><section class="panel"><label>Esforço percebido: <b id="effort-label">' +
    (record.effort || 5) +
    '/10</b><input id="effort" type="range" min="1" max="10" value="' +
    (record.effort || 5) +
    '"></label><label>Duração (minutos)<input id="duration" type="number" min="0" value="' +
    (record.duration ?? '') +
    '" placeholder="Ex.: 60"></label><label>Observações<textarea id="notes" placeholder="Sono, energia, recuperação e eventual dor: como se sentiu?">' +
    escapeHTML(record.notes || '') +
    '</textarea></label><div class="fields"><label>Modalidade realizada<select id="activity-type"><option>Musculação</option><option>Corrida</option><option>Funcional</option><option>Caminhada</option><option>Misto</option><option>Descanso</option></select></label><label>Distância (km, se houver)<input id="distance" type="number" min="0" step="0.01" value="' + escapeHTML(record.distance ?? '') + '" placeholder="Ex.: 5.29"></label></div><div class="workout-save"><button class="primary" id="save-workout" type="button">✓ Finalizar e salvar treino</button><div id="saved" role="status">' + (record.savedAt ? 'Treino de ' + escapeHTML(shift(week,day).split('-').reverse().join('/')) + ' salvo neste aparelho ✓' : '') + '</div></div></section>';
  $<HTMLSelectElement>('#activity-type').value = record.activityType || 'Musculação';
  if (day === 5)
    $('#content').insertAdjacentHTML(
      'beforeend',
      '<p class="footnote"><a href="https://www.instagram.com/reel/DcuANfFh1qO/" target="_blank" rel="noopener">Ver treino original de ombros ↗</a></p>'
    );
}

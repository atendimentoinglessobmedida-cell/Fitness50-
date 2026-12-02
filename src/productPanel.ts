import {draftAlternatives,historyByExercise,exerciseStats,normalizeExercise,numberInput,proposeWeek,shiftWeekDate,weeklyStreak,type CatalogExercise,type Evidence,type ProductData,type WeekPlan} from './productWeek';

interface Adapter {
 get:()=>ProductData;
 commit:(next:ProductData)=>boolean;
 source:()=>{week:string;plan:WeekPlan;index:number};
 evidence:(week:string)=>Record<string,Evidence>;
 catalog:()=>CatalogExercise[];
 recovery:(week:string)=>boolean;
 healthCount?:()=>number;
 canApprove:(week:string)=>boolean;
 close:()=>void;
 esc:(value:unknown)=>string;
}

export function productPanel(root:HTMLElement,app:Adapter) {
 const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
 const header='<section class="card panel"><h2>Plano semanal e evolução</h2><p>Prepare e revise o plano antes de aprovar. Respeite a recuperação e interrompa o exercício se houver dor ou piora do inchaço.</p><button class="button primary" data-product="prepare">Preparar próxima semana</button> <button class="button secondary" data-product="edit">Editar semana atual</button> <button class="button ghost" data-product="back">Voltar ao treino</button><p id="product-status" role="status"></p></section>';
 const source=app.source();
 let target=source.week,draft:WeekPlan|null=null,equipment='';
 const catalog=()=>[...app.catalog(),...app.get().custom];
 const esc=app.esc;
 const report=(message:string)=>{const el=root.querySelector('#product-status');if(el)el.textContent=message;};
 const approved=(message:string)=>{
  render();
  report(message);
  root.querySelector<HTMLButtonElement>('[data-product="prepare"]')?.focus();
 };
 function history(p:ProductData){
  const groups=historyByExercise(Object.values(p.series));
  const metric=(value:number|null|undefined)=>value==null?'—':esc(value);
  return groups.map(sets=>'<details><summary>'+esc(sets[0].name)+'</summary><ul>'+
   sets.map(set=>'<li>'+esc(set.week)+' · dia '+(set.day+1)+' · série '+set.number+
    ' · '+metric(set.load)+' kg · '+metric(set.reps)+' rep. · RPE '+metric(set.rpe)+' · RIR '+metric(set.rir)+'</li>').join('')+
   '</ul></details>').join('')||'<p>Nenhuma série registrada.</p>';
 }
 function alternatives(day:WeekPlan[number],row:WeekPlan[number][number],i:number,j:number){
  const options=draftAlternatives(row,day,catalog(),equipment);
  if(!options.length)return '';
  return '<label>Alternativa de '+esc(row.name)+'<select data-alternative>'+
   options.map(option=>'<option>'+esc(option.name)+'</option>').join('')+
   '</select></label><button type="button" class="button secondary" data-product="replace" data-day="'+i+'" data-row="'+j+'">Substituir no rascunho</button>';
 }
 function render(){
  const p=app.get();
  const summaries=exerciseStats(Object.values(p.series),catalog());
  const chart=(points:typeof summaries[number]['points'],metric:'load'|'volume')=>{
   const peak=Math.max(1,...points.map(point=>point[metric]));
   return points.map(point=>'<div><small>'+esc(point.week)+' · '+point[metric].toFixed(1)+' kg</small><progress aria-label="'+(metric==='load'?'Carga':'Volume')+' da semana" max="'+peak+'" value="'+point[metric]+'"></progress></div>').join('');
  };
  const volumes=new Map<string,[number,number]>();
  for(const exercise of summaries)for(const point of exercise.points){
   const group=volumes.get(exercise.group)??[0,0];
   if(point.week===source.week)group[0]+=point.volume;
   if(point.week===shiftWeekDate(source.week,-7))group[1]+=point.volume;
   volumes.set(exercise.group,group);
  }
  const daysDone=new Set(Object.values(p.series).filter(x=>x.week===source.week).map(x=>x.day)).size;
  const volume=[...volumes.values()].reduce((s,[now])=>s+now,0);
  const sessions=new Set(Object.values(p.series).map(entry=>entry.week+':'+entry.day)).size;
  const health=app.healthCount?.()??0;
  const level=1+Math.floor((sessions*10+health*5)/100);
  const badges=[sessions>0?'Primeira sessão':'',sessions>=4?'Quatro dias com registros':'',health>0?'Cuidado registrado':''].filter(Boolean);
  root.innerHTML=header+
   (draft?'<section class="card panel"><h3>Revisar semana de '+esc(target)+'</h3><p>Os ajustes ficam nesta tela até a aprovação.</p><label>Equipamento disponível (academia, casa ou viagem)<select id="product-equipment"><option value="">Escolha o equipamento</option>'+[...new Set(catalog().map(x=>x.equipment).filter(Boolean))].sort().map(item=>'<option '+(item===equipment?'selected':'')+'>'+esc(item)+'</option>').join('')+'</select></label><label>Exercício para adicionar<select id="product-candidate">'+catalog().map(x=>'<option>'+esc(x.name)+'</option>').join('')+'</select></label>'+
    '<label>Dia de destino<select id="product-day">'+days.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'</select></label><button class="button secondary" data-product="add">Adicionar exercício</button>'+
    draft.map((day,i)=>'<section class="card panel"><h4>'+days[i]+'</h4><button class="button secondary" data-product="duplicate" data-day="'+i+'">Copiar dia para o destino</button>'+
     (day.length?day.map((exercise,j)=>'<article class="history"><strong>'+esc(exercise.name)+'</strong><p>'+esc(exercise.reason??exercise.original[1]??'')+'</p><div class="fields">'+(['sets','reps','load'] as const).map((field,k)=>'<label>'+['Séries','Repetições','Carga (kg)'][k]+'<input type="number" min="'+(k===2?0:1)+'" step="'+(k===2?'0.01':'1')+'" data-metric="'+field+'" data-day="'+i+'" data-row="'+j+'" value="'+esc(exercise[field]??'')+'"></label>').join('')+'</div><button class="button secondary" data-product="up" data-day="'+i+'" data-row="'+j+'" '+(j===0?'disabled':'')+'>Subir</button> <button class="button secondary" data-product="move" data-day="'+i+'" data-row="'+j+'">Mover para o dia de destino</button> <button class="button ghost" data-product="remove" data-day="'+i+'" data-row="'+j+'">Remover da revisão</button>'+alternatives(day,exercise,i,j)+'</article>').join(''):'<p>Dia sem exercícios.</p>')+'</section>').join('')+
    '<button class="button primary" data-product="approve">Aprovar semana revisada</button></section>':'')+
   '<section class="card panel"><h3>Progresso registrado</h3><p>Os gráficos contam séries concluídas com carga e repetições conhecidas.</p>'+
   (summaries.length?summaries.map(x=>'<details><summary>'+esc(x.name)+' · '+esc(x.trend)+'</summary><p>Recorde de carga: '+x.max.toFixed(1)+' kg. '+(x.oneRM?'1RM estimado: '+x.oneRM.toFixed(1)+' kg. Estimativa para acompanhamento.':'')+'</p><h4>Carga por semana</h4>'+chart(x.points,'load')+'<h4>Volume por semana</h4>'+chart(x.points,'volume')+'</details>').join(''):'<p>Ainda não há séries com métricas suficientes para exibir.</p>')+
   '<h4>Volume por grupo muscular</h4>'+([...volumes.entries()].map(([group,[now,last]])=>'<p>'+esc(group)+' · '+now.toFixed(1)+' kg nesta semana · '+last.toFixed(1)+' kg na anterior</p>').join('')||'<p>Sem volume registrado.</p>')+'</section>'+
   '<section class="card panel"><h3>Histórico de esforço por exercício</h3>'+history(p)+'</section>'+
   '<section class="card panel"><h3>Metas no meu ritmo</h3><label><input type="checkbox" id="product-gamification" '+(p.gamification?'checked':'')+'> Mostrar motivação semanal</label>'+
   (p.gamification?'<p>Nível '+level+' · '+(badges.length?badges.join(' · '):'Comece no seu ritmo.')+'</p><p>'+daysDone+' de '+esc(p.workoutGoal??3)+' dias com séries registradas. Sequência: '+weeklyStreak(Object.values(p.series),source.week,p.workoutGoal??3,p.restWeeks)+' semana(s). Volume: '+volume.toFixed(1)+' kg'+(p.volumeGoal?' de '+p.volumeGoal+' kg.':'.')+'</p><label>Meta de dias<input id="product-goal" type="number" min="1" max="7" value="'+esc(p.workoutGoal??3)+'"></label><label>Meta de volume (kg, opcional)<input id="product-volume" type="number" min="0" value="'+esc(p.volumeGoal??'')+'"></label><button class="button secondary" data-product="goals">Salvar metas</button> <button class="button secondary" data-product="rest">'+(p.restWeeks.includes(source.week)?'Retirar marcação de descanso':'Marcar semana de descanso')+'</button>':'')+'</section>';
 }
 function dayDestination(){return Number(root.querySelector<HTMLSelectElement>('#product-day')?.value??0);}
 root.oninput=event=>{
  const input=event.target;
  if(!(input instanceof HTMLInputElement)||!draft)return;
  const key=input.dataset.metric;
  if(key!=='sets'&&key!=='reps'&&key!=='load')return;
  const exercise=draft[Number(input.dataset.day)]?.[Number(input.dataset.row)];
  if(exercise)exercise[key]=numberInput(input.value);
 };
 root.onchange=event=>{
  const input=event.target;
  if(input instanceof HTMLSelectElement&&input.id==='product-equipment'){
   equipment=input.value;
   render();
   root.querySelector<HTMLSelectElement>('#product-equipment')?.focus();
   return;
  }
  if(input instanceof HTMLInputElement&&input.id==='product-gamification'){
   if(app.commit({...app.get(),gamification:input.checked})) approved('Preferência salva.');
  }
 };
 root.onclick=event=>{
  const button=event.target instanceof Element?event.target.closest<HTMLButtonElement>('button[data-product]'):null;
  if(!button)return;
  const action=button.dataset.product;
  if(action==='back'){app.close();return;}
  if(action==='prepare'||action==='edit'){
   target=action==='prepare'?shiftWeekDate(source.week):source.week;
   if(!app.canApprove(target)){report('Esta semana já tem registros ou um plano aprovado. Escolha outra semana para preservar o histórico.');return;}
   draft=action==='prepare'?proposeWeek(source.plan,app.evidence(source.week),catalog(),source.index+2,app.recovery(target)):structuredClone(source.plan);
   render();root.querySelector<HTMLSelectElement>('#product-candidate')?.focus();return;
  }
  if(action==='rest'||action==='goals'){
   const p=app.get();
   const goal=numberInput(root.querySelector<HTMLInputElement>('#product-goal')?.value);
   if(action==='goals'&&(!goal||!Number.isInteger(goal)||goal>7)){report('Escolha entre 1 e 7 dias.');return;}
   const restWeeks= p.restWeeks.includes(source.week)?p.restWeeks.filter(x=>x!==source.week):[...p.restWeeks,source.week];
   const next=action==='rest'?{...p,restWeeks}:{...p,workoutGoal:goal!,volumeGoal:numberInput(root.querySelector<HTMLInputElement>('#product-volume')?.value)??undefined};
   if(app.commit(next))approved('Preferência salva.');
   return;
  }
  if(!draft)return;
  const n=Number(button.dataset.day),i=Number(button.dataset.row),destination=dayDestination();
  if(action==='add'){
   const name=root.querySelector<HTMLSelectElement>('#product-candidate')?.value;
   const exercise=catalog().find(x=>x.name===name);
   if(!exercise)return;
   if(draft[destination].some(x=>normalizeExercise(x.name)===normalizeExercise(exercise.name))){report('Esse exercício já está no dia escolhido.');return;}
   draft[destination].push({...exercise,id:crypto.randomUUID(),sets:3,reps:12,load:null,original:[exercise.name,'3×12']});
  }
  if(action==='replace'){
   event.stopPropagation();
   const day=draft[n], row=day?.[i];
   if(!row)return;
   const name=button.closest('article')?.querySelector<HTMLSelectElement>('[data-alternative]')?.value;
   const alternative=draftAlternatives(row,day,catalog(),equipment).find(item=>item.name===name);
   if(!alternative)return;
   day[i]={...row,...alternative,id:crypto.randomUUID(),load:null,original:[alternative.name,row.sets+'×'+row.reps],
    reason:'Alternativa selecionada para o equipamento informado. Revise séries, repetições e carga antes de aprovar.'};
   render();
   report('Alternativa aplicada apenas ao rascunho.');
   return;
  }
  if(action==='remove')draft[n].splice(i,1);
  if(action==='up'&&i>0)[draft[n][i-1],draft[n][i]]=[draft[n][i],draft[n][i-1]];
  if(action==='move'&&destination!==n){
   if(draft[destination].some(x=>normalizeExercise(x.name)===normalizeExercise(draft![n][i].name))){report('Esse exercício já está no dia escolhido.');return;}
   draft[destination].push(...draft[n].splice(i,1));
  }
  if(action==='duplicate'&&destination!==n){
   const known=new Set(draft[destination].map(x=>normalizeExercise(x.name)));
   draft[destination].push(...structuredClone(draft[n]).filter(x=>!known.has(normalizeExercise(x.name))).map(x=>({...x,id:crypto.randomUUID()})));
  }
  if(action==='approve'){
   if(!app.canApprove(target)){report('A semana mudou durante a revisão. O histórico foi preservado.');return;}
   if([...root.querySelectorAll<HTMLInputElement>('input[data-metric]')].some(x=>!x.checkValidity())){
    report('Confira séries, repetições e cargas antes de aprovar.');return;
   }
   const p=app.get();
   const previous=p.plans[target];
   const retired=previous ? {...p.planHistory,[target]:[...(p.planHistory?.[target]??[]),previous]} : p.planHistory;
   if(app.commit({...p,planHistory:retired,plans:{...p.plans,[target]:draft}})){draft=null;approved('Semana aprovada e salva neste aparelho.');}
   return;
  }
  render();
 };
 render();
}

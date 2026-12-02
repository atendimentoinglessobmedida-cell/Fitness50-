import {validEffort} from './effortInput.ts';
/// <reference types="vite/client" />
import {collectHistory} from './historySync.ts';
import {syncHistory,type HistoryAdapter} from './historyTransport.ts';
import type {DoneSet,ProductData,WeekPlan} from './productWeek';

export type CloudEvent =
 | {device:string; kind:'series'; key:string; payload:DoneSet}
 | {device:string; kind:'plan'; key:string; payload:WeekPlan};
interface WireReply {cursor:number; events:CloudEvent[]; more:boolean}
interface Meta {code:string;device:string;cursor:number;sent:string[];history?:boolean}
type State = ProductData & {cloudConflicts?: CloudEvent[]};
export interface CloudOptions {
 namespace:'anafitness'|'fitness50'; key:string; get:()=>State; write:(next:State)=>boolean;
 canApplyPlan:(date:string)=>boolean; history?:HistoryAdapter;
}

function validDate(key:string) { return /^\d{4}-\d{2}-\d{2}$/.test(key); }
export function validEvent(event:CloudEvent) {
 if(!event||typeof event.key!=='string'||['__proto__','constructor','prototype'].includes(event.key)||typeof event.device!=='string'||!event.payload)return false;
 if(event.kind==='series'){
  const s=event.payload;
  return s.id===event.key&&typeof s.name==='string'&&typeof s.exerciseId==='string'&&s.exerciseId.length>0&&typeof s.week==='string'&&validDate(s.week)&&typeof s.at==='string'&&
   Number.isInteger(s.day)&&s.day>=0&&s.day<7&&Number.isInteger(s.number)&&s.number>=1&&
   (s.rpe===undefined||validEffort(s.rpe))&&(s.rir===undefined||validEffort(s.rir))&&
   (s.load===null||(Number.isFinite(s.load)&&s.load>=0))&&(s.reps===null||(Number.isFinite(s.reps)&&s.reps>=0));
 }
 return event.kind==='plan'&&validDate(event.key)&&Array.isArray(event.payload)&&event.payload.length===7&&event.payload.every(day=>
  Array.isArray(day)&&day.every(row=>row&&typeof row.name==='string'&&typeof row.id==='string'&&typeof row.muscle==='string'&&typeof row.equipment==='string'&&
   (row.reason===undefined||typeof row.reason==='string')&&
   (row.video===undefined||typeof row.video==='string')&&Array.isArray(row.original)&&row.original.every(value=>typeof value==='string')&&
   [row.load,row.sets,row.reps].every(value=>value===null||(Number.isFinite(value)&&value>=0))));
}

// PostgreSQL JSONB can reorder object keys. Compare their data, independent of property order.
function canonical(value:unknown):string {
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b))
  .map(([key,value])=>JSON.stringify(key)+':'+canonical(value)).join(',')+'}';
 return JSON.stringify(value)??'null';
}
function signature(e:CloudEvent) {return canonical([e.kind,e.key,e.payload]);}

export function mergeCloudRecords(local:State,events:CloudEvent[],canApplyPlan:(date:string)=>boolean):State {
 const next={...local,series:{...local.series},plans:{...local.plans},cloudConflicts:[...(local.cloudConflicts??[])]};
 for(const event of events){
  if(!validEvent(event))throw new Error('Registro da nuvem incompatível.');
  const previous=event.kind==='series'?next.series[event.key]:next.plans[event.key];
  if(previous&&canonical(previous)===canonical(event.payload))continue;
  if(previous||(event.kind==='plan'&&!canApplyPlan(event.key))){
   if(!next.cloudConflicts.some(item=>signature(item)===signature(event)))next.cloudConflicts.push(event);
  } else if(event.kind==='series')next.series[event.key]=event.payload;
  else next.plans[event.key]=event.payload;
 }
 return next;
}

const SUPABASE_URL=(import.meta.env?.VITE_SUPABASE_URL as string|undefined)?.replace(/\/$/,'');
const SUPABASE_KEY=import.meta.env?.VITE_SUPABASE_ANON_KEY as string|undefined;

export function createProductCloud(options:CloudOptions) {
 const key=options.key+'-sync-product-v2';
 let busy=false,section:HTMLElement|null=null,message='';
 function read():Meta|null {
  try{
   const m=JSON.parse(localStorage.getItem(key)??'null');
   return m&&/^[A-Z2-9]{32}$/.test(m.code)&&typeof m.device==='string'&&Number.isSafeInteger(m.cursor)&&m.cursor>=0&&Array.isArray(m.sent)?m:null;
  }catch{return null;}
 }
 function updateStatus() {
  if(!section?.isConnected)return;
  section.querySelector<HTMLElement>('[data-cloud-status]')!.textContent=message;
  const list=section.querySelector<HTMLElement>('[data-cloud-conflicts]')!;
  const conflicts=options.get().cloudConflicts??[];
  list.replaceChildren();
  const historic=options.history?.get().historyConflicts;
  if(Array.isArray(historic)&&historic.length){
   const note=document.createElement('p');
   note.textContent=historic.length+' versão(ões) de registros históricos preservadas para conferência.';
   list.append(note);
   for(const item of historic){
    const group=document.createElement('details'),title=document.createElement('summary'),detail=document.createElement('pre');
    title.textContent='Outra versão de '+(item.payload?.group??'registro')+(item.payload?.at?' · '+item.payload.at:'');
    detail.textContent=JSON.stringify(item.payload?.value,null,2);
    group.append(title,detail);list.append(group);
   }
  }
  if(!conflicts.length)return;
  const text=document.createElement('p');
  text.textContent=conflicts.length+' versão(ões) divergente(s) preservada(s). Mantivemos os registros ativos.';
  list.append(text);
  for(const conflict of conflicts){
   const line=document.createElement('p');
   if(conflict.kind==='series'){
    const active=options.get().series[conflict.key];
    const describe=(item:DoneSet)=>item.reps+' repetições e '+item.load+' kg';
    line.textContent='Série '+conflict.payload.number+' · '+conflict.payload.name+' · aparelho atual: '+
     (active?describe(active):'sem registro ativo')+' · outra cópia: '+describe(conflict.payload)+' ('+conflict.payload.at+').';
   } else {
    const active=options.get().plans[conflict.key];
    line.textContent='Plano de '+conflict.key+' · aparelho atual: '+(active?.flat().map(row=>row.name).join(', ')||'sem plano aprovado')+
      ' · outra cópia: '+(conflict.payload.flat().map(row=>row.name).join(', ')||'sem exercícios')+'.';
   }
   list.append(line);
  }
 }
 async function request<T>(rpc:string,body:unknown):Promise<T>{
  const response=await fetch(SUPABASE_URL+'/rest/v1/rpc/'+rpc,{
   method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY!,
    ...(SUPABASE_KEY!.split('.').length===3?{Authorization:'Bearer '+SUPABASE_KEY}:{})},
   body:JSON.stringify(body),signal:AbortSignal.timeout(12000),cache:'no-store',
  });
  if(!response.ok)throw new Error('Serviço ainda não disponível ou configuração inválida.');
  return response.json();
 }
 async function sync() {
  if(!SUPABASE_URL||!SUPABASE_KEY||busy)return;
  const meta=read();
  if(!meta)return;
  if(!navigator.onLine){message='Salvo no aparelho. Aguardando conexão.';updateStatus();return;}
  busy=true;message='Sincronizando séries e planos…';updateStatus();
  try {
   const state=options.get();
   const records:CloudEvent[]=[
    ...Object.entries(state.series).map(([key,payload])=>({device:meta.device,kind:'series' as const,key,payload})),
    ...Object.entries(state.plans).map(([key,payload])=>({device:meta.device,kind:'plan' as const,key,payload})),
    ...Object.entries(state.planHistory??{}).flatMap(([key,versions])=>versions.map(payload=>({device:meta.device,kind:'plan' as const,key,payload}))),
   ];
   const hashes=await Promise.all(records.map(async event=>[event,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(signature(event)))))
    .map(n=>n.toString(16).padStart(2,'0')).join('')] as const));
   const sent=new Set(meta.sent);
   const outgoing=hashes.filter(([,hash])=>!sent.has(hash)).slice(0,30);
   const reply=await request<WireReply>('fitness_product_exchange',{
    p_namespace:options.namespace,p_code:meta.code,p_events:outgoing.map(([record])=>record),p_after:meta.cursor,
   });
   if(!reply||!Number.isSafeInteger(reply.cursor)||reply.cursor<meta.cursor||!Array.isArray(reply.events))throw new Error('Resposta inválida.');
   if(read()?.code!==meta.code)return;
   const latest=options.get(),next=mergeCloudRecords(latest,reply.events,options.canApplyPlan);
   if(canonical(next)!==canonical(latest)&&!options.write(next))throw new Error('Falha ao gravar as cópias recebidas.');
   const received=new Set(reply.events.map(signature));
   const acknowledged=[...outgoing.map(([,hash])=>hash),...hashes.filter(([event])=>received.has(signature(event))).map(([,hash])=>hash)];
   localStorage.setItem(key,JSON.stringify({...meta,history:read()?.history===true,cursor:reply.cursor,sent:[...new Set([...meta.sent,...acknowledged])]}));
   const historical=meta.history&&options.history?await syncHistory(options.history,key+'-historic',meta.device,
    (events,cursor)=>request('fitness_history_exchange',{p_namespace:options.namespace,p_code:meta.code,p_events:events,p_after:cursor}),
    ()=>read()?.code===meta.code&&read()?.history===true):false;
   message=historical||reply.more||outgoing.length===30?'Salvo no aparelho. Ainda há registros na fila.':'Sincronizado.';
  } catch(error) {
   message='Falhou. Dados mantidos no aparelho. '+(error instanceof Error?error.message:'');
  } finally{busy=false;updateStatus();}
 }
 function mount(target:HTMLElement) {
  section=target;
  if(!SUPABASE_URL||!SUPABASE_KEY){
   section.innerHTML='<h2>Nuvem dos seus registros</h2><p>Armazenamento local ativo. A nuvem precisa ser configurada neste endereço.</p>';return;
  }
  section.innerHTML='<h2>Nuvem dos seus registros</h2><p>Use o mesmo código secreto em seus aparelhos. Alterações divergentes ficam guardadas para conferência.</p><form><label>Código de 32 caracteres<input name="code" type="password" autocomplete="off"></label><button type="submit" class="button primary">Conectar código</button> <button type="button" data-cloud-new class="button secondary">Gerar código</button> <button type="button" data-cloud-show class="button secondary">Mostrar meu código</button> <button type="button" data-cloud-sync class="button secondary">Sincronizar agora</button></form><p data-history-count></p><button type="button" data-cloud-history class="button secondary">Revisar e sincronizar histórico</button><p data-cloud-status role="status"></p><div data-cloud-conflicts></div>';
  const form=section.querySelector('form')!;
  const input=form.elements.namedItem('code') as HTMLInputElement;
  section.querySelector('[data-cloud-new]')!.addEventListener('click',()=>{
   const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
   input.type='text';
   input.value=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>alphabet[n&31]).join('');
   input.focus();input.select();
  });
  section.querySelector('[data-cloud-show]')!.addEventListener('click',()=>{
   const current=read();
   if(!current){message='Nenhum código vinculado neste aparelho.';updateStatus();return;}
   input.type=input.type==='text'?'password':'text';
   input.value=input.type==='text'?current.code:'';
   if(input.type==='text'){input.focus();input.select();}
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const code=input.value.toUpperCase().replace(/[\s-]/g,'');
   if(!/^[A-Z2-9]{32}$/.test(code)){message='Informe um código válido de 32 caracteres.';updateStatus();return;}
   const prior=read();
   if(prior&&prior.code!==code){message='Este aparelho já está vinculado a outro código. Os dados existentes foram preservados.';updateStatus();return;}
   try{if(!prior)localStorage.setItem(key,JSON.stringify({code,device:crypto.randomUUID(),cursor:0,sent:[]}));}
   catch{message='Não foi possível salvar o código no aparelho.';updateStatus();return;}
   input.value='';input.type='password';void sync();
  });
  section.querySelector('[data-cloud-history]')!.addEventListener('click',async()=>{
   const history=options.history,meta=read();
   if(!history||!meta){message='Conecte o código antes de sincronizar o histórico.';updateStatus();return;}
   if(meta.history){void sync();return;}
   try{
    const records=await collectHistory(history.get(),history.rules,meta.device);
    const label=section?.querySelector<HTMLElement>('[data-history-count]');
    if(!label)return;
    label.textContent=records.length+' registros locais identificados, incluindo histórico de treino, corrida, medidas e saúde quando disponíveis.';
    if(section?.querySelector('[data-confirm-history]'))return;
    const confirm=document.createElement('button');
    confirm.type='button';confirm.className='button primary';confirm.dataset.confirmHistory='1';
    confirm.textContent='Confirmar sincronização do histórico';
    label.after(confirm);
    confirm.onclick=()=>{
     const current=read();
     if(current?.code!==meta.code)return;
     try{localStorage.setItem(key,JSON.stringify({...current,history:true}));}
     catch{message='Não foi possível gravar a autorização neste aparelho.';updateStatus();return;}
     confirm.remove();void sync();
    };
   }catch{message='Não foi possível preparar o histórico.';updateStatus();}
  });
  section.querySelector('[data-cloud-sync]')!.addEventListener('click',()=>void sync());
  message=message||(read()?'Cadastro ativo neste aparelho.':'Salvo no aparelho. Conecte um código para sincronizar.');
  updateStatus();void sync();
 }
 window.addEventListener('online',()=>void sync());
 window.setInterval(()=>{if(!document.hidden)void sync();},5000);
 return {mount};
}

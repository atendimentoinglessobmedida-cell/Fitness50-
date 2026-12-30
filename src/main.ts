import {attach,launch,type Line} from './trainingKit';
import {readSetEffort} from './effortInput';
import {VIDEO_BACK_ARMS_DEC19_ROWS,prioritizeLateral,threeSets,shapeContext} from './shape3d';
import {bindWorkoutFocus,startExerciseRest,stopWorkoutFocus} from './workoutFocus';
import {preserveDailyBackup} from './backupStorage';
import {renderProduct,canEditProductWeek,initProductCloud} from './productView';
import {commitProduct,productData} from './productStorage';
import {makeRow,normalizeExercise,numberInput,isPersonalRecord} from './productWeek';
import {treadmillNotes} from './treadmillForm';
import {completeRunMetrics} from './runMetrics.ts';
import {ask,notify} from './feedback';
import { renderActivity, renderBackup, renderHome, renderMore } from './views/inicio';
import { extraExerciseHTML, renderPlanning, renderWeek } from './views/semana';
import { libraryCatalog, libraryNormalize, renderLibrary } from './views/biblioteca';
import { renderGuides, renderHub } from './views/videos';
import { renderHistory, renderProgress, rewards50, shapeWeeklyReport } from './views/evolucao';
import { renderNutrition } from './views/alimentacao';
import { renderHealth, renderHealthTracking } from './views/saude';
import { renderAgenda, renderIdeas } from './views/agenda';
import type {FitnessState,WeekRecord,WorkoutPlan} from './model';
import './styles.css';
import { downloadBackup, restoreBackup, serializeBackup } from './backup';
import {applyRecordedWeekToPlan,recordedLoadNumber} from './recordedPlan';
import {buildSundayArmRun} from './sundayArmRun';
import {FITNESS50_DEC14_PLAN} from './planDec14';
import {activeHolidayDay, holidayAppliedKey, pendingHolidayDays} from './holidayPlan';

export const DAYS: [string,string,WorkoutPlan[number]][] = [
  [
    'Segunda',
    'Inferiores + core',
    [
      ['Bicicleta', '8 min', 'nível 2'],
      ['Abdutora', '2×15 + 1×10', '60 kg'],
      ['Flexora sentada', '3×10', '40 kg'],
      ['Extensora', '3×12', '55 kg'],
      ['Adutora', '3×15', '60 kg'],
      ['Panturrilha', '3×15', '35 kg'],
      ['Flexora deitada', '3×12', '45 kg'],
      ['Leg press', '3×12', '40 kg/lado + máquina'],
      ['Prancha', '3×60 s', 'peso corporal'],
      ['Abdominal invertido', '3×10', 'peso corporal'],
      ['Abdominal curto', '3×15', 'peso corporal'],
    ],
  ],
  [
    'Terça',
    'Personal · superiores',
    [
      ['Supino halteres', '3×10–12', ''],
      ['Crucifixo halteres', '3×12', ''],
      ['Tríceps francês', '3×12', ''],
      ['Coice tríceps', '3×12', ''],
      ['Desenvolvimento ombros', '2×10', ''],
      ['Remada unilateral', '3×12', ''],
      ['Elevação lateral', '2×12', ''],
      ['Rosca direta', '3×10–12', ''],
    ],
  ],
  [
    'Quarta',
    'Recuperação',
    [
      [
        'Caminhada 5 min + trote 15–20 min + caminhada 5 min',
        '25–30 min',
        '6 / 8–8,5 / 5–6 km/h',
      ],
      ['Bird dog', '2×8/lado', ''],
      ['Prancha lateral', '2×20 s/lado', ''],
    ],
  ],
  [
    'Quinta',
    'Personal · completo',
    [
      ['Agachamento', '3×10', ''],
      ['Posterior de coxa', '2×12', ''],
      ['Supino ou flexão', '3×10–12', ''],
      ['Remada', '3×12', ''],
      ['Desenvolvimento ombros', '2×10', ''],
      ['Rosca bíceps', '2×12', ''],
      ['Tríceps', '2×12', ''],
    ],
  ],
  [
    'Sexta',
    'Core + corrida',
    [
      [
        'Caminhada 5 + corrida 25 + caminhada 5',
        '35 min',
        '6 / 9–9,5 / 5–6 km/h',
      ],
      ['Pallof press', '2×10/lado', ''],
      ['Abdominal reverso', '2×12', ''],
    ],
  ],
  [
    'Sábado',
    'Superiores + ombros',
    [
      ['Supino máquina', '2×12', '40 kg'],
      ['Peitoral dorsal (confirmar)', '2×12–15', '40 kg'],
      ['Tríceps polia', '2×12–15', '31 kg'],
      ['Coice tríceps polia', '2×10/lado', 'até 20 kg'],
      ['Desenvolvimento halteres · Reel', '2×8–10', ''],
      ['Elevação lateral unilateral polia · Reel', '2×12–15/lado', ''],
      ['Crucifixo inverso polia · Reel', '2×12–15/lado', ''],
      ['Puxada alta', '2×12', '38 kg + barra'],
      ['Remada sentada', '2×12', '25 kg'],
      ['Rosca direta', '2×10', 'até 12 kg'],
      ['Rosca Scott', '2×12', '27 kg'],
      ['Abdominal nas paralelas', '2×12', 'peso corporal'],
    ],
  ],
  [
    'Domingo',
    'Core + intervalado',
    [
      [
        'Esteira: 5 cam + 8 corrida + 2 cam + 8 corrida + 2 cam + 8 corrida + 5 cam',
        '38 min',
        '6 / 9 / 6 / 10 / 6 / 10–11 / 5–6 km/h',
      ],
      ['Bird dog', '2×10/lado', 'opcional'],
      ['Prancha lateral', '2×20–30 s/lado', 'opcional'],
    ],
  ],
];
export const KEY = 'fitness50-v1';
export let storageReadable = true;
let libraryFromWorkout = false;
const stored = () => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Formato local inválido');
    return value;
  } catch {
    storageReadable = false;
    return {};
  }
};
export const data = stored() as FitnessState;
export const save = (next:FitnessState=data) => {
 if(!storageReadable){notify('O armazenamento original está inacessível. Nenhum dado foi substituído.');return false;}
 try {preserveDailyBackup(localStorage,KEY,iso(new Date()));}
 catch {console.warn('Não foi possível criar a cópia diária.');}
 try {localStorage.setItem(KEY,JSON.stringify(next));return true;}
 catch {notify('Falha ao salvar. Exporte seus dados.');return false;}
};
try{const original=localStorage.getItem(KEY);if(original&&!localStorage.getItem('fitness50-backup-20261121'))localStorage.setItem('fitness50-backup-20261121',original);}catch(e){console.warn(e)}
export const DRAFT_KEY='fitness50-draft-v3';export let dirty=false;
export function draftFields() {
  return [
    ...document.querySelectorAll<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>('#content input:not([data-set-rir]),#content textarea,#content select'),
    ...document.querySelectorAll<HTMLInputElement>('#content [data-set-rir]'),
  ];
}
const draftId = () => week + ':' + day;
const draftKey = () => DRAFT_KEY + ':' + draftId();
function keepDraft() {
  if(tab!=='semana'||!document.querySelector('#exercise-list')) return;
  const fields = Array.from(draftFields(),el=>({
    value: el instanceof HTMLInputElement && !el.value.trim() ? originalMetrics.get(el) ?? el.value : el.value,
    checked: el instanceof HTMLInputElement && el.checked,
  }));
  const extraCount = document.querySelectorAll('#extra-list .extra-exercise').length;
  try {
    localStorage.setItem(draftKey(),JSON.stringify({id:draftId(),fields,extraCount,shape:!!shapeForWorkout(week,day),lateralFirst:shapeForWorkout(week,day)?.lateralFirst === true}));
    dirty=true;
  } catch(e) { console.warn(e); }
}
function restoreDraft() {
  dirty=false;
  try {
    const d = JSON.parse(localStorage.getItem(draftKey()) ?? localStorage.getItem(DRAFT_KEY) ?? 'null');
    if (!d || d.id!==draftId() || !Array.isArray(d.fields)) return;
    const container = document.getElementById('extra-list');
    if (container && Number.isSafeInteger(d.extraCount) && d.extraCount >= 0 && d.extraCount <= d.fields.length) {
      container.innerHTML = Array.from({length:d.extraCount},()=>extraExerciseHTML()).join('');
    }
    draftFields().forEach((el,i)=>{
      if (!d.fields[i]) return;
      if (el instanceof HTMLInputElement && el.type==='checkbox') el.checked=d.fields[i].checked;
      else el.value=d.fields[i].value;
    });
    dirty=true;
  } catch(e) { console.warn(e); }
}
function clearSavedDraft() {
  try {
    localStorage.removeItem(draftKey());
    const legacy = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
    if (legacy?.id===draftId()) localStorage.removeItem(DRAFT_KEY);
  } catch (e) { console.warn(e); }
}
function go(next:string){if(tab==='semana'&&dirty)keepDraft();if(tab!==next)navigationHistory.push(tab);tab=next;render();window.scrollTo(0,0)}
window.addEventListener('pagehide',()=>{if(tab==='semana'&&dirty)keepDraft()});
export const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error('Elemento ausente: ' + selector);
  return element;
};
export const escapeHTML = (s:unknown) =>
  String(s).replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c as '&'|'<'|'>'|'"'|"'"
      ]
  );
export const iso=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const shift=(s:string,n:number)=>{const [y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n));};
export const monday=(d:Date)=>{const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x);};
export let week=monday(new Date());
data.weeks ||= {};data.weekPlans ||= {};
if(!data.legacyMigrated){const old:Record<number,WeekRecord>={};for(let i=0;i<7;i++)if(data['day'+i]?.savedAt)old[i]=JSON.parse(JSON.stringify(data['day'+i]));if(Object.keys(old).length)data.weeks['2026-11-02']={...data.weeks['2026-11-02'],...old};data.legacyMigrated=true;save();}
data.progression ||= {sessions:0,minutes:0,distanceKm:0,byExercise:{},consolidated:[]};
export function consolidate(w:string){
 if(data.progression.consolidated.includes(w))return;
 const rs=data.weeks[w]||{},p=data.weekPlans[w]||DAYS.map(d=>d[2]);
 for(const [key,r] of Object.entries(rs)){
  if(!r?.savedAt)continue;
  data.progression.sessions++;
  data.progression.minutes+=Number(r.duration)||0;
  data.progression.distanceKm+=Number(r.distance)||0;
  const done=(p[Number(key)]||[]).map(([name,reps,load],i)=>({name,reps:r['reps'+i]??reps,load:r['load'+i]??load,done:r['done'+i]})).filter(x=>x.done);
  for(const x of [...done,...(r.extras||[])])if(x.name)data.progression.byExercise[x.name]={reps:x.reps||'',load:x.load||'',date:shift(w,Number(key))};
 }
 data.progression.consolidated.push(w);
}
export const today=monday(new Date()),past=Object.keys(data.weeks).filter(w=>w<today).sort();
for(const w of past)consolidate(w);
if(past.length&&!data.weekPlans[today]){
 const last=past[past.length-1],base=data.weekPlans[last]||DAYS.map(d=>d[2]);
 data.weekPlans[today]=base.map(d=>d.map(x=>{const v=data.progression.byExercise[x[0]];return [x[0],v?.reps||x[1],v?.load||x[2]];}));
}
// Keep complete past sessions and their original plans for longitudinal analysis.
// Only the selected week changes; historical data and future plans remain intact.
data.proposals ||= {};
week=today;save();
// One-time approved adjustment for 04–08 November 2026. Preserve recorded sessions.
if (week === '2026-11-02' && !data.approvedPlanNov2026) {
  const adjusted = (data.weekPlans[week] || DAYS.map(d => d[2])).map(d => d.map(x => [...x]));
  adjusted[2] = [
    ['Mobilidade e aquecimento', '6 min', 'leve'],
    ['Agachamento leve', '3×12', 'carga leve'],
    ['Ponte de glúteos', '3×15', 'peso corporal'],
    ['Remada com halteres', '3×12', 'leve a moderada'],
    ['Prancha abdominal', '3×30 s', 'peso corporal'],
    ['Bird dog', '3×10/lado', 'peso corporal'],
    ['Alongamento e mobilidade', '5 min', 'leve'],
  ];
  adjusted[3] = DAYS[3][2].map(x => [...x]);
  adjusted[4] = [['Descanso — compromissos pessoais', 'Sem treino', '']];
  adjusted[5] = [
    ['Supino máquina', '2×12', 'carga confortável'],
    ['Puxada alta', '2×12', 'carga confortável'],
    ['Remada sentada', '2×12', 'carga confortável'],
    ['Elevação lateral', '2×12', 'leve'],
    ['Rosca bíceps', '2×12', 'moderada'],
    ['Tríceps polia', '2×12', 'moderada'],
    ['Corrida confortável', '20–25 min', 'sem tiros'],
  ];
  adjusted[6] = [
    ['Corrida contínua leve', '30–35 min', 'ritmo de conversa'],
    ['Prancha abdominal', '3×30 s', 'peso corporal'],
    ['Bird dog', '2×10/lado', 'peso corporal'],
    ['Prancha lateral', '2×20–30 s/lado', 'peso corporal'],
  ];
  data.weekPlans[week] = adjusted;
  data.approvedPlanNov2026 = true;
  save();
}
// Approved redistribution after missing Wednesday 04/11; only this week.
if (week === '2026-11-02' && !data.redistributedNov4) {
  const revised = (data.weekPlans[week] || DAYS.map(d => d[2])).map(d => d.map(x => [...x]));
  revised[2] = [['Descanso — treino não realizado', 'Sem treino', '']];
  revised[5].push(['Ponte de glúteos', '2×15', 'peso corporal'], ['Mobilidade', '5 min', 'leve']);
  revised[6].push(['Agachamento leve', '2×12', 'peso corporal; opcional se pernas cansadas']);
  data.weekPlans[week] = revised;
  data.redistributedNov4 = true;
  save();
}
// Friday became available again: update only 06–08 Nov, retaining saved workouts.
if (week === '2026-11-02' && !data.fridayFunctionalNov6) {
  const revised = (data.weekPlans[week] || DAYS.map(d => d[2])).map(d => d.map(x => [...x]));
  revised[4] = [
    ['Bicicleta leve', '5 min', 'leve'],
    ['Leg press', '2×12', 'moderada'],
    ['Flexora sentada', '2×12', '30–40 kg, ajustar'],
    ['Extensora', '2×12', '40–50 kg, ajustar'],
    ['Panturrilha', '2×15', '25–35 kg, ajustar'],
    ['Aula de funcional — 18h50', '30 min (confirmar duração)', 'adaptar intensidade'],
  ];
  revised[5] = [
    ['Supino máquina', '2×12', 'carga confortável'],
    ['Puxada alta', '2×12', 'carga confortável'],
    ['Remada sentada', '2×12', 'carga confortável'],
    ['Elevação lateral', '2×12', 'leve'],
    ['Rosca bíceps', '2×12', 'moderada'],
    ['Tríceps polia', '2×12', 'moderada'],
    ['Abdominal máquina', '2×15', 'carga confortável'],
  ];
  revised[6] = [
    ['Corrida contínua confortável', '30–35 min', '8,5–9,5 km/h se confortável; sem tiros'],
    ['Prancha abdominal', '3×30 s', 'peso corporal'],
    ['Abdominal invertido', '2×12', 'peso corporal'],
  ];
  data.weekPlans[week] = revised;
  data.fridayFunctionalNov6 = true;
  save();
}
// Approved recovery-focused plan for 08 Nov and the following week.
// Never replace an existing completed session or a user-edited plan.
if (!data.fitnessPlanNov9Prepared) {
  const w0='2026-11-02', w1='2026-11-09';
  if (data.weekPlans[w0] && !(data.weeks[w0]||{})[6]?.savedAt) {
    data.weekPlans[w0][6] = [
      ['Caminhada ou trote muito leve','20–25 min','ritmo de conversa; sem tiros; descanso se cansado'],
      ['Prancha abdominal','2×30 s','opcional; peso corporal'],
      ['Abdominal invertido','2×10','opcional; peso corporal'],
      ['Mobilidade e alongamento leve','5 min','leve']
    ];
  }
  if (!data.weekPlans[w1]) data.weekPlans[w1] = [
    [
      ['Caminhada e aquecimento','5 min','leve'],
      ['Corrida leve','20–25 min','ritmo de conversa, sem tiros'],
      ['Prancha abdominal','2×30–45 s','peso corporal'],
      ['Abdominal invertido','2×12','peso corporal']
    ],
    [
      ['Agachamento com personal','3×10','carga orientada pelo personal'],
      ['Supino com halteres','3×10–12','carga confortável'],
      ['Remada unilateral','3×12','até 18 kg por lado se técnica boa'],
      ['Posterior de coxa','2×12','moderada'],
      ['Elevação lateral','2×12','até 8 kg por lado'],
      ['Tríceps','2×12','moderada'],
      ['Rosca bíceps','2×12','moderada']
    ],
    [['Descanso e recuperação','Sem treino','caminhada leve opcional']],
    [
      ['Agachamento sumô','2×12','até 24 kg se confortável'],
      ['Stiff','2×12','até 26 kg se técnica boa'],
      ['Puxada alta','3×12','até 32 kg se confortável'],
      ['Supino ou flexão','3×10–12','moderada'],
      ['Desenvolvimento ombros','2×10','leve a moderada'],
      ['Remada','2×12','moderada'],
      ['Core leve','2×12','peso corporal']
    ],
    [
      ['Bicicleta leve','5–8 min','aquecimento'],
      ['Leg press','2×12','até 40 kg conforme máquina'],
      ['Flexora sentada','2×12','até 32 kg'],
      ['Extensora','2×12','até 45 kg'],
      ['Panturrilha','2×15','carga confortável'],
      ['Aula de funcional — 18h50','se confirmada','opcional; reduzir musculação se aula intensa']
    ],
    [
      ['Supino máquina','3×12','até 32 kg'],
      ['Puxada alta','3×12','até 32 kg'],
      ['Remada sentada','3×12','até 50 kg conforme máquina'],
      ['Elevação lateral','2×12','até 8 kg por lado'],
      ['Rosca bíceps','2×12','até 10 kg'],
      ['Tríceps polia','2×12','até 32 kg'],
      ['Face pull','2×12','carga com técnica controlada'],
      ['Abdominal nas paralelas','2×10–12','peso corporal']
    ],
    [
      ['Caminhada de aquecimento','5 min','leve'],
      ['Corrida contínua confortável','30–35 min','ritmo de conversa; sem tiros'],
      ['Caminhada de desaquecimento','5 min','leve'],
      ['Mobilidade','5 min','leve']
    ]
  ];
  data.fitnessPlanNov9Prepared=true;
  save();
}
// User-approved load/repetition refresh based on actual sessions from 02–07 Nov.
// Apply only to the coming week and do not touch already-saved workouts.
if (!data.fitnessLoadsAndRunsNov9) {
 const w='2026-11-09';
 const p=data.weekPlans[w];
 if (p) {
  const updates={
   1:[
    ['Agachamento com personal','3×12','24 kg como referência (sumô); personal ajusta'],
    ['Supino com halteres','3×12','34 kg total registrado; confirmar montagem'],
    ['Remada unilateral','3×12','18 kg por braço'],
    ['Posterior de coxa','2×12','stiff 26 kg ou flexora 32 kg; personal escolhe'],
    ['Elevação lateral','2×12','8 kg por lado'],
    ['Tríceps','2×12','8 kg por lado no exercício correspondente'],
    ['Rosca bíceps','2×12','8 kg por lado; confirmar variação'],
    ['Corrida leve após personal','15–20 min','ritmo de conversa; opcional se cansado']
   ],
   3:[
    ['Agachamento sumô','3×12','24 kg'],
    ['Stiff','3×12','26 kg; técnica prioritária'],
    ['Puxada alta','3×12','32 kg'],
    ['Supino ou flexão','3×12','carga orientada pelo personal'],
    ['Desenvolvimento ombros','3×12','12 kg por lado se técnica confortável'],
    ['Remada','3×12','32 kg; confirmar equipamento'],
    ['Core leve','2×12','peso corporal']
   ],
   4:[
    ['Bicicleta leve','5–8 min','aquecimento'],
    ['Leg press','3×12','40 kg registrados; confirmar máquina'],
    ['Flexora sentada','3×12','32 kg'],
    ['Extensora','3×12','45 kg'],
    ['Panturrilha','3×20','65 kg na máquina utilizada'],
    ['Aula de funcional — 18h50','se confirmada','opcional; reduzir musculação se aula intensa']
   ],
   5:[
    ['Supino máquina','3×12','32 kg'],
    ['Puxada alta','3×12','32 kg'],
    ['Remada sentada','3×12','50 kg na máquina registrada'],
    ['Elevação lateral','3×12','8 kg por lado'],
    ['Rosca bíceps','3×12','10 kg'],
    ['Tríceps polia','3×12','32 kg'],
    ['Face pull','3×12','38 kg registrados; reduzir se perder técnica'],
    ['Abdominal nas paralelas','3×12','peso corporal'],
    ['Corrida leve após superiores','15–20 min','ritmo de conversa; opcional se cansado']
   ]
  };
  for (const [d,items] of Object.entries(updates)) {
   if (!(data.weeks[w]||{})[Number(d)]?.savedAt) {
    const old=p[Number(d)]||[];
    // Keep any user-added exercises instead of silently dropping them.
    const extras=old.filter(x=>!items.some(y=>y[0]===x[0]) && ![
      'Agachamento com personal','Supino com halteres','Remada unilateral','Posterior de coxa','Elevação lateral','Tríceps','Rosca bíceps',
      'Agachamento sumô','Stiff','Puxada alta','Supino ou flexão','Desenvolvimento ombros','Remada','Core leve',
      'Bicicleta leve','Leg press','Flexora sentada','Extensora','Panturrilha','Aula de funcional — 18h50',
      'Supino máquina','Remada sentada','Tríceps polia','Face pull','Abdominal nas paralelas'
    ].includes(x[0]));
    p[Number(d)]=[...items,...extras];
   }
  }
 }
 data.fitnessLoadsAndRunsNov9=true;
 save();
}
// Import the user's explicitly reported Matrix treadmill workout for Sunday 08 Nov.
// Runs locally on the user's device; never overwrites an already saved Sunday session.
if (!data.matrixRunNov8Imported) {
 const w='2026-11-02', d=6;
 const old=(data.weeks[w]||{})[d];
 if (!old?.savedAt) {
  (data.weeks[w] ||= {})[d]={
   done0:true,done1:false,done2:false,done3:false,
   reps0:'33 min 16 s; 5,17 km',
   load0:'3 min caminhada 6 km/h; 2 progressões 9–12 km/h; 30 s a 15 km/h; 2 min caminhada 6 km/h',
   effort:null,duration:'33.27',distance:'5.17',activityType:'Corrida',
   notes:'08/11/2026 · Esteira Matrix. Pace médio calculado ~6:26 min/km. Valores de tempo e distância lidos da foto, sujeitos a confirmação. Esforço não informado.',
   extras:[],savedAt:new Date().toISOString()
  };
 } else {
  const entry={name:'Corrida progressiva — esteira Matrix (08/11)',reps:'33 min 16 s; 5,17 km',load:'9–12 km/h (2 progressões); pico 15 km/h por 30 s',notes:'3 min caminhada 6 km/h + 2 min caminhada 6 km/h final; tempo e distância da foto, a confirmar'};
  old.extras ||= [];
  if (!old.extras.some(x=>x.name===entry.name))old.extras.push(entry);
 }
 data.matrixRunNov8Imported=true;
 save();
}
// Approved five-day Push / Pull / Legs split, starting Monday 09 Nov 2026.
// Apply to unsaved days only. Preserve completed sessions and previous history.
export const PPL_PLAN = [
 [
  ['Supino máquina','3×12','32 kg; ajustar conforme execução'],
  ['Fly máquina','3×12','24 kg total como referência; confirmar máquina'],
  ['Desenvolvimento ombros','3×10','8–10 kg/lado; confortável'],
  ['Elevação lateral','3×12','8 kg/lado'],
  ['Tríceps polia','3×12','32 kg'],
  ['Tríceps unilateral','2×12','leve a moderada']
 ],
 [
  ['Remada curvada','3×12','34 kg'],
  ['Remada unilateral','3×12','18 kg/lado'],
  ['Puxada alta','3×12','32 kg; adaptar ao equipamento'],
  ['Face pull','3×12','técnica controlada; ajustar'],
  ['Rosca direta barra','3×12','20 kg'],
  ['Rosca alternada','2×12','8 kg/lado'],
  ['Corrida leve opcional','15 min','ritmo de conversa; após personal se recuperado']
 ],
 [['Descanso e recuperação','Sem treino','caminhada leve opcional']],
 [
  ['Agachamento sumô','3×12','24 kg'],
  ['Stiff','3×12','26 kg; técnica prioritária'],
  ['Afundo ou passada','2×10/lado','personal ajusta'],
  ['Ponte de glúteos','3×12','personal ajusta'],
  ['Panturrilha unilateral','3×15','peso corporal'],
  ['Prancha abdominal','3×40 s','peso corporal']
 ],
 [
  ['Supino inclinado','3×10','ajustar conforme equipamento'],
  ['Puxada alta','3×12','32 kg'],
  ['Remada sentada','3×12','50 kg na mesma máquina'],
  ['Crucifixo inverso','2×12','leve'],
  ['Tríceps polia','2×12','32 kg'],
  ['Rosca Scott','2×12','27 kg'],
  ['Funcional 18h50 (opcional)','se confirmado','se fizer, reduzir musculação para 3–4 exercícios']
 ],
 [
  ['Leg press','3×12','40 kg; confirmar máquina e configuração'],
  ['Extensora','3×12','45 kg'],
  ['Flexora sentada','3×12','32 kg'],
  ['Abdutora','2×15','50 kg'],
  ['Adutora','2×15','40 kg'],
  ['Panturrilha máquina','3×15–20','65 kg na mesma máquina'],
  ['Abdominal nas paralelas','3×12','peso corporal']
 ],
 [
  ['Corrida leve ou descanso','25–35 min','ritmo de conversa; descanso se cansado'],
  ['Mobilidade leve','5 min','opcional']
 ]
];
if (!data.pplPlanNov2026Applied) {
 const w='2026-11-09';
 const p=data.weekPlans[w] || PPL_PLAN.map(d=>d.map(x=>[...x]));
 for (let i=0;i<7;i++) if (!(data.weeks[w]||{})[i]?.savedAt) p[i]=PPL_PLAN[i].map(x=>[...x]);
 data.weekPlans[w]=p;
 data.pplPlanNov2026Applied=true;
 save();
}
// Carry the approved split into later weeks without replacing a saved or custom plan.
if (week > '2026-11-09' && !data.weekPlans[week]) {
 data.weekPlans[week]=PPL_PLAN.map(d=>d.map(x=>[...x]));
 save();
}
// Four-week running microcycle approved by the user, integrated with PPL.
// Tuesday easy, Friday one controlled quality session, Sunday easy; no hard running after Saturday legs.
// Existing saved sessions remain untouched.
export const RUN_CYCLE = [
 {w:'2026-11-09',friday:[
  ['Corrida fartlek adaptada — aquecimento','8 min','caminhada/trote leve'],
  ['Fartlek 6×(1 min forte + 2 min leve)','18 min','forte RPE 7/10, ~11–12 km/h se confortável; leve trote/caminhada'],
  ['Corrida fartlek — desaquecimento','5 min','caminhada leve']
 ],sunday:'30–35 min'},
 {w:'2026-11-16',friday:[
  ['Intervalados 200 m — aquecimento','8–10 min','caminhada/trote leve'],
  ['Intervalados 6–8×200 m','6–8 repetições','forte controlado RPE 7/10; recuperação 1 min caminhada/trote entre tiros'],
  ['Intervalados 200 m — desaquecimento','5 min','caminhada leve']
 ],sunday:'30–40 min'},
 {w:'2026-11-23',friday:[
  ['Intervalados 500 m — aquecimento','10 min','caminhada/trote leve'],
  ['Intervalados 4×500 m','4 repetições','forte controlado RPE 7/10; recuperação 2 min caminhada/trote entre tiros'],
  ['Intervalados 500 m — desaquecimento','5 min','caminhada leve']
 ],sunday:'30–40 min'},
 {w:'2026-11-30',friday:[
  ['Corrida leve de recuperação — aquecimento','5 min','caminhada'],
  ['Corrida contínua leve','20–25 min','ritmo de conversa; sem tiros'],
  ['Desaquecimento','5 min','caminhada']
 ],sunday:'30 min'}
];
if (!data.runningCycleNov2026Applied) {
 for (const cycle of RUN_CYCLE) {
  const w=cycle.w;
  if (!data.weekPlans[w]) data.weekPlans[w]=PPL_PLAN.map(d=>d.map(x=>[...x]));
  const p=data.weekPlans[w];
  if (!(data.weeks[w]||{})[1]?.savedAt) {
   // Replace the pre-existing Tuesday run with a single explicit easy run.
   p[1]=p[1].filter(x=>!x[0].toLowerCase().includes('corrida'));
   p[1].push(['Corrida leve após Pull (opcional)','15–20 min','ritmo de conversa, RPE 3–4/10; omitir se cansado']);
  }
  if (!(data.weeks[w]||{})[4]?.savedAt) {
   p[4]=p[4].filter(x=>!x[0].toLowerCase().includes('corrida')&&!x[0].toLowerCase().includes('fartlek')&&!x[0].toLowerCase().includes('intervalad'));
   p[4].push(...cycle.friday.map(x=>[...x]));
  }
  if (!(data.weeks[w]||{})[6]?.savedAt) {
   p[6]=[
    ['Corrida contínua confortável ou descanso',cycle.sunday,'ritmo de conversa RPE 3–4/10; descansar se pernas pesadas após Legs B'],
    ['Mobilidade leve','5 min','opcional']
   ];
  }
 }
 data.runningCycleNov2026Applied=true;
 save();
}
// Hypertrophy-first 90-day phase approved by user: upper-body size priority.
// Rebalance unsaved plans only; preserve logged sessions, loads and local history.
// Two easy runs form the baseline; Friday quality work becomes optional.
export const HYPERTROPHY_PUSH=[
 ['Supino máquina','3×8–12','32 kg na mesma máquina; 2–3 repetições em reserva'],
 ['Supino inclinado','3×8–12','ajustar; foco peitoral superior'],
 ['Fly máquina','2×12–15','24 kg total somente se mesma máquina'],
 ['Desenvolvimento ombros','2×8–12','8–10 kg/lado conforme técnica'],
 ['Elevação lateral','3×12–15','8 kg/lado ou reduzir para boa execução'],
 ['Tríceps polia','3×10–12','32 kg na mesma polia'],
 ['Tríceps unilateral','2×12–15','carga confortável']
];
export const HYPERTROPHY_PULL=[
 ['Remada curvada','3×8–12','34 kg se técnica boa'],
 ['Puxada alta','3×8–12','32 kg na mesma máquina'],
 ['Remada unilateral','2×10–12','18 kg/lado'],
 ['Face pull','2×12–15','carga técnica; sem compensação'],
 ['Rosca direta barra','3×10–12','20 kg'],
 ['Rosca alternada','2×10–12','8 kg/lado'],
 ['Corrida leve opcional','15–20 min','ritmo de conversa RPE 3–4/10; após personal; omitir se cansado']
];
export const HYPERTROPHY_FRIDAY=[
 ['Supino inclinado','3×8–12','ajustar; foco peitoral superior'],
 ['Remada sentada','3×10–12','50 kg se mesma máquina e técnica boa'],
 ['Elevação lateral','3×12–15','8 kg/lado ou reduzir'],
 ['Crucifixo inverso','2×12–15','leve e controlado'],
 ['Tríceps polia','2×10–12','32 kg na mesma polia'],
 ['Rosca Scott','2×10–12','27 kg na mesma máquina'],
 ['Corrida de qualidade opcional','consultar ciclo de 4 semanas','fartlek ou intervalados SOMENTE se recuperado do Legs de quinta; substituir por leve/descanso'],
 ['Funcional 18h50 (opcional)','se confirmado','se participar, reduzir volume e omitir corrida intensa']
];
if (!data.hypertrophy90Nov2026Applied) {
 const targetWeeks=['2026-11-09','2026-11-16','2026-11-23','2026-11-30'];
 for (const w of targetWeeks) {
  if (!data.weekPlans[w]) data.weekPlans[w]=PPL_PLAN.map(d=>d.map(x=>[...x]));
  const p=data.weekPlans[w];
  const saved=data.weeks[w]||{};
  if (!saved[0]?.savedAt) p[0]=HYPERTROPHY_PUSH.map(x=>[...x]);
  if (!saved[1]?.savedAt) p[1]=HYPERTROPHY_PULL.map(x=>[...x]);
  if (!saved[4]?.savedAt) {
   // Retain the previously approved running microcycle in the plan as a reference,
   // but make it explicitly optional because hypertrophy is now the priority.
   const run=(p[4]||[]).filter(x=>/fartlek|intervalad|corrida.*aquecimento|corrida.*desaquecimento|desaque|corrida contínua leve|corrida leve de recuperação/i.test(x[0]));
   p[4]=[...HYPERTROPHY_FRIDAY.map(x=>[...x]),...run.map(x=>[x[0],x[1],x[2]+'; opcional, não acumular com treino intenso ou funcional'])];
  }
  if (!saved[6]?.savedAt) p[6]=[
   ['Corrida contínua confortável ou descanso','25–35 min','ritmo de conversa RPE 3–4/10; se Legs B deixou pernas pesadas, descansar'],
   ['Mobilidade leve','5 min','opcional']
  ];
 }
 data.hypertrophy90Nov2026Applied=true;
 save();
}
// Technique-led refinements informed by publicly accessible Breno Aceti posts.
// Replace rather than stack accessory work; never rewrite logged workouts.
if (!data.acetiTechniqueNov2026Applied) {
 for (const [w,p] of Object.entries(data.weekPlans)) {
  if (w < '2026-11-09') continue;
  for (const i of [0,1,4,5]) {
   if ((data.weeks[w]||{})[i]?.savedAt) continue;
   p[i]=p[i].map(([name,reps,load])=>{
    if (name==='Tríceps unilateral') return ['Tríceps francês','2×10–12','carga leve a moderada; cotovelos confortáveis, controle na descida'];
    if (name==='Rosca alternada') return ['Rosca martelo','2×10–12','halteres leves a moderados; sem balanço'];
    if (name==='Supino máquina') return [name,reps,load+'; amplitude confortável, descida controlada'];
    if (name==='Fly máquina') return [name,reps,load+'; evitar impulso, manter tensão no peitoral'];
    if (name==='Puxada alta') return [name,reps,load+'; tronco estável, amplitude confortável'];
    if (name==='Remada sentada') return [name,reps,load+'; apoio ajustado, sem balançar'];
    if (name==='Abdominal nas paralelas') return [name,reps,'peso corporal; controlar pelve e evitar balanço'];
    return [name,reps,load];
   });
  }
 }
 data.acetiTechniqueNov2026Applied=true;
 save();
}
// Respect the requested exercise substitution in unsaved plans, preserving historical completed sessions.
if (!data.parallelAbsSubstitutionApplied) {
 for (const [w,p] of Object.entries(data.weekPlans)) {
  for (let i=0;i<p.length;i++) {
   if ((data.weeks[w]||{})[i]?.savedAt) continue;
   p[i]=p[i].map(x=>x[0]==='Abdominal máquina'?['Abdominal nas paralelas',x[1]||'2×12','peso corporal']:x);
  }
 }
 data.parallelAbsSubstitutionApplied=true;
 save();
}
// PPL consistency repair: use the exercise groups, not inherited headings or a copied prior week.
// Rebuild only uncompleted days; historical completed workouts and their loads remain intact.
export const PPL_CORRECTED = [
 [
  ['Supino máquina','3×8–12','40 kg; ajustar conforme técnica'],
  ['Supino inclinado','3×8–12','carga editável'],
  ['Fly máquina','3×12','40 kg se mesma máquina; ajustar'],
  ['Desenvolvimento ombros','3×10–12','carga editável'],
  ['Elevação lateral','3×12','8 kg/lado'],
  ['Tríceps polia','3×10–12','31 kg'],
  ['Tríceps francês','3×12','carga editável']
 ],
 [
  ['Puxada alta','3×10–12','38 kg; confirmar máquina'],
  ['Remada sentada','3×10–12','25 kg; confirmar máquina'],
  ['Remada unilateral','3×10–12','18 kg/lado se técnica boa'],
  ['Face pull','3×12','carga técnica'],
  ['Rosca direta','3×10','12 kg; ajustar'],
  ['Rosca Scott','3×12','27 kg'],
  ['Corrida leve opcional','15–20 min','ritmo confortável']
 ],
 [['Descanso e recuperação','Sem treino','mobilidade ou caminhada leve opcional']],
 [
  ['Agachamento sumô','3×12','24 kg; personal ajusta'],
  ['Stiff','3×12','26 kg; personal supervisiona'],
  ['Afundo ou passada','3×10/lado','carga editável'],
  ['Flexora sentada','3×10','40 kg'],
  ['Extensora','3×12','55 kg'],
  ['Panturrilha','3×15','35 kg'],
  ['Prancha abdominal','3×45–60 s','peso corporal']
 ],
 [
  ['Supino inclinado','3×10–12','carga editável'],
  ['Puxada alta','3×12','38 kg'],
  ['Remada sentada','3×12','25 kg'],
  ['Crucifixo inverso','3×12','carga editável'],
  ['Tríceps polia','3×12','31 kg'],
  ['Rosca Scott','3×12','27 kg'],
  ['Funcional 18h50 (opcional)','30 min','se participar, reduzir musculação']
 ],
 [
  ['Leg press','3×12','40 kg/lado + máquina'],
  ['Extensora','3×12','55 kg'],
  ['Flexora sentada','3×10','40 kg'],
  ['Flexora deitada','3×12','45 kg'],
  ['Abdutora','3×15','60 kg'],
  ['Adutora','3×15','60 kg'],
  ['Panturrilha','3×15','35 kg'],
  ['Abdominal nas paralelas','3×10','peso corporal']
 ],
 [
  ['Corrida contínua confortável ou descanso','30–40 min','ritmo de conversa; descansar se pernas cansadas'],
  ['Mobilidade leve','5 min','opcional']
 ]
];
if (!data.pplLegsRestoredNov2026) {
 const weeksToRepair = new Set([...Object.keys(data.weekPlans).filter(w=>w>='2026-11-09'),week]);
 for (const w of weeksToRepair) {
  if (w < '2026-11-09') continue;
  const current=data.weekPlans[w] || PPL_CORRECTED.map(d=>d.map(x=>[...x]));
  for (let i=0;i<7;i++) {
   if ((data.weeks[w]||{})[i]?.savedAt) continue;
   current[i]=PPL_CORRECTED[i].map(x=>[...x]);
  }
  data.weekPlans[w]=current;
 }
 data.pplLegsRestoredNov2026=true;
 save();
}
export const PPL_LABELS=['PUSH A · peito, ombros e tríceps','PULL A · costas e bíceps','Descanso e recuperação','LEGS A · pernas com personal','PUSH + PULL B · superiores','LEGS B · pernas e core','Corrida leve ou descanso'];
// New user-approved schedule: personal days use dumbbells and bars exclusively.
export const PERSONAL_FREE_WEIGHTS_PLAN = [
 [
  ['Bicicleta ergométrica','8 min','nível 2; aquecimento'],
  ['Leg press','3×12','40 kg/lado + máquina; editável'],
  ['Extensora','3×12','55 kg; editável'],
  ['Flexora sentada','3×10','40 kg; editável'],
  ['Adutora','3×15','60 kg; editável'],
  ['Abdutora','3×15','60 kg; editável'],
  ['Panturrilha máquina','3×15','35 kg; editável']
 ],
 [
  ['Remada curvada com barra','3×10–12','34 kg; ajustar com personal'],
  ['Remada unilateral com halter','3×10–12','18 kg/lado; ajustar'],
  ['Remada alta com barra','3×12','20 kg'],
  ['Rosca direta com barra','3×10–12','20 kg; ajustar'],
  ['Rosca alternada com halteres','3×12','8 kg/lado; ajustar'],
  ['Agachamento sumô com halter','3×12','24 kg; ajustar'],
  ['Stiff com barra','2×10–12','26 kg; ajustar; técnica com personal']
 ],
 [['Descanso e recuperação','Sem treino','caminhada ou mobilidade opcional']],
 [
  ['Supino reto com barra','3×8–12','carga editável com personal'],
  ['Supino inclinado com halteres','3×10–12','carga editável'],
  ['Crucifixo com halteres','2×12','carga editável'],
  ['Desenvolvimento com halteres','3×10–12','8 kg/lado; ajustar'],
  ['Elevação lateral com halteres','3×12','8 kg/lado; ajustar'],
  ['Tríceps francês com halter','3×12','carga editável'],
  ['Tríceps testa com barra','2×10–12','carga editável'],
  ['Remada alta com barra','3×12','20 kg']
 ],
 [
  ['Puxada alta máquina','3×12','38 kg; editável'],
  ['Remada sentada máquina','3×12','25 kg; editável'],
  ['Peitoral dorsal máquina (inverso)','3×12','40 kg; confirmar configuração'],
  ['Rosca Scott máquina','3×12','27 kg; editável'],
  ['Abdominal máquina','2×15','40 kg; editável'],
  ['Funcional 18h50 (opcional)','30 min','reduzir musculação se fizer a aula']
 ],
 [
  ['Leg press','3×12','40 kg/lado + máquina; editável'],
  ['Extensora','3×12','55 kg; editável'],
  ['Flexora deitada','3×12','45 kg; editável'],
  ['Flexora sentada','3×10','40 kg; editável'],
  ['Abdutora','3×15','60 kg; editável'],
  ['Adutora','3×15','60 kg; editável'],
  ['Panturrilha máquina','3×15','35 kg; editável'],
  ['Abdominal nas paralelas','3×10','peso corporal']
 ],
 [
  ['Corrida contínua confortável ou descanso','30–40 min','ritmo de conversa; descanso se pernas cansadas'],
  ['Supino máquina (opcional)','2×12','40 kg; somente se recuperado'],
  ['Peitoral dorsal máquina (opcional)','2×12','40 kg; confirmar equipamento'],
  ['Tríceps polia','3×12','31 kg'],
  ['Mobilidade leve','5 min','opcional']
 ]
];
export const PERSONAL_FREE_WEIGHTS_LABELS=[
 'LEGS A · pernas nas máquinas',
 'PULL + LEGS · personal com halteres e barras',
 'Descanso e recuperação',
 'PUSH · personal com halteres e barras',
 'PULL + acessórios · máquinas e funcional opcional',
 'LEGS B · pernas nas máquinas + core',
 'Cardio + PUSH opcional nas máquinas'
];
// A versioned, per-week migration prevents future weeks inheriting stale PPL splits.
// Completed sessions remain unchanged, including their recorded loads and repetitions.
data.personalFreeWeightsWeeks ||= {};
for (const w of new Set([...Object.keys(data.weekPlans).filter(w=>w>='2026-11-09'),week])) {
 if (w<'2026-11-09' || data.personalFreeWeightsWeeks[w]) continue;
 const existing=data.weekPlans[w] || PERSONAL_FREE_WEIGHTS_PLAN.map(d=>d.map(x=>[...x]));
 for (let i=0;i<7;i++) {
  if ((data.weeks[w]||{})[i]?.savedAt) continue;
  existing[i]=PERSONAL_FREE_WEIGHTS_PLAN[i].map(x=>[...x]);
 }
 data.weekPlans[w]=existing;
 data.personalFreeWeightsWeeks[w]=true;
 save();
}
// Approved 11 Nov exercise corrections, migrated once per week without touching completed days.
data.exerciseCorrectionsNov11 ||= {};
for (const w of new Set([...Object.keys(data.weekPlans).filter(w=>w>='2026-11-09'),week])) {
 if (w<'2026-11-09' || data.exerciseCorrectionsNov11[w]) continue;
 const p=data.weekPlans[w] || PERSONAL_FREE_WEIGHTS_PLAN.map(d=>d.map(x=>[...x]));
 const isDone=(i:number)=>Boolean((data.weeks[w]||{})[i]?.savedAt);
 if (!isDone(1)) {
  const t=p[1].filter(x=>!/^pullover\b/i.test(x[0]) && !/^remada alta com barra$/i.test(x[0]));
  t.splice(Math.min(2,t.length),0,['Remada alta com barra','3×12','20 kg']);
  p[1]=t;
 }
 if (!isDone(3)) {
  const t=p[3].filter(x=>!/^pullover\b/i.test(x[0]) && !/^remada alta com barra$/i.test(x[0]));
  t.push(['Remada alta com barra','3×12','20 kg']);
  p[3]=t;
 }
 if (!isDone(4)) p[4]=p[4].filter(x=>!/^tríceps polia$/i.test(x[0]));
 if (!isDone(6) && !p[6].some(x=>/^tríceps polia$/i.test(x[0]))) {
  p[6].splice(Math.min(3,p[6].length),0,['Tríceps polia','3×12','31 kg']);
 }
 data.weekPlans[w]=p;
 data.exerciseCorrectionsNov11[w]=true;
 save();
}
// One-time import of the 11 Nov Matrix treadmill session. Never overwrite a completed day.
if (!data.matrixRunNov11Imported) {
 const w='2026-11-09', d=2;
 const session={
  name:'Corrida leve/moderada — esteira Matrix (11/11)',
  reps:'31 min 30 s; 4,36 km',
  load:'Ritmo médio 7:13 min/km; velocidade média 8,3 km/h',
  notes:'Inclinação exibida 3,0% ao final (não necessariamente média). Painel mostra 44 kcal, valor possivelmente subestimado. Corrida feita no dia de descanso.'
 };
 const r=(data.weeks[w] ||= {})[d] ||= {};
 r.extras ||= [];
 if (!r.extras.some(x=>x.name===session.name)) r.extras.push(session);
 if (!r.savedAt) {
  r.activityType='Corrida';
  r.duration='31.5';
  r.distance='4.36';
  r.notes='11/11/2026 · Corrida na esteira Matrix em dia de descanso. 31:30, 4,36 km, ritmo médio 7:13 min/km. Inclinação exibida 3,0% ao final. Esforço não informado.';
  r.savedAt=new Date().toISOString();
 }
 data.matrixRunNov11Imported=true;
 save();
}
// Optional running plan independent of PPL exercises. Idempotent, never alter completed workouts.
data.optionalRunningV2Weeks ||= {};
export const OPTIONAL_RUN_NAMES=/corrida|fartlek|intervalad|trote|desaquecimento/i;
export const optionalRunningFor=(w:string,i:number)=>{
 const cycle=RUN_CYCLE.find(c=>c.w===w) || RUN_CYCLE[3];
 if(i===1) return [['Corrida leve opcional após personal','15–20 min','RPE 3–4/10, ritmo de conversa; omitir se cansado']];
 if(i===2) return cycle.friday.map(x=>[x[0]+' (opcional)',x[1],x[2]+'; fazer apenas se recuperado; substituir por descanso se necessário']);
 if(i===6) return [['Corrida leve opcional',''+cycle.sunday,'RPE 3–4/10, ritmo de conversa; descanso se pernas cansadas']];
 return [];
};
for(const w of new Set([...Object.keys(data.weekPlans).filter(x=>x>='2026-11-09'),week])){
 if(w<'2026-11-09'||data.optionalRunningV2Weeks[w])continue;
 const p=data.weekPlans[w];
 if(!p)continue;
 for(const i of [1,2,6]){
  if((data.weeks[w]||{})[i]?.savedAt)continue;
  const existing=p[i]||[];
  // Keep strength work, but remove obsolete running entries and duplicate run components.
  p[i]=[...existing.filter(x=>!OPTIONAL_RUN_NAMES.test(x[0])&&!/Descanso e recuperação|Corrida contínua confortável ou descanso/i.test(x[0])),...optionalRunningFor(w,i)];
 }
 data.optionalRunningV2Weeks[w]=true;
 save();
}
// Approved Friday/Saturday inversion: Friday legs, Saturday upper body.
// Do not modify already recorded sessions. Keep Friday functional on its actual day.
[PERSONAL_FREE_WEIGHTS_PLAN[4],PERSONAL_FREE_WEIGHTS_PLAN[5]]=[PERSONAL_FREE_WEIGHTS_PLAN[5],PERSONAL_FREE_WEIGHTS_PLAN[4]];
PERSONAL_FREE_WEIGHTS_PLAN[4].push(['Funcional 18h50 (opcional)','30 min','reduzir musculação se fizer a aula']);
PERSONAL_FREE_WEIGHTS_PLAN[5]=PERSONAL_FREE_WEIGHTS_PLAN[5].filter(x=>!/^Funcional 18h50/i.test(x[0]));
[PERSONAL_FREE_WEIGHTS_LABELS[4],PERSONAL_FREE_WEIGHTS_LABELS[5]]=[PERSONAL_FREE_WEIGHTS_LABELS[5],PERSONAL_FREE_WEIGHTS_LABELS[4]];
data.fridaySaturdaySwapNov2026 ||= {};
for(const w of new Set([...Object.keys(data.weekPlans).filter(x=>x>='2026-11-09'),week])){
 if(w<'2026-11-09'||data.fridaySaturdaySwapNov2026[w])continue;
 const p=data.weekPlans[w];
 if(!p)continue;
 const done=data.weeks[w]||{};
 if(done[4]?.savedAt||done[5]?.savedAt)continue;
 const friday=p[4]||[],saturday=p[5]||[];
 const functional=friday.filter(x=>/^Funcional 18h50/i.test(x[0]));
 p[4]=[...saturday.filter(x=>!/^Funcional 18h50/i.test(x[0])),...(functional.length?functional:[['Funcional 18h50 (opcional)','30 min','reduzir musculação se fizer a aula']])];
 p[5]=friday.filter(x=>!/^Funcional 18h50/i.test(x[0]));
 data.fridaySaturdaySwapNov2026[w]=true;
 save();
}
// Final weekly correction: running optional Tue/Wed/Fri/Sat/Sun; functional Friday only.
data.weeklyCardioFunctionalFixNov13 ||= {};
export const cardioEntry=(w:string,i:number)=>{
 const cycle=RUN_CYCLE.find(c=>c.w===w)||RUN_CYCLE[3];
 if(i===1)return [['Corrida leve (opcional)','15–20 min','ritmo de conversa após personal, se recuperado']];
 if(i===2)return cycle.friday.map(x=>[x[0]+' (opcional)',x[1],x[2]+'; fazer somente se recuperado']);
 if(i===4)return [['Corrida leve (opcional)','15–20 min','após pernas somente se recuperado; pode descansar']];
 if(i===5)return [['Corrida leve (opcional)','15–25 min','ritmo de conversa após superiores; pode descansar']];
 if(i===6)return [['Corrida leve (opcional)',cycle.sunday,'ritmo de conversa; pode descansar']];
 return [];
};
for(const w of new Set([...Object.keys(data.weekPlans).filter(x=>x>='2026-11-09'),week])){
 if(w<'2026-11-09'||data.weeklyCardioFunctionalFixNov13[w])continue;
 const p=data.weekPlans[w];if(!p)continue;
 const saved=data.weeks[w]||{};
 for(let i=0;i<7;i++){
  if(saved[i]?.savedAt)continue;
  let rows=p[i]||[];
  // Functional belongs exclusively to Friday, even if an old local plan put it on Saturday.
  rows=rows.filter(x=>!/^Funcional\b/i.test(x[0]));
  if([1,2,4,5,6].includes(i)){
   rows=rows.filter(x=>!/corrida|fartlek|intervalad|trote|desaquecimento/i.test(x[0]));
   rows.push(...cardioEntry(w,i));
  }
  if(i===4)rows.push(['Funcional 18h50 (opcional)','30 min','somente sexta; reduzir musculação se participar']);
  p[i]=rows;
 }
 data.weeklyCardioFunctionalFixNov13[w]=true;save();
}
// Abdominal/core schedule approved 13 Nov; preserve completed sessions and avoid duplicates.
data.absCoreNov13Weeks ||= {};
export const absByDay={
 0:[['Abdominal nas paralelas','3×12','peso corporal; execução controlada']],
 1:[['Abdominal curto','3×15','peso corporal'],['Abdominal invertido','3×12','peso corporal']],
 3:[['Abdominal bicicleta','3×15','alternando lados; peso corporal'],['Abdominal canivete adaptado','3×12','peso corporal; controlar lombar']],
 4:[['Abdominal nas paralelas','3×12','peso corporal; execução controlada'],['Bird dog (core opcional)','3×12','por lado; controle do tronco'],['Dead bug (core opcional)','3×12','por lado; lombar neutra']],
 5:[['Abdominal nas paralelas','3×12','peso corporal; execução controlada']],
 6:[['Abdominal nas paralelas','3×12','peso corporal; execução controlada'],['Bird dog (core opcional)','3×12','por lado; controle do tronco'],['Dead bug (core opcional)','3×12','por lado; lombar neutra']],
 2:[['Bird dog (core opcional)','3×12','por lado; recuperação ativa'],['Dead bug (core opcional)','3×12','por lado; lombar neutra']]
};
for(const w of new Set([...Object.keys(data.weekPlans).filter(x=>x>='2026-11-09'),week])){
 if(w<'2026-11-09'||data.absCoreNov13Weeks[w])continue;
 const p=data.weekPlans[w];if(!p)continue;
 for(const [key,add] of Object.entries(absByDay)){
  const i=Number(key);if((data.weeks[w]||{})[i]?.savedAt)continue;
  const existing=p[i]||[];
  // Replace duplicate matching names in-place; do not delete unrelated custom exercises.
  const names=new Set(add.map(x=>x[0].toLowerCase()));
  p[i]=[...existing.filter(x=>!names.has(x[0].toLowerCase())),...add.map(x=>[...x])];
 }
 data.absCoreNov13Weeks[w]=true;save();
}
// Gym leg days: 10-minute bike warm-up at resistance 2–3, before strength work.
data.legBikeWarmupNov13Weeks ||= {};
for(const w of new Set([...Object.keys(data.weekPlans).filter(x=>x>='2026-11-09'),week])){
 if(w<'2026-11-09'||data.legBikeWarmupNov13Weeks[w])continue;
 const p=data.weekPlans[w];if(!p)continue;
 for(const i of [0,4]){
  if((data.weeks[w]||{})[i]?.savedAt)continue;
  const rows=p[i]||[];
  p[i]=[['Bicicleta ergométrica — aquecimento','10 min','carga 2–3; antes da musculação'],...rows.filter(x=>!/^(bicicleta ergométrica|bike|aquecimento.*bicicleta)/i.test(x[0]))];
 }
 data.legBikeWarmupNov13Weeks[w]=true;save();
}
// Two rotating Ideas exercises per week on gym days, without modifying saved plans/history.
export const WEEKLY_IDEAS:[string[],number][]=[
 [['Face pull na polia','2×12–15','leve; técnica controlada'],5],
 [['Pallof press na polia','2×10 por lado','core anti-rotação; substituir outro core se necessário'],6],
 [['Terra romeno com halteres','2×8–10','carga leve; aprender técnica com personal antes'],4],
 [['Remada unilateral apoiada','2×10–12','carga moderada; evitar duplicar volume de costas'],5],
 [['Step-up em caixa baixa','2×10 por perna','altura confortável; substituir outro exercício de pernas'],4],
 [['Elevação de panturrilha unilateral','2×12 por perna','apoio estável; substituir panturrilha habitual'],6],
 [['Caminhada inclinada moderada','15–20 min','substitui corrida opcional, não soma cardio'],6]
];
export const weeklyIdeasFor=(w:string)=>{
 const start=Date.parse(w+'T00:00:00Z'),base=Date.parse('2026-11-09T00:00:00Z');
 const idx=Math.max(0,Math.floor((start-base)/604800000));
 const a=(idx*2)%WEEKLY_IDEAS.length,b=(idx*2+1)%WEEKLY_IDEAS.length;
 return [WEEKLY_IDEAS[a],WEEKLY_IDEAS[b]];
};
export function shapeForWorkout(w:string, d:number) {
 const shape = shapeContext(data,w,d);
 if (!shape) return undefined;
 const id = w+':'+d;
 try {
  const draft = JSON.parse(localStorage.getItem(DRAFT_KEY+':'+id) ?? localStorage.getItem(DRAFT_KEY) ?? 'null');
  if (draft?.id === id) {
   if (draft.shape !== true) return undefined;
   return draft.lateralFirst === true ? prioritizeLateral(shape) : shape;
  }
 } catch { return undefined; }
 const priorOrder = Object.values(data.productV2?.series ?? {}).some(set =>
  set.week === w && set.day === d &&
  ((set.name === 'Remada baixa' && set.exerciseId.endsWith(':2')) ||
   (set.name === 'Elevação lateral' && set.exerciseId.endsWith(':3'))));
 return priorOrder ? shape : prioritizeLateral(shape);
}


// User-confirmed correction for 04–05 December 2026.
// The strength workout planned for Saturday was performed on Friday. Saturday
// became a treadmill recovery session. Keep a one-time, device-local migration
// so existing history is corrected without changing any other week.
export const RECOVERY_RUN_DEC05:WorkoutPlan[number]=[
 ['Caminhada de aquecimento','aquecimento','6 km/h'],
 ['Trote','bloco leve','9 km/h'],
 ['Corrida','bloco moderado','10 km/h'],
 ['Tiros progressivos','3 repetições','tiro 1 a 11 km/h; tiro 2 a 12 km/h'],
 ['Caminhada pós-treino','desaquecimento','5 km/h']
];
if (!data.workoutCorrectionDec05Applied) {
 const w='2026-11-30', friday=4, saturday=5;
 const weekly=(data.weekPlans[w] ||= PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row])));
 const saturdayStrength=(weekly[saturday]||[]).map(row=>[...row]);
 weekly[friday]=saturdayStrength;
 weekly[saturday]=RECOVERY_RUN_DEC05.map(row=>[...row]);

 const approved=data.productV2?.plans[w];
 if (approved) {
  const saturdayApproved=(approved[saturday]||[]).map(row=>({...row,original:[...row.original]}));
  approved[friday]=saturdayApproved;
  approved[saturday]=RECOVERY_RUN_DEC05.map((row,index)=>
   makeRow(row[0],row,[],'recovery-run-2026-12-05-'+index,null));
 }

 const records=(data.weeks[w] ||= {});
 const previousSaturday=records[saturday];
 if (previousSaturday?.savedAt && previousSaturday.activityType!=='Corrida' && !records[friday]?.savedAt) {
  records[friday]=previousSaturday;
 }
 if (!records[friday]?.savedAt) {
  const completed:WeekRecord={
   activityType:'Musculação',
   notes:'04/12/2026 · Treino originalmente planejado para sábado realizado na sexta-feira, com equipamentos adicionais não especificados.',
   extras:[],savedAt:new Date().toISOString()
  };
  saturdayStrength.forEach((row,index)=>{
   completed['done'+index]=true;
   completed['reps'+index]=row[1]||'';
   completed['load'+index]=row[2]||'';
  });
  records[friday]=completed;
 } else if (!String(records[friday].notes||'').includes('04/12/2026')) {
  records[friday].notes=[records[friday].notes,'04/12/2026 · Treino planejado para sábado realizado na sexta-feira; houve equipamentos adicionais não especificados.'].filter(Boolean).join(' ');
 }

 const priorExtras=previousSaturday?.activityType==='Corrida' ? previousSaturday.extras||[] : [];
 records[saturday]={
  done0:true,done1:true,done2:true,done3:true,done4:true,
  reps0:'aquecimento',load0:'6 km/h',
  reps1:'bloco leve',load1:'9 km/h',
  reps2:'bloco moderado',load2:'10 km/h',
  reps3:'3 repetições',load3:'tiro 1 a 11 km/h; tiro 2 a 12 km/h',
  reps4:'desaquecimento',load4:'5 km/h',
  effort:null,duration:'35',distance:'4.58',activityType:'Corrida',
  notes:'05/12/2026 · Corrida de recuperação na esteira baseada no vídeo enviado. Inclinação 1%. Aquecimento a 6 km/h; trote a 9 km/h; corrida a 10 km/h; tiros a 11 e 12 km/h, em 3 repetições; caminhada pós-treino a 5 km/h. Total: 35 min e 4,58 km.',
  extras:priorExtras,savedAt:new Date().toISOString()
 };
 data.workoutCorrectionDec05Applied=true;
 save();
}


// Recovery full-body requested for Sunday 06 December 2026 after Friday
// strength and Saturday treadmill work. Low volume, no failure and no extra run.
export const RECOVERY_FULL_BODY_DEC06:WorkoutPlan[number]=[
 ['Bicicleta ergométrica — aquecimento','6 min','nível 2–3; ritmo leve'],
 ['Leg press','2×12','50–60% da carga habitual; RIR 4'],
 ['Flexora sentada','2×12','50–60% da carga habitual; execução controlada'],
 ['Supino máquina','2×12','50–60% da carga habitual; RIR 4'],
 ['Puxada alta','2×12','leve a moderada; sem balanço'],
 ['Remada sentada','2×12','leve a moderada; controle escapular'],
 ['Ponte de glúteos','2×15','peso corporal; pausa de 1 s no alto'],
 ['Pallof press','2×10/lado','carga leve; tronco estável'],
 ['Mobilidade e alongamento leve','5–8 min','sem forçar amplitude']
];
if (!data.recoveryFullBodyDec06Applied) {
 const w='2026-11-30', sunday=6;
 if (!(data.weeks[w]||{})[sunday]?.savedAt) {
  const weekly=(data.weekPlans[w] ||= PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row])));
  weekly[sunday]=RECOVERY_FULL_BODY_DEC06.map(row=>[...row]);
  const approved=data.productV2?.plans[w];
  if (approved) approved[sunday]=RECOVERY_FULL_BODY_DEC06.map((row,index)=>
   makeRow(row[0],row,[],'recovery-full-body-2026-12-06-'+index,null));
 }
 data.recoveryFullBodyDec06Applied=true;
 save();
}

// Costas e braços do vídeo enviado em 12/12, programado para sábado 19/12.
// Substitui os movimentos equivalentes do treino regular e preserva qualquer
// sessão já concluída. A mesma composição é aplicada ao plano aprovado, se ele
// já existir neste dispositivo.
if (!data.videoBackArmsDec19Applied) {
 const w='2026-12-14', saturday=5;
 if (!(data.weeks[w]||{})[saturday]?.savedAt) {
  const weekly=(data.weekPlans[w] ||= PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row])));
  weekly[saturday]=VIDEO_BACK_ARMS_DEC19_ROWS.map(row=>[...row]);
  const approved=data.productV2?.plans[w];
  if (approved) approved[saturday]=VIDEO_BACK_ARMS_DEC19_ROWS.map((row,index)=>
   makeRow(row[0],row,[],'video-back-arms-2026-12-19-'+index,null));
 }
 data.videoBackArmsDec19Applied=true;
 save();
}

// Complemento solicitado em 12/12: inclui aquecimento, face pull e abdominal.
// Usa uma nova chave de migração para atualizar também os dispositivos que já
// receberam a primeira versão do treino, sem alterar uma sessão concluída.
if (!data.videoBackArmsDec19CompletedApplied) {
 const w='2026-12-14', saturday=5;
 if (!(data.weeks[w]||{})[saturday]?.savedAt) {
  const weekly=(data.weekPlans[w] ||= PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row])));
  weekly[saturday]=VIDEO_BACK_ARMS_DEC19_ROWS.map(row=>[...row]);
  const approved=data.productV2?.plans[w];
  if (approved) approved[saturday]=VIDEO_BACK_ARMS_DEC19_ROWS.map((row,index)=>
   makeRow(row[0],row,[],'video-back-arms-complete-2026-12-19-'+index,null));
 }
 data.videoBackArmsDec19CompletedApplied=true;
 save();
}

// Use the loads and personal-training extras actually saved during 07–13/12
// to prepare the still-unsaved week of 14–20/12. The migration deliberately
// remains pending when this device has no source history; it can then run after
// the user's local/cloud history becomes available, without guessing weights.
if (!data.recordedLoadsAndPersonalExtrasDec12Applied) {
 const sourceWeek='2026-12-07',targetWeek='2026-12-14';
 const records=data.weeks[sourceWeek]??{};
 const hasEvidence=Object.values(records).some(record=>record?.savedAt);
 const targetStarted=Object.values(data.weeks[targetWeek]??{}).some(record=>record?.savedAt);
 if(hasEvidence&&!targetStarted){
  const sourcePlan=data.weekPlans[sourceWeek]??PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row]));
  const targetPlan=data.weekPlans[targetWeek]??PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row]));
  const update=applyRecordedWeekToPlan(sourcePlan,records,targetPlan);
  data.weekPlans[targetWeek]=update.plan;

  const approved=data.productV2?.plans[targetWeek];
  if(approved) data.productV2!.plans[targetWeek]=update.plan.map((rows,day)=>rows.map((row,index)=>{
   const prior=approved[day]?.find(item=>normalizeExercise(item.name)===normalizeExercise(row[0]));
   return prior?{...prior,original:[...row],load:recordedLoadNumber(row[2]??'')??prior.load}:
    makeRow(row[0],row,[],'recorded-week-2026-12-14-'+day+'-'+index,recordedLoadNumber(row[2]??''));
  }));

  data.recordedLoadsAndPersonalExtrasDec12Applied={
   sourceWeek,targetWeek,loads:update.loads,extras:update.extras,appliedAt:new Date().toISOString()
  };
  save();
 }
}

// Divisão solicitada para 14–20/12: inferiores na segunda e sexta,
// superiores com o personal na terça e quinta, descanso na quarta,
// full body alternativo no sábado e domingo opcional. Mantém cargas já
// transferidas e os extras de superiores registrados com o personal.
if (!data.fitness50Dec14SplitApplied) {
 const w='2026-12-14';
 const started=Object.values(data.weeks[w]??{}).some(record=>record?.savedAt);
 if(!started){
  const prior=data.weekPlans[w]??PERSONAL_FREE_WEIGHTS_PLAN;
  const lower=/agachamento|sum[oô]|stiff|terra|leg press|extensora|flexora|afundo|passada|gl[uú]te|panturrilha|abdutor|adutor|posterior/i;
  const cardio=/corrida|cardio|esteira|bicicleta|el[ií]ptico|funcional/i;
  const next=FITNESS50_DEC14_PLAN.map((rows,day)=>rows.map(row=>{
   const saved=prior[day]?.find(item=>normalizeExercise(item[0])===normalizeExercise(row[0]));
   return saved?.[2]?[row[0],row[1],saved[2]]:[...row];
  }));
  for(const day of [1,3]){
   const names=new Set(next[day].map(row=>normalizeExercise(row[0])));
   for(const row of prior[day]??[]){
    const key=normalizeExercise(row[0]);
    if(!names.has(key)&&!lower.test(row[0])&&!cardio.test(row[0])){next[day].push([...row]);names.add(key);}
   }
  }
  data.weekPlans[w]=next;
  for(let day=0;day<7;day++) (data.shape3dCustomDays??={})[w+':'+day]=true;
  const approved=data.productV2?.plans[w];
  if(approved){
   (data.productV2!.planHistory??={})[w]=[...(data.productV2!.planHistory?.[w]??[]),approved.map(day=>day.map(row=>({...row,original:[...row.original]})))];
   data.productV2!.plans[w]=next.map((rows,day)=>rows.map((row,index)=>
    makeRow(row[0],row,[],'fitness50-split-2026-12-14-'+day+'-'+index,recordedLoadNumber(row[2]??''))));
  }
 }
 data.fitness50Dec14SplitApplied=true;
 save();
}
if (!data.fitness50Dec14ShapeOverrideApplied) {
 const w='2026-12-14';
 const started=Object.values(data.weeks[w]??{}).some(record=>record?.savedAt);
 if(data.fitness50Dec14SplitApplied&&!started){
  for(let day=0;day<7;day++) (data.shape3dCustomDays??={})[w+':'+day]=true;
 }
 data.fitness50Dec14ShapeOverrideApplied=true;
 save();
}

// Domingo 13/12: braços complementares + corrida leve. A escolha considera os
// registros locais de segunda a sábado, usa as duas variações menos repetidas
// de bíceps e tríceps e recupera a última carga compatível quando disponível.
// Inferiores ficam de fora porque 14/12 é o treino principal de pernas.
if (!data.sundayArmRunDec13VisibleApplied) {
 const w='2026-12-07',sunday=6;
 if (!(data.weeks[w]??{})[sunday]?.savedAt) {
  const weekly=(data.weekPlans[w]??PERSONAL_FREE_WEIGHTS_PLAN.map(rows=>rows.map(row=>[...row])));
  const result=buildSundayArmRun(weekly,data.weeks[w]??{});
  weekly[sunday]=result.rows.map(row=>[...row]);
  data.weekPlans[w]=weekly;
  const approved=data.productV2?.plans[w];
  if (approved) approved[sunday]=result.rows.map((row,index)=>
   makeRow(row[0],row,[],'arms-run-2026-12-13-'+index,recordedLoadNumber(row[2]??'')));
  (data.shape3dCustomDays??={})[w+':'+sunday]=true;
  data.sundayArmRunDec13VisibleApplied={selected:result.selected,weeklyCounts:result.weeklyCounts,appliedAt:new Date().toISOString()};
  save();
 }
}

// Apply only to untouched days, retaining index-based history and open drafts.
const holidayChanges=pendingHolidayDays(data,key=>{
 try {
  const raw=localStorage.getItem(DRAFT_KEY+':'+key) ?? localStorage.getItem(DRAFT_KEY);
  return raw!==null && JSON.parse(raw)?.id===key;
 } catch { return true; }
});
if(holidayChanges.length){
 const backedUp=new Set<string>();
 for(const {week:w,day:d,key,session} of holidayChanges){
  const weekly=data.weekPlans[w]??DAYS.map(([, ,rows])=>rows.map(row=>[...row]));
  weekly[d]=session.rows.map(row=>[...row]);
  data.weekPlans[w]=weekly;
  (data.shape3dCustomDays??={})[key]=true;
  const product=data.productV2, approved=product?.plans[w];
  if(product && approved){
   if(!backedUp.has(w)){
    const histories=product.planHistory??={};
    (histories[w]??=[]).push(approved.map(rows=>rows.map(row=>({...row,original:[...row.original]}))));
    backedUp.add(w);
   }
   approved[d]=session.rows.map((row,index)=>makeRow(row[0],[...row],[],'holiday-2026-'+key+'-'+index,null));
  }
  (data.holiday2026Applied??={})[holidayAppliedKey(key)]=true;
 }
 save();
}

const rawWorkoutPlan=()=>{
 const approved=data.productV2?.plans[week];
 if(approved)return approved.map(day=>day.map(row=>{
  const paused=row.reason?.startsWith('Dor ou inchaço relatado.');
  const prescription=paused?row.reason!:row.sets&&row.reps?row.sets+'×'+row.reps:row.original[1]??'Ajustar';
  return [row.name,prescription,row.load!==null?row.load+' kg':paused?'Pausado':row.original[2]??'ajustar'];
 }));
 const p=(data.weekPlans[week]||DAYS.map(d=>d[2].map(x=>[...x]))).map(rows=>rows.map(x=>[...x]));
 // Domingo 22/11: novidades de superiores + preparação de corrida, sem duplicar
 // nomes já programados/registrados nesta semana. Sessão é opcional.
 if(week==='2026-11-16' && !(data.weeks[week]||{})[6]?.savedAt){
  const seen=new Set(p.slice(0,6).flat().map(x=>String(x[0]).toLocaleLowerCase('pt-BR')));
  for(const r of Object.values(data.weeks[week]||{}))for(const x of r.extras||[])if(x.name)seen.add(String(x.name).toLocaleLowerCase('pt-BR'));
  const candidates=[
   ['Remada alta com rotação externa + elevação Y (combinado)','2×10','halteres leves ou elástico; controle escapular; substituir outro exercício de ombro'],
   ['Rosca martelo + press unilateral alternado (combinado)','2×10 por lado','carga leve; evitar se já fez combinação semelhante ou ombros fatigados'],
   ['Step-down lateral baixo + equilíbrio unipodal (corrida)','2×8 por perna','degrau baixo, joelho alinhado; apoio se necessário'],
   ['Caminhada lateral com miniband + elevação de panturrilha (corrida)','2×10 passos + 12 elevações','elástico leve; substituir panturrilha habitual'],
   ['Pallof press em pé + marcha estacionária (core corrida)','2×10 por lado','resistência leve, tronco estável; substituir core habitual']
  ];
  const existing=new Set(p[6].map(x=>String(x[0]).toLocaleLowerCase('pt-BR')));
  for(const x of candidates){
   const name=x[0].toLocaleLowerCase('pt-BR');
   if(!seen.has(name)&&!existing.has(name))p[6].push([x[0]+' (opcional 22/11)',x[1],x[2]+'; escolha até 3, sem somar todo o volume']);
  }
 }

 if(week<'2026-11-16')return p;
 for(const [exercise,di] of weeklyIdeasFor(week)){
  if((data.weeks[week]||{})[di]?.savedAt || activeHolidayDay(data,week,di))continue;
  if(p[di].some(x=>x[0].toLowerCase()===exercise[0].toLowerCase()))continue;
  const ix=p[di].findIndex(x=>/corrida|funcional|caminhada|cardio/i.test(x[0]));
  const at=ix<0?p[di].length:ix;
  p[di].splice(at,0,[exercise[0]+' (novidade da semana)',exercise[1],exercise[2]+'; opcional, não aumentar volume total']);
 }
 // Pedido específico para domingo 22/11: somente cardio e abdominal nas paralelas.
 // Não altera planos persistidos nem sessões já finalizadas.
 if(week==='2026-11-16' && !(data.weeks[week]||{})[6]?.savedAt){
  p[6]=[
   ['Cardio na esteira ou bicicleta','25–35 min','ritmo confortável, RPE 3–5/10; 5 min leves no início e no final'],
   ['Abdominal nas paralelas','3×10–12','peso corporal; descanso de 60 s; sem balanço']
  ];
 }
 // One-day workout request for Saturday 28 November; never modify completed records.
 if(week==='2026-11-23' && !(data.weeks[week]||{})[5]?.savedAt){
  const rows=p[5];
  const abs=rows.findIndex(x=>/abdominal (máquina|nas paralelas)/i.test(x[0]));
  const replacements=[['Face pull na polia','3×12','carga confortável; editável'],['Ponte de glúteos','3×12','peso corporal; execução controlada']];
  const missing=replacements.filter(x=>!rows.some(y=>y[0].toLowerCase().startsWith(x[0].toLowerCase())));
  if(abs>=0)rows.splice(abs,1,...missing);else rows.push(...missing);
  const guided=rows.findIndex(x=>/Corrida guiada (IBX Running|WeFlow)/.test(x[0]));
  const run=guided>=0?guided:rows.findIndex(x=>/corrida/i.test(x[0]));
  const video=['Corrida guiada WeFlow · progressiva','30 min','https://www.youtube.com/watch?v=zIVrNhv6sL8'];
  if(run>=0)rows.splice(run,1,video);else rows.push(video);
 }
 return p.map((rows,index)=>shapeForWorkout(week,index)?.rows ?? rows);
};
export const plan=()=>rawWorkoutPlan().map((rows,d)=>{
 const date=shift(week,d);
 if(date<'2026-12-30'||data.weeks[week]?.[d]?.savedAt)return rows;
 return rows.map((row,i)=>{
  if(!row[1]||data.productV2?.plans[week]?.[d]?.[i]?.reason?.startsWith('Semana de recuperação'))return row;
  const copy=[...row];
  copy[1]=threeSets(date,row[1]);
  return copy;
 });
});
export const record=(i:number):WeekRecord=>(data.weeks[week]||{})[i]||{};

export const VIDEO_GUIDES = [
 ['Corrida','WeFlow · corrida leve/intermediária (31 min)','https://www.youtube.com/watch?v=b-OECuAqzhY','Adaptação: caminhada 5–6, trote 8,5–9 e corrida 9,5–10 km/h; inclinação 1%'],
 ['Corrida','WeFlow · progressivo para elevar o metabolismo (30 min)','https://www.youtube.com/watch?v=zIVrNhv6sL8','Adaptação: 6 / 9 / 10 / 11–12 km/h; inclinação 1%; apenas uma sessão intensa por semana'],
 ['Corrida','WeFlow · corrida contínua na esteira (40 min)','https://www.youtube.com/watch?v=9f5G6aOXkIE','Adaptação: 6 km/h no aquecimento, 9–9,5 km/h no contínuo e 5–6 km/h no final; inclinação 1%'],
 ['Corrida','WeFlow · treino longo de caminhada e trote (48 min)','https://www.youtube.com/watch?v=Mx54Lj81a3M','Adaptação: trote/corrida conversável a 8,5–9,5 km/h; inclinação 1%; completar a distância sem tiros'],
 ['Corrida','WeFlow · HIIT 10 tiros (25 min)','https://www.youtube.com/watch?v=RRYCJ_XZA5w','Adaptação: caminhada 5–6 e tiros 11–12 km/h; reduzir para 6–8 tiros se RPE superar 8/10'],
 ['Pausas ativas','8 alongamentos para quem trabalha sentado','https://www.youtube.com/watch?v=Udne4_zbOxg','Vídeo identificado: TotalPass Brasil'],
 ['Pausas ativas','20 minutos para quem trabalha sentado','https://www.youtube.com/watch?v=XT19rwXVC0M','Vídeo identificado: Fisioterapia Diária']
];
export const OFFICE_BREAKS=[
 ['A cada 45–60 min','Levantar e caminhar','2 min','Movimente-se em ritmo confortável'],
 ['Meio da manhã','Pescoço, ombros e coluna torácica','4 min','Inclinação cervical suave, círculos de ombros e extensão torácica'],
 ['Depois do almoço','Caminhada leve','5 min','Caminhe pela casa ou corredor'],
 ['Meio da tarde','Quadril, peitoral e panturrilhas','5 min','Alongamento suave 20–30 s por lado, sem forçar']
];
type HubCategory = [string,string,number,[string,string][]?,string?];
export const CARDIO_CATS:HubCategory[]=[["Corrida leve","corrida leve esteira guiada",31,undefined,"https://www.youtube.com/watch?v=b-OECuAqzhY"],["Perda de gordura","caminhada corrida moderada esteira",30,undefined,"https://www.youtube.com/watch?v=zIVrNhv6sL8"],["Treino de 5 km","treino corrida 5 km esteira",40,undefined,"https://www.youtube.com/watch?v=9f5G6aOXkIE"],["Melhorar o pace","treino ritmo tempo run esteira",30,undefined,"https://www.youtube.com/watch?v=5JTKdB7Tkfo"],["Preparação 10 km","treino corrida 10 km resistência",48,undefined,"https://www.youtube.com/watch?v=Mx54Lj81a3M"],["HIIT e intervalados","treino intervalado esteira",25,undefined,"https://www.youtube.com/watch?v=RRYCJ_XZA5w"],["Bike Indoor","bike indoor baixo impacto",30],["Spinning","aula spinning bicicleta ergométrica",30]], COMPLEMENT_CATS:HubCategory[]=[["Funcional","treino funcional baixo impacto",15,[["Agachamento livre","3×12"],["Step-up","2×12"],["Flexão inclinada","2×12"]]],["Pilates","pilates estabilidade",15,[["Ponte de glúteos","3×12"],["Hundred adaptado","2×30 s"],["Clam shell","2×12"]]],["Yoga","yoga suave",15,[["Gato-vaca","2×10"],["Postura da criança","2×30 s"]]],["Alongamento","alongamento corpo inteiro",10,[["Alongamento de panturrilha","2×30 s"],["Alongamento peitoral","2×30 s"]]],["Core","treino core estabilidade",10,[["Dead bug","3×12"],["Bird dog","3×12"],["Prancha","3×30 s"]]],["Mobilidade e recuperação","mobilidade corpo inteiro",10,[["Rotação torácica","2×10"],["Mobilidade de tornozelo","2×12"]]]];
export let hubCategory='';
export const hubSearch=(q:string)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);

export let day = 0,
  tab = 'inicio';
export const navigationHistory:string[]=[];
data.extraActivities ||= [];
data.healthTracking ||= [];

export const CHALLENGE10_START='2026-11-18';
export const USER_RUN_20261121={date:'2026-11-21',url:'https://www.youtube.com/watch?v=5JTKdB7Tkfo',runMinutes:30,walkMinutes:10,totalMinutes:40,note:'Treino realizado em 21/11/2026: 30 min de corrida + 10 min de caminhada (40 min totais). Distância, pace e velocidades não informados.'};
export const CHALLENGE10_EASY=[30,35,35,30,40,40,45,35,40,30];
export const CHALLENGE10_INTERVALS=['6 × 1 min moderado','8 × 1 min moderado','6 × 2 min moderado','5 × 1 min moderado','6 × 2 min moderado','5 × 2 min forte controlado','6 × 2 min moderado','5 × 1 min moderado','4 × 3 min moderado','Trote leve opcional ou descanso'];
export const CHALLENGE10_LONG=[5,5.5,6,5,7,7.5,8,6.5,9,10];
data.challenge10k ||= {logs:{},moveToFriday:{}};
export let challenge10Week=0;
export const challenge10Date=(w:number,offset:number)=>shift(CHALLENGE10_START,w*7+offset);

export function render() {  if(tab!=='semana')stopWorkoutFocus();
  $('#beta-back').hidden=tab==='inicio';
  $('#beta-back').textContent=tab==='semana'?'← Início':'← Voltar';
 $('#tabs').innerHTML = ['inicio','semana','evolução','saúde','mais']
    .map(
      x =>
        '<button class="' +
        (tab === x ? 'selected' : '') +
        '" data-tab="' +
        x +
        '">' +
        {
          inicio: '⌂ Hoje',
          mais: '☰ Mais',
          semana: 'Minha semana',
          biblioteca: 'Biblioteca',
          vídeos: 'Vídeos + pausas', 
          histórico: 'Histórico',
          conquistas: '🏆 Conquistas',
          evolução: 'Evolução',
          alimentação: 'Alimentação',
          saúde: 'Saúde',
          ideias: 'Ideias + Bluefit',
          agenda: 'Agenda integrada',
          planejamento: 'Planejamento', 
        }[x] +
        '</button>'
    )
    .join('');
  if (tab === 'inicio') {
    renderHome();
    launch($('#content'),'fitness50',()=>Object.values(productData().series),()=>plan()[day].map(x=>x.join(' · ')).join('\n'));
  }
  if (tab === 'backup') renderBackup();
  if (tab === 'mais') renderMore();
  if (tab === 'atividade' || tab === 'corrida') renderActivity(tab === 'corrida');
  if (tab === 'semana') {renderWeek();restoreDraft();bindWorkoutFocus();
    const rows=plan()[day];
    if(!record(day).savedAt) document.querySelectorAll<HTMLButtonElement>('[data-product-set]').forEach(b=>{
      const i=Number(b.dataset.productSet), [name,dose,kg]=rows[i];
      const get=()=>Object.values(productData().series);
      const id=productData().plans[week]?.[day]?.[i]?.id??normalizeExercise(name)+':'+i;
      const pos=()=>1+Math.max(0,...get().filter(x=>x.week===week&&x.day===day&&x.exerciseId===id).map(x=>x.number));
      attach(b,name,get,shift(week,day),pos,parseInt(dose),Number(dose.match(/^[^×x]+[×x](\d+)(?:–(\d+))?/)?.slice(1).filter(Boolean).pop())||0,recordedLoadNumber(kg||''));
    });
  }
  if (tab === 'biblioteca') renderLibrary();
  if (tab === 'vídeos') renderGuides();
  if(tab==='complementares')renderHub(true);
  if (tab === 'histórico') renderHistory();
  if (tab === 'conquistas') $('#content').innerHTML=productData().gamification?rewards50():'<section class="panel"><p>Motivação desativada.</p><button data-go="produto" class="secondary">Abrir preferências</button></section>';
  if (tab === 'evolução') {renderProgress();$('#content').insertAdjacentHTML('afterbegin',shapeWeeklyReport());$('#content').insertAdjacentHTML('afterbegin','<p><button class="primary" data-go="produto">Cargas por exercício e metas</button></p>');}
  if (tab === 'alimentação') renderNutrition();
  if(tab==='saúde'){renderHealth();renderHealthTracking();$('#content').insertAdjacentHTML('afterbegin',healthNav());const sections=Array.from(document.querySelectorAll<HTMLElement>('#content>.panel'));sections.forEach((el,i)=>{if(i===0)return;el.hidden=healthSection==='Exames'?i===3:healthSection==='Medidas'?i===2:i===1||i===2;});const sel=document.querySelector<HTMLSelectElement>('#track-category');if(sel)sel.value=healthSection;}
  if (tab === 'ideias') renderIdeas();
  if (tab === 'agenda') renderAgenda();
  if (tab === 'planejamento') renderPlanning();
  if (tab === 'produto') renderProduct($('#content'),()=>go('semana'));
}
// Video-inspired plan, week of 16–22 November 2026 only.
// The existing saved exercise loads and completed sessions take precedence.
if (!data.videoRoutineNov16Applied) {
 const w='2026-11-16';
 const current=data.weekPlans[w] || PERSONAL_FREE_WEIGHTS_PLAN.map(d=>d.map(x=>[...x]));
 const target=[
  [
   ['Bicicleta ergométrica','8 min','nível 2; aquecimento'],
   ['Leg press','3×12','40 kg/lado + máquina'],
   ['Extensora','3×12','55 kg'],
   ['Flexora sentada','3×10','40 kg'],
   ['Abdutora','3×15','60 kg'],
   ['Adutora','3×15','60 kg'],
   ['Panturrilha máquina','3×15','35 kg']
  ],
  [
   ['Remada curvada com barra','3×10–12','34 kg'],
   ['Remada unilateral com halter','3×10–12','18 kg/lado'],
   ['Puxada com halter (pullover)','2×12','carga a definir com personal; alternativa à puxada na máquina'],
   ['Rosca direta com barra','3×10–12','20 kg'],
   ['Rosca alternada com halteres','2×12','8 kg/lado'],
   ['Agachamento sumô com halter','3×12','24 kg'],
   ['Stiff com barra','2×10–12','26 kg']
  ],
  [['Descanso e recuperação','Sem treino','mobilidade 5–8 min opcional']],
  [
   ['Supino reto com barra','3×8–12','carga editável com personal'],
   ['Supino inclinado com halteres','3×10–12','carga editável'],
   ['Crucifixo com halteres','2×12','carga editável; alternativa ao voador'],
   ['Desenvolvimento com halteres','3×10–12','8 kg/lado'],
   ['Elevação lateral com halteres','3×12','8 kg/lado'],
   ['Tríceps francês com halter','3×12','carga editável'],
   ['Tríceps testa com barra','2×10–12','carga editável']
  ],
  [
   ['Leg press','3×12','40 kg/lado + máquina'],
   ['Extensora','3×12','55 kg'],
   ['Flexora deitada','3×12','45 kg'],
   ['Flexora sentada','3×10','40 kg'],
   ['Glúteo na máquina (coice)','2×12/lado','carga a definir; substitui parte dos acessórios'],
   ['Abdutora','3×15','60 kg'],
   ['Panturrilha máquina','3×15','35 kg'],
   ['Funcional 18h50 (opcional)','30 min','reduzir musculação se participar']
  ],
  [
   ['Supino máquina','3×10–12','40 kg'],
   ['Peitoral dorsal máquina (voador)','3×12','40 kg; confirmar equipamento'],
   ['Puxada alta máquina','3×12','38 kg'],
   ['Remada sentada máquina','3×12','25 kg'],
   ['Peitoral dorsal máquina (inverso)','2×12','40 kg; confirmar configuração'],
   ['Rosca Scott máquina','3×12','27 kg'],
   ['Tríceps polia','3×12','31 kg'],
   ['Abdominal nas paralelas','3×10','peso corporal']
  ],
  [
   ['Corrida contínua confortável ou descanso','30–40 min','ritmo de conversa; descansar se pernas cansadas'],
   ['Mobilidade leve','5–8 min','opcional']
  ]
 ];
 const saved=data.weeks[w]||{};
 const previousByName:Record<string,string>={};
 for(const rows of [current,...Object.values(data.weekPlans).flat()]){
  if(!Array.isArray(rows))continue;
  for(const x of rows)if(Array.isArray(x)&&typeof x[0]==='string'&&typeof x[2]==='string'&&x[2]&&!previousByName[x[0]])previousByName[x[0]]=x[2];
 }
 for(let i=0;i<7;i++){
  if(saved[i]?.savedAt)continue;
  current[i]=target[i].map(([name,reps,load])=>{
   const same=(current[i]||[]).find(x=>x[0]===name);
   return [name,reps,same?.[2]||previousByName[name]||load];
  });
 }
 data.weekPlans[w]=current;
 data.videoRoutineNov16Applied=true;
 save();
}
// Leg-day adaptation from the uploaded video (17 Nov 2026).
// Friday is the machine-based leg day; preserve completed sessions and saved loads.
if(!data.legVideoNov17Applied){
 const w='2026-11-16',d=4;
 const completed=!!data.weeks?.[w]?.[d]?.savedAt;
 const plan=data.weekPlans[w];
 if(plan&&!completed){
  const previous=plan[d]||[];
  const loads:Record<string,string>={};
  for(const dayRows of plan)for(const x of dayRows)if(Array.isArray(x)&&x[0]&&x[2]&&!(x[0] in loads))loads[x[0]]=x[2];
  const pick=(name:string,reps:string,load:string)=>{
   const existing=previous.find(x=>x[0]===name);
   return [name,reps,existing?.[2]||loads[name]||load];
  };
  plan[d]=[
   pick('Bicicleta ergométrica','5–8 min','aquecimento leve'),
   pick('Agachamento no Smith','3×8–10','definir com personal; carga editável'),
   pick('Leg press','3×10–12','40 kg/lado + máquina'),
   pick('Extensora','3×12','55 kg'),
   pick('Flexora deitada','3×10–12','45 kg'),
   pick('Elevação pélvica na máquina','3×10–12','carga inicial a definir'),
   pick('Abdutora','2×12–15','60 kg'),
   pick('Panturrilha máquina','3×15','35 kg'),
   pick('Funcional 18h50 (opcional)','30 min','reduzir volume de musculação se participar')
  ];
  data.weekPlans[w]=plan;
 }
 data.legVideoNov17Applied=true;
 save();
}
// User preference 17 Nov: 12 reps for every strength exercise.
// Last week's recorded load is preferred; if absent, retain current known load.
// Never rewrite a completed workout or its actual per-set performance.
if(!data.standard12Nov17Applied){
 const w='2026-11-16',prev='2026-11-09';
 const current=data.weekPlans[w];
 if(current){
  const oldPlan=data.weekPlans[prev]||[];
  const previousLoads:Record<string,string>={};
  oldPlan.forEach((rows,d)=>rows?.forEach((x,i)=>{
   const rec=data.weeks?.[prev]?.[d]||{};
   const actual=rec['load'+i];
   if(x?.[0]&&actual&&!previousLoads[x[0]])previousLoads[x[0]]=actual;
  }));
  const isStrength=(name:string)=>!/corrida|caminhada|bicicleta|funcional|descanso|mobilidade|alongamento|aquecimento|esteira|bike|cardio/i.test(name);
  current.forEach((rows,d)=>{
   if(data.weeks?.[w]?.[d]?.savedAt)return;
   rows.forEach((x,i)=>{
    if(!isStrength(x[0]))return;
    const match=String(x[1]||'').match(/^(\d+)\s*[×xX]/);
    if(match)x[1]=match[1]+'×12';
    const old=previousLoads[x[0]];
    if(old)x[2]=old;
    const r=data.weeks?.[w]?.[d];
    if(r&&!r.savedAt){
     if(match){r['reps'+i]=match[1]+'×12';r['repsOnly'+i]='12';}
     if(old&&!r['load'+i])r['load'+i]=old;
    }
   });
  });
  data.weekPlans[w]=current;
 }
 data.standard12Nov17Applied=true;
 save();
}

export const ACETI_TIPS=[
 ['Organização semanal','Distribuir volume, recuperar e progredir cargas; não há divisão perfeita para todos.','https://pictame.com/en/discover/hashtag/treino'],
 ['Pernas','Agachamento no Smith e leg press são exemplos de combinação; a escolha depende de técnica, equipamento e recuperação.','https://www.kwai.com/@breno.aceti'],
 ['Costas e bíceps','Priorizar puxadas/remadas controladas e evitar balanço; usar variações de rosca com propósito.','https://www.kwai.com/@breno.aceti'],
 ['Abdômen','Controle, amplitude e progressão importam; exercícios não isolam completamente abdômen superior ou inferior.','https://www.findglocal.com/US/New-York/1190071527511738/Breno.aceti']
];
export const ACETI_FOOD=[
 ['Café da manhã','Pão com dois ovos, café sem açúcar e fruta','Adaptação de exemplos públicos: pão com ovo pode fazer parte da rotina'],
 ['Almoço','Arroz, feijão, frango ou peixe e legumes','Adaptação: arroz com feijão e proteínas simples'],
 ['Lanche','Banana com aveia e chia; ou pipoca caseira e fruta','Adaptação sem laticínios; observar fome e porções'],
 ['Jantar','Arroz e feijão com carne magra e salada; ou wrap com frango e vegetais','Adaptação ao padrão alimentar do Fitness 50']
];

export let healthSection='Exames';export function healthNav(){return '<section class="panel"><h2>Saúde e bem-estar</h2><div class="health-nav">'+['Exames','Sono','Dieta','Medidas'].map(x=>'<button data-health-section="'+x+'" class="'+(healthSection===x?'active':'')+'">'+x+'</button>').join('')+'</div></section>';}

document.addEventListener('change', e => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement || t instanceof HTMLSelectElement)) return;
  if (t.id === 'library-muscle') { data.libraryMuscle = t.value; save(); renderLibrary(); }
  if (t.id === 'library-equipment') { data.libraryEquipment = t.value; save(); renderLibrary(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.id === 'library-search') {
    const pos = t.selectionStart;
    data.libraryQuery = t.value;
    renderLibrary();
    const next = $<HTMLInputElement>('#library-search');
    next.focus();
    next.setSelectionRange(pos, pos);
  }
});
async function removeWithUndo<T>(list: T[] | undefined, index: number, label: string) {
  const item = list?.[index];
  if (!list || !item || !(await ask('Excluir ' + label + '?','Excluir registro'))) return;
  const currentIndex = list.indexOf(item);
  if (currentIndex < 0) return;
  list.splice(currentIndex,1);
  if (!save()) {
    list.splice(currentIndex,1,item);
    return;
  }
  render();
  notify('Registro excluído.', () => {
    if (!list.includes(item)) list.splice(Math.min(currentIndex,list.length),0,item);
    save();
    render();
  });
}

document.addEventListener('click', async e => {
  const t = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button') : null;
  if (!t) return;
  if(t.id==='beta-back'){if(tab==='semana'&&dirty)keepDraft();tab=navigationHistory.pop()||'inicio';render();return;}
  if(t.dataset.hubCategory){hubCategory=t.dataset.hubCategory;render();return;}
 if(t.dataset.hubAdd){const [n,d,u]=JSON.parse(t.dataset.hubAdd);const w=monday(new Date()),di=(new Date().getDay()+6)%7;if(data.weeks?.[w]?.[di]?.savedAt){notify('Treino já salvo. Use Adicionar atividade para registrar extras.');return;}const p=(data.weekPlans[w]||PERSONAL_FREE_WEIGHTS_PLAN).map(x=>x.map(y=>[...y]));if(p[di].some(x=>x[0]===n)){notify('Já adicionado.');return;}p[di].push([n,d,u||'ajustar']);data.weekPlans[w]=p;save();week=w;day=di;go('semana');return;}
 if(t.dataset.go){
  if(t.dataset.go==='biblioteca')libraryFromWorkout=tab==='semana';
  if(t.hasAttribute('data-today')){
    if(tab==='semana'&&dirty)keepDraft();
    dirty=false;
    const now=new Date();
    week=monday(now);
    day=(now.getDay()+6)%7;
  }
  go(t.dataset.go);
  return;
 }
 if(t.hasAttribute('data-update-controls')){$('#check-update').focus();return;}
  if(t.id==='save-extra-activity'){
    const minutes=Number($<HTMLInputElement>('#extra-minutes').value),date=$<HTMLInputElement>('#extra-date').value;
    if(!(minutes>0)||!date){notify('Informe data e duração válida.');return;}
    const type=$<HTMLSelectElement>('#extra-type').value;
    const notes=treadmillNotes($('#content'),$<HTMLTextAreaElement>('#extra-notes').value.trim(),type);
    if(notes===null)return;
    const dateTime=new Date(date+'T12:00:00');
    const activity={type,date,week:monday(dateTime),day:(dateTime.getDay()+6)%7,minutes,notes,savedAt:new Date().toISOString()};
    data.extraActivities.push(activity);
    if (!save()) {
      data.extraActivities.splice(data.extraActivities.indexOf(activity),1);
      return;
    }
    notify('Atividade salva neste aparelho.');
    tab='semana';render();return;
  }
  if(t.id==='save-health-tracking'){
    const name=$<HTMLInputElement>('#track-name').value.trim(),value=$<HTMLInputElement>('#track-value').value.trim(),unit=$<HTMLInputElement>('#track-unit').value.trim(),date=$<HTMLInputElement>('#track-date').value;
    if(!name||!value||!unit||!date){notify('Preencha indicador, valor, unidade e data.');return;}
    data.healthTracking.push({category:$<HTMLInputElement>('#track-category').value,name,value,unit,date,notes:$<HTMLInputElement>('#track-notes').value.trim()});
    save();render();return;
  }
  if(t.dataset.libraryMuscleChip){data.libraryMuscle=t.dataset.libraryMuscleChip;save();renderLibrary();return;}
  if(t.dataset.planningDay!==undefined){day=Number(t.dataset.planningDay);go('semana');return;}
  if(t.dataset.healthSection){healthSection=t.dataset.healthSection;render();return;}
  if(t.dataset.historyDate){document.querySelectorAll<HTMLDetailsElement>('[data-history-group]').forEach(el=>el.open=el.dataset.historyGroup===t.dataset.historyDate);return;}
  if (t.dataset.challengeNav) {challenge10Week=Math.max(0,Math.min(9,challenge10Week+Number(t.dataset.challengeNav)));render();return;}
  if (t.dataset.challengeSwitch) {const c=data.challenge10k;c.moveToFriday[challenge10Week]=!c.moveToFriday[challenge10Week];save();render();return;}
  if (t.dataset.saveRun) {
   const parent=t.closest('article'), fields:Record<string,string>={};
   if(!parent)return;
   parent.querySelectorAll<HTMLInputElement>('[data-run-field]').forEach(el=>fields[el.dataset.runField!]=el.value.trim());
   if (!completeRunMetrics(fields)) return;
   data.challenge10k.logs[challenge10Week+':'+t.dataset.saveRun]={...fields,completed:!!parent.querySelector<HTMLInputElement>('[data-run-completed]')?.checked,savedAt:new Date().toISOString()};
   save();render();return;
  }
  if (t.dataset.tab) {
    go(t.dataset.tab);
  }
  if (t.dataset.day!==undefined) {
    if(tab==='semana'&&dirty)keepDraft();day = Number(t.dataset.day);
    render();
  }
  if (t.id === 'prev-week' || t.id === 'next-week') {
    if(tab==='semana'&&dirty)keepDraft();week=shift(week,t.id === 'prev-week' ? -7 : 7);
    day=0;
    render();
    return;
  }
  
  
  if (t.id === 'library-search' || t.id === 'library-muscle' || t.id === 'library-equipment') return;
  if (t.dataset.libraryAdd !== undefined) {
    const x = libraryCatalog()[Number(t.dataset.libraryAdd)];
    if (!x) return;
    const targetWeek=libraryFromWorkout?week:monday(new Date()),targetDay=libraryFromWorkout?day:(new Date().getDay()+6)%7;
    if(data.productV2?.plans[targetWeek]){notify('Edite o plano aprovado em Planejar semana para incluir este exercício.');return;}
    if(data.weeks?.[targetWeek]?.[targetDay]?.savedAt){notify('O treino de hoje já foi salvo. Registre exercícios adicionais em atividades extras para preservar o histórico.');return;}
    const current=(data.weekPlans[targetWeek]||PERSONAL_FREE_WEIGHTS_PLAN).map(d=>d.map(y=>[...y]));
    const shape = shapeForWorkout(targetWeek,targetDay);
    if(shape) current[targetDay] = shape.rows.map(row=>[...row]);
    if(current[targetDay].some(y=>libraryNormalize(y[0])===libraryNormalize(x[0]))){notify('Este exercício já está no treino de hoje.');return;}
    current[targetDay].push([x[0],x[1]==='Cardio'?'15 min':'3×12',x[2]==='Peso corporal'?'peso corporal':'ajustar']);
    data.weekPlans[targetWeek]=current;
    if(shape) (data.shape3dCustomDays ??= {})[targetWeek+':'+targetDay]=true;
    save();
    const p=productData(),name=libraryNormalize(x[0]);
    commitProduct({...p,recent:[name,...p.recent.filter(item=>item!==name)].slice(0,25)});
    notify('Exercício adicionado ao treino selecionado.');
    week=targetWeek;day=targetDay;go('semana');
    return;
  }
  if (t.id === 'propose-week') {go('produto');return;}
  if (t.id === 'approve-week') {const n=shift(week,7),p=(data.proposals||{})[n];if(p&&canEditProductWeek(n)&&!data.productV2?.plans[n]){data.weekPlans[n]=p.plan;delete data.proposals[n];save();tab='planejamento';render();}}
  if (t.id === 'reject-week') {delete data.proposals[shift(week,7)];save();render();}
  if (t.id === 'add-extra') { $('#extra-list').insertAdjacentHTML('beforeend',extraExerciseHTML()); keepDraft(); return; }
  if (t.classList.contains('remove-extra')) { t.closest('.extra-exercise')?.remove(); keepDraft(); return; }
  if(t.dataset.productSet!==undefined&&tab==='semana'){
    const index=Number(t.dataset.productSet),row=plan()[day]?.[index];
    const card=t.closest('.workout-exercise');
    if(!row||!card)return;
    const p=productData();
    const exerciseId=p.plans[week]?.[day]?.[index]?.id??normalizeExercise(row[0])+':'+index;
    const prefix=week+':'+day+':'+exerciseId+':';
    const completed=Object.values(p.series).filter(entry=>entry.id.startsWith(prefix));
    const number=Math.max(0,...completed.map(entry=>entry.number))+1;
    const sets=numberInput(card.querySelector<HTMLInputElement>('[data-sets]')?.value)??(parseInt(row[1])||0);
    if(!sets||number>sets){notify('Todas as séries planejadas já foram registradas.');return;}
    const reps=numberInput(card.querySelector<HTMLInputElement>('[data-set-reps="'+index+':'+(number-1)+'"]')?.value)??numberInput(card.querySelector<HTMLInputElement>('[data-reps]')?.value);
    const loadRaw=card.querySelector<HTMLInputElement>('[data-set-load="'+index+':'+(number-1)+'"]')?.value||
      card.querySelector<HTMLInputElement>('[data-load]')?.value;
    const load=numberInput(loadRaw?.replace(/\s*kg$/i,''));
    const id=prefix+number;
    const effort=readSetEffort(card);
    if(!effort)return;
    const line:Line|undefined=t.dataset.line?JSON.parse(t.dataset.line):undefined;
    const entry={id,week,day,exerciseId,name:row[0],number,reps,load,...effort,...line,at:new Date().toISOString()};
    if(!commitProduct({...p,series:{...p.series,[id]:entry}}))return;
    if(line){
      delete t.dataset.line;
      for(const k of ['reps','load','rir'] as const){
        const field=card.querySelector<HTMLInputElement>('[data-set-'+k+'="'+index+':'+(number-1)+'"]');
        if(field)field.value=String(entry[k]??'');
      }
      keepDraft();
    }
    card.querySelectorAll<HTMLInputElement>('[data-rpe], [data-rir]').forEach(input=>{input.value='';});
    const checkbox=card.querySelector<HTMLInputElement>('[data-done]');
    if(checkbox&&number>=sets){checkbox.checked=true;keepDraft();}
    t.textContent='Registrar série concluída ('+number+' de '+sets+' salvas)';
    t.disabled=number>=sets;
    if (number < sets) startExerciseRest(card);
    notify(p.gamification&&isPersonalRecord(Object.values(p.series),entry)?'Série salva. Nova maior carga registrada para este exercício.':'Série '+number+' salva neste aparelho.');
    return;
  }
  if (t.id === 'save-workout') {
    const r = {...record(day)};
    document
      .querySelectorAll<HTMLInputElement>('[data-done]')
      .forEach(el => (r['done' + el.dataset.done] = el.checked));
    document.querySelectorAll<HTMLInputElement>('[data-sets]').forEach(el => (r['sets' + el.dataset.sets] = el.value));
    document.querySelectorAll<HTMLInputElement>('[data-reps]').forEach(el => {
      const i=el.dataset.reps;
      r['repsOnly'+i]=el.value;
      r['reps'+i]=r['sets'+i] ? r['sets'+i]+'×'+el.value : el.value;
    });
    document
      .querySelectorAll<HTMLInputElement>('[data-load]')
      .forEach(el => (r['load' + el.dataset.load] = el.value));
    document.querySelectorAll<HTMLInputElement>('[data-cardio-field]').forEach(el=>{
      const [i,key]=el.dataset.cardioField!.split(':');
      r['cardio'+i] = {...r['cardio'+i], [key]: el.value.trim()};
    });
    document.querySelectorAll<HTMLElement>('[data-set-rows]').forEach(el=>{
      const i=el.dataset.setRows;
      const count=el.querySelectorAll('[data-set-reps]').length;
      const prior=r['individualSets'+i]||[];
      const rows=Array.from({length:count},(_,j)=>({
        reps:el.querySelector<HTMLInputElement>('[data-set-reps="'+i+':'+j+'"]')?.value.trim()||'',
        load:el.querySelector<HTMLInputElement>('[data-set-load="'+i+':'+j+'"]')?.value.trim()||'',
        rir:el.querySelector<HTMLInputElement>('[data-set-rir="'+i+':'+j+'"]')?.value.trim()||''
      }));
      r['individualSets'+i]=rows.some(x=>x.reps||x.load||x.rir)?rows:prior;
    });
    r.effort = Number($<HTMLInputElement>('#effort').value);
    r.duration = $<HTMLInputElement>('#duration').value;
    r.notes = $<HTMLInputElement>('#notes').value;
    r.extras = Array.from(document.querySelectorAll('.extra-exercise')).map(el=>({name:(el.querySelector<HTMLInputElement>('.extra-name')?.value ?? '').trim(),reps:(el.querySelector<HTMLInputElement>('.extra-reps')?.value ?? '').trim(),load:(el.querySelector<HTMLInputElement>('.extra-load')?.value ?? '').trim(),notes:(el.querySelector<HTMLInputElement>('.extra-notes')?.value ?? '').trim()})).filter(x=>x.name);
    r.activityType = $<HTMLInputElement>('#activity-type').value;
    r.distance = $<HTMLInputElement>('#distance').value;
    const weekPlans = r.savedAt ? data.weekPlans : {
      ...data.weekPlans,
      [week]: (data.weekPlans[week] ?? DAYS.map(([, , exercises]) => exercises)).map(
        (items,index) => index === day ? plan()[day] : items
      ),
    };
    r.savedAt = new Date().toISOString();
    const weeks = {...data.weeks, [week]: {...data.weeks[week], [day]:r}};
    keepDraft();
    if (!save({...data,weeks,weekPlans})) return;
    data.weeks = weeks;
    data.weekPlans = weekPlans;
    clearSavedDraft();
    dirty=false;
    render();
    notify('Treino de ' + shift(week,day).split('-').reverse().join('/') + ' salvo neste aparelho.');
  }
  if (t.dataset.agendaDay !== undefined) { data.agendaDay=Number(t.dataset.agendaDay); save(); render(); }
  if (t.id === 'save-class') {
    const name=$<HTMLInputElement>('#class-name').value.trim(), time=$<HTMLInputElement>('#class-time').value;
    if (!name || !time) { notify('Informe modalidade e horário confirmado.'); return; }
    (data.bluefitClasses ||= []).push({name,day:$<HTMLInputElement>('#class-day').value,time});
    save(); render();
  }
  if (t.dataset.removeClass !== undefined) {
    await removeWithUndo(data.bluefitClasses,Number(t.dataset.removeClass),'esta aula da agenda');
  }
  if (t.id === 'save-food') {
    data.nutrition = {date: $<HTMLInputElement>('#food-date').value, notes: $<HTMLInputElement>('#food-notes').value};
    save(); notify('Registro alimentar salvo.');
  }
  if (t.id === 'save-profile') {
    const p = data.profile || {};
    document.querySelectorAll<HTMLInputElement>('[data-profile]').forEach(el=>p[el.dataset.profile!]=el.value);
    data.profile=p; data.weight=p.weight; data.waist=p.waist;
    save(); notify('Perfil e medidas salvos.');
  }
  if (t.id === 'save-lab') {
    const name=$<HTMLInputElement>('#lab-name').value.trim(), value=$<HTMLInputElement>('#lab-value').value.trim(), date=$<HTMLInputElement>('#lab-date').value;
    if (!name || !value || !date) { notify('Preencha data, nome e resultado do exame.'); return; }
    (data.labs ||= []).push({date,name,value,unit:$<HTMLInputElement>('#lab-unit').value,reference:$<HTMLInputElement>('#lab-reference').value,notes:$<HTMLInputElement>('#lab-notes').value});
    save(); render();
  }
  if (t.dataset.deleteLab !== undefined) {
    await removeWithUndo(data.labs,Number(t.dataset.deleteLab),'este resultado de exame');
  }
  if (t.id === 'save-measures') {
    data.waist = $<HTMLInputElement>('#waist').value;
    data.weight = $<HTMLInputElement>('#weight').value;
    (data.healthTracking ||= []).push({category:'Medidas',name:'Cintura',value:String(data.waist),unit:'cm',date:iso(new Date()),notes:'Evolução'},{category:'Medidas',name:'Peso',value:String(data.weight),unit:'kg',date:iso(new Date()),notes:'Evolução'});save();
    notify('Medidas salvas neste aparelho.');
  }
  if (t.id === 'export') {
    if (!storageReadable) {
      try {
        const original = localStorage.getItem(KEY);
        if (original !== null) downloadBackup(original,'fitness50-dados-originais.json');
      } catch { notify('O armazenamento original está inacessível neste navegador.'); }
    } else {
      downloadBackup(serializeBackup(data), 'fitness50-dados.json');
      try{localStorage.setItem(KEY+'-last-export',new Date().toISOString());}catch{/* download já iniciado */}
      const reminder=document.getElementById('backup-reminder');
      if(reminder)reminder.hidden=true;
    }
  }
  if (t.id === 'import-backup') $('#backup-file').click();
  if (t.dataset.recoveryKey !== undefined) {
    const key = decodeURIComponent(t.dataset.recoveryKey);
    if (key.startsWith(KEY + '-pre-import-')||key.startsWith(KEY + '-daily-')) {
      const previous = localStorage.getItem(key);
      if (previous !== null) downloadBackup(previous,'fitness50-' + key.slice(KEY.length + 1).replace(/:/g,'-') + '.json');
    }
  }
  if (t.id === 'export-previous-backup') {
    const previous = localStorage.getItem(KEY + '-pre-import');
    if (previous !== null) downloadBackup(previous, 'fitness50-antes-da-importacao.json');
  }
});
document.addEventListener('input', e => {
  if (!(e.target instanceof HTMLElement)) return;
  if(tab==='semana'&&e.target.closest('#content')){dirty=true;keepDraft();}
  if (e.target instanceof HTMLInputElement && e.target.id === 'effort')
    $('#effort-label').textContent = e.target.value + '/10';
});

document.addEventListener('change', event => {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.id === 'backup-file' && input.files?.length) {
    void restoreBackup(KEY, input.files[0], $<HTMLElement>('#backup-status'));
    input.value = '';
  }
});

export const originalMetrics=new WeakMap<HTMLInputElement,string>();
document.addEventListener('focusin',e=>{const t=e.target;if(tab!=='semana'||!(t instanceof HTMLInputElement)||!t.matches('[data-sets],[data-reps],[data-load]')||t.disabled||t.readOnly)return;originalMetrics.set(t,t.value);t.value='';});
document.addEventListener('focusout',e=>{const t=e.target;if(!(t instanceof HTMLInputElement)||!originalMetrics.has(t))return;if(!t.value.trim())t.value=originalMetrics.get(t) ?? '';originalMetrics.delete(t);if(tab==='semana'&&dirty)keepDraft();});
function openRunLink() {
  if (location.hash !== '#corrida' || tab === 'corrida') return;
  if (tab === 'semana' && dirty) keepDraft();
  dirty = false;
  const now = new Date();
  week = monday(now);
  day = (now.getDay() + 6) % 7;
  go('corrida');
}
window.addEventListener('hashchange', openRunLink);
if (location.hash === '#corrida') openRunLink();
else render();
initProductCloud();

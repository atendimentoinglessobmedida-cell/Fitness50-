import './styles.css';
import { backupControls, downloadBackup, restoreBackup } from './backup';

const DAYS = [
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
const KEY = 'fitness50-v1';
const stored = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
};
let data = stored();
const save = () => {try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){alert('Falha ao salvar. Exporte seus dados.');}};
try{const original=localStorage.getItem(KEY);if(original&&!localStorage.getItem('fitness50-backup-20261121'))localStorage.setItem('fitness50-backup-20261121',original);}catch(e){console.warn(e)}
const DRAFT_KEY='fitness50-draft-v3';let dirty=false;
function keepDraft(){if(tab!=='semana'||!document.querySelector('#exercise-list'))return;const fields=Array.from(document.querySelectorAll('#content input,#content textarea,#content select')).map(el=>({value:el.value,checked:el.checked}));try{localStorage.setItem(DRAFT_KEY,JSON.stringify({id:week+':'+day,fields}));dirty=true;}catch(e){console.warn(e)}}
function restoreDraft(){try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');if(!d||d.id!==week+':'+day)return;document.querySelectorAll('#content input,#content textarea,#content select').forEach((el,i)=>{if(!d.fields[i])return;if(el.type==='checkbox')el.checked=d.fields[i].checked;else el.value=d.fields[i].value;});dirty=true;}catch(e){console.warn(e)}}
function go(next){if(tab==='semana'&&dirty)keepDraft();if(tab!==next)navigationHistory.push(tab);tab=next;render();window.scrollTo(0,0)}
window.addEventListener('beforeunload',()=>{if(tab==='semana'&&dirty)keepDraft()});
const $ = s => document.querySelector(s);
const escapeHTML = s =>
  String(s).replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]
  );
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const shift=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n));};
const monday=d=>{const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x);};
let week=monday(new Date());
data.weeks ||= {};data.weekPlans ||= {};
if(!data.legacyMigrated){const old={};for(let i=0;i<7;i++)if(data['day'+i]?.savedAt)old[i]=JSON.parse(JSON.stringify(data['day'+i]));if(Object.keys(old).length)data.weeks['2026-11-02']={...data.weeks['2026-11-02'],...old};data.legacyMigrated=true;save();}
data.progression ||= {sessions:0,minutes:0,distanceKm:0,byExercise:{},consolidated:[]};
function consolidate(w){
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
const today=monday(new Date()),past=Object.keys(data.weeks).filter(w=>w<today).sort();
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
   if (!(data.weeks[w]||{})[d]?.savedAt) {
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
const PPL_PLAN = [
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
const RUN_CYCLE = [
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
const HYPERTROPHY_PUSH=[
 ['Supino máquina','3×8–12','32 kg na mesma máquina; 2–3 repetições em reserva'],
 ['Supino inclinado','3×8–12','ajustar; foco peitoral superior'],
 ['Fly máquina','2×12–15','24 kg total somente se mesma máquina'],
 ['Desenvolvimento ombros','2×8–12','8–10 kg/lado conforme técnica'],
 ['Elevação lateral','3×12–15','8 kg/lado ou reduzir para boa execução'],
 ['Tríceps polia','3×10–12','32 kg na mesma polia'],
 ['Tríceps unilateral','2×12–15','carga confortável']
];
const HYPERTROPHY_PULL=[
 ['Remada curvada','3×8–12','34 kg se técnica boa'],
 ['Puxada alta','3×8–12','32 kg na mesma máquina'],
 ['Remada unilateral','2×10–12','18 kg/lado'],
 ['Face pull','2×12–15','carga técnica; sem compensação'],
 ['Rosca direta barra','3×10–12','20 kg'],
 ['Rosca alternada','2×10–12','8 kg/lado'],
 ['Corrida leve opcional','15–20 min','ritmo de conversa RPE 3–4/10; após personal; omitir se cansado']
];
const HYPERTROPHY_FRIDAY=[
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
const PPL_CORRECTED = [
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
const PPL_LABELS=['PUSH A · peito, ombros e tríceps','PULL A · costas e bíceps','Descanso e recuperação','LEGS A · pernas com personal','PUSH + PULL B · superiores','LEGS B · pernas e core','Corrida leve ou descanso'];
// New user-approved schedule: personal days use dumbbells and bars exclusively.
const PERSONAL_FREE_WEIGHTS_PLAN = [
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
const PERSONAL_FREE_WEIGHTS_LABELS=[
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
 const isDone=i=>Boolean((data.weeks[w]||{})[i]?.savedAt);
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
const OPTIONAL_RUN_NAMES=/corrida|fartlek|intervalad|trote|desaquecimento/i;
const optionalRunningFor=(w,i)=>{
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
const cardioEntry=(w,i)=>{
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
const absByDay={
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
const WEEKLY_IDEAS=[
 [['Face pull na polia','2×12–15','leve; técnica controlada'],5],
 [['Pallof press na polia','2×10 por lado','core anti-rotação; substituir outro core se necessário'],6],
 [['Terra romeno com halteres','2×8–10','carga leve; aprender técnica com personal antes'],4],
 [['Remada unilateral apoiada','2×10–12','carga moderada; evitar duplicar volume de costas'],5],
 [['Step-up em caixa baixa','2×10 por perna','altura confortável; substituir outro exercício de pernas'],4],
 [['Elevação de panturrilha unilateral','2×12 por perna','apoio estável; substituir panturrilha habitual'],6],
 [['Caminhada inclinada moderada','15–20 min','substitui corrida opcional, não soma cardio'],6]
];
const weeklyIdeasFor=w=>{
 const start=Date.parse(w+'T00:00:00Z'),base=Date.parse('2026-11-09T00:00:00Z');
 const idx=Math.max(0,Math.floor((start-base)/604800000));
 const a=(idx*2)%WEEKLY_IDEAS.length,b=(idx*2+1)%WEEKLY_IDEAS.length;
 return [WEEKLY_IDEAS[a],WEEKLY_IDEAS[b]];
};
const plan=()=>{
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
  if((data.weeks[week]||{})[di]?.savedAt)continue;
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
  const guided=rows.findIndex(x=>x[0]==='Corrida guiada IBX Running');
  const run=guided>=0?guided:rows.findIndex(x=>/corrida/i.test(x[0]));
  const video=['Corrida guiada IBX Running','30 min','https://www.youtube.com/watch?v=9TxO3D0169Q'];
  if(run>=0)rows.splice(run,1,video);else rows.push(video);
 }
 return p;
};
const record=i=>(data.weeks[week]||{})[i]||{};
function propose(){const next=shift(week,7),rs=Object.values(data.weeks[week]||{});data.proposals ||= {};data.proposals[next]={plan:plan().map(d=>d.map(x=>[...x])),message:'Base: '+rs.length+' registros, '+rs.reduce((n,r)=>n+(r.extras||[]).length,0)+' exercícios extras e '+rs.filter(r=>Number(r.effort)>=8).length+' sessões intensas. Cargas mantidas, sem progressão automática; quarta de recuperação, personal terça/quinta e funcional sexta. Revise antes de aprovar.'};save();render();}
const VIDEO_GUIDES = [
 ['Corrida','Técnica e postura de corrida','https://www.youtube.com/results?search_query=educativos+tecnica+de+corrida+postura+brasil','Busca de videoaulas: postura, braços e passada'],
 ['Corrida','Aquecimento antes de correr','https://www.youtube.com/results?search_query=aquecimento+dinamico+antes+de+correr+educativos','Busca de demonstrações de aquecimento dinâmico'],
 ['Corrida','Fartlek: forte e leve','https://www.youtube.com/results?search_query=treino+fartlek+corrida+como+fazer','Apoio para a sexta-feira da semana 1'],
 ['Corrida','Intervalados de 200 m','https://www.youtube.com/results?search_query=treino+intervalado+200+metros+corrida','Apoio para a sexta-feira da semana 2'],
 ['Corrida','Intervalados de 500 m','https://www.youtube.com/results?search_query=treino+intervalado+500+metros+corrida','Apoio para a sexta-feira da semana 3'],
 ['Pausas ativas','8 alongamentos para quem trabalha sentado','https://www.youtube.com/watch?v=Udne4_zbOxg','Vídeo identificado: TotalPass Brasil'],
 ['Pausas ativas','20 minutos para quem trabalha sentado','https://www.youtube.com/watch?v=XT19rwXVC0M','Vídeo identificado: Fisioterapia Diária']
];
const OFFICE_BREAKS=[
 ['A cada 45–60 min','Levantar e caminhar','2 min','Movimente-se em ritmo confortável'],
 ['Meio da manhã','Pescoço, ombros e coluna torácica','4 min','Inclinação cervical suave, círculos de ombros e extensão torácica'],
 ['Depois do almoço','Caminhada leve','5 min','Caminhe pela casa ou corredor'],
 ['Meio da tarde','Quadril, peitoral e panturrilhas','5 min','Alongamento suave 20–30 s por lado, sem forçar']
];
const SPOTIFY_FITNESS_SUGGESTIONS=[
 ['Quarta · mobilidade','Yoga with Kassandra','Yoga leve e mobilidade, 10–20 min; substitui core se estiver cansado','https://open.spotify.com/search/Yoga%20with%20Kassandra'],
 ['Quarta ou domingo · pilates','Pilates Body by Raven','Pilates e estabilidade, 10–20 min; preferir intensidade leve','https://open.spotify.com/search/Pilates%20Body%20by%20Raven'],
 ['Sábado ou domingo · core','Chloe Ting Home Workouts','Aula curta de core, 10–15 min; substituir abdominais, não somar automaticamente','https://open.spotify.com/search/Chloe%20Ting%20Home%20Workouts'],
 ['Em casa · técnica de força','Peloton Strength','Força com halteres ou peso corporal; consultar equipamento e evitar duplicar personal','https://open.spotify.com/search/Peloton%20strength'],
 ['Recuperação · alongamento','Peloton Stretching','Alongamento leve, 5–15 min; útil após treino, sem forçar amplitude','https://open.spotify.com/search/Peloton%20stretching'],
 ['Corrida opcional · áudio','Peloton Outdoor Running','Treino guiado em áudio, apenas se intensidade e duração combinarem com o plano','https://open.spotify.com/search/Peloton%20outdoor%20running']
];
function spotifyFitnessHTML(){
 return '<section class="panel"><div class="eyebrow">SPOTIFY FITNESS · AULAS GUIADAS</div><h2>Vídeoaulas e treinos em áudio</h2><p>Referências de criadores e modalidades divulgados pelo Spotify. Os links abrem buscas, não episódios individuais verificados. Confira duração, idioma, equipamentos e acesso na sua conta antes de começar.</p>'+
 SPOTIFY_FITNESS_SUGGESTIONS.map(([when,creator,tip,url])=>'<div class="history"><b>'+escapeHTML(when)+'</b><p>'+escapeHTML(creator)+'</p><small>'+escapeHTML(tip)+'</small><p><a href="'+url+'" target="_blank" rel="noopener noreferrer">Pesquisar no Spotify ↗</a></p></div>').join('')+
 '<p><b>Acesso:</b> aulas Peloton requerem Premium em mercados compatíveis; alguns criadores independentes estão disponíveis gratuitamente. Aulas geralmente em inglês.</p><p><a href="https://support.spotify.com/br-pt/article/fitness-classes/" target="_blank" rel="noopener noreferrer">Como encontrar a seção Fitness no Spotify ↗</a></p><p>Use essas aulas como alternativas ou complementos leves, não como aumento automático do volume semanal. Personal em casa: halteres, barras, banco, colchonete e peso corporal; Bluefit nos outros dias de treino.</p></section>';
}

const CARDIO_CATS=[["Corrida leve","corrida leve esteira guiada",30],["Perda de gordura","caminhada corrida moderada esteira",30],["Treino de 5 km","treino corrida 5 km esteira",30],["Melhorar o pace","treino ritmo tempo run esteira",25],["Preparação 10 km","treino corrida 10 km resistência",40],["HIIT e intervalados","treino intervalado esteira",25],["Bike Indoor","bike indoor baixo impacto",30],["Spinning","aula spinning bicicleta ergométrica",30]], COMPLEMENT_CATS=[["Funcional","treino funcional baixo impacto",15,[["Agachamento livre","3×12"],["Step-up","2×12"],["Flexão inclinada","2×12"]]],["Pilates","pilates estabilidade",15,[["Ponte de glúteos","3×12"],["Hundred adaptado","2×30 s"],["Clam shell","2×12"]]],["Yoga","yoga suave",15,[["Gato-vaca","2×10"],["Postura da criança","2×30 s"]]],["Alongamento","alongamento corpo inteiro",10,[["Alongamento de panturrilha","2×30 s"],["Alongamento peitoral","2×30 s"]]],["Core","treino core estabilidade",10,[["Dead bug","3×12"],["Bird dog","3×12"],["Prancha","3×30 s"]]],["Mobilidade e recuperação","mobilidade corpo inteiro",10,[["Rotação torácica","2×10"],["Mobilidade de tornozelo","2×12"]]]];
let hubCategory='';
const hubSearch=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
function renderHub(complement=false){
 const cats=complement?COMPLEMENT_CATS:CARDIO_CATS;
 const selected=cats.find(x=>x[0]===hubCategory);
 const add=(n,d,u='')=>'<button class="secondary" data-hub-add="'+escapeHTML(JSON.stringify([n,d,u]))+'">＋ Adicionar ao treino de hoje</button>';
 const video=(n,d,u)=>'<article class="exercise"><b>'+escapeHTML(n)+'</b><p>'+escapeHTML(d)+' · duração sugerida</p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(u)+'">'+(u.includes('results?')?'Buscar videoaulas':'Abrir vídeo')+' ↗</a><p>'+add(n,d,u)+'</p></article>';
 let html='<section class="panel"><h2>'+(complement?'Atividades complementares':'Vídeos por objetivo')+'</h2><p>Escolha o foco. Buscas temáticas não são aulas individuais verificadas. Evite acumular sessões intensas.</p><div class="planning-grid">'+cats.map(x=>'<button data-hub-category="'+escapeHTML(x[0])+'">'+escapeHTML(x[0])+'</button>').join('')+'</div><p><button class="secondary" data-go="'+(complement?'vídeos':'complementares')+'">'+(complement?'Corrida e bike':'Funcional, pilates, yoga e core')+'</button></p></section>';
 if(selected){const [n,q,m,ex]=selected;html+='<section class="panel"><h2>'+escapeHTML(n)+'</h2><h3>Videoaulas</h3>'+video(n+' · aula guiada',m+' min',hubSearch(q+' '+m+' minutos'));
 if(n==='Corrida leve')html+=video('Corrida guiada · vídeo enviado','30 min','https://www.youtube.com/watch?v=9TxO3D0169Q');
 if(n==='HIIT e intervalados')html+=VIDEO_GUIDES.filter(x=>/intervalado|fartlek/i.test(x[1])).map(x=>video(x[1],'25 min',x[2])).join('');
 if(n==='Alongamento')html+=VIDEO_GUIDES.filter(x=>x[0]==='Pausas ativas').map(x=>video(x[1],x[1].startsWith('20')?'20 min':'10 min',x[2])).join('');
 if(ex)html+='<h3>Exercícios individuais</h3>'+ex.map(([name,dose])=>'<article class="exercise"><b>'+escapeHTML(name)+'</b><p>'+escapeHTML(dose)+'</p><a target="_blank" rel="noopener noreferrer" href="'+hubSearch(name+' execução correta')+'">Ver execução ↗</a><p>'+add(name,dose)+'</p></article>').join('');
 html+='</section>';}
 html+=complement?'<details class="panel"><summary>Pausas ativas</summary>'+OFFICE_BREAKS.map(x=>'<p>'+escapeHTML(x.join(' · '))+'</p>').join('')+'</details>':'<details class="panel"><summary>Técnica de corrida</summary>'+VIDEO_GUIDES.filter(x=>x[0]==='Corrida').map(x=>'<p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(x[2])+'">'+escapeHTML(x[1])+'</a></p>').join('')+'</details>'+spotifyFitnessHTML();
 $('#content').innerHTML=html;
}
function renderGuides(){renderHub();}
function renderPlanning(){const next=shift(week,7),p=(data.proposals||{})[next];$('#content').innerHTML='<section class="panel"><h2>Calendário da semana</h2><div class="planning-grid">'+DAYS.map((d,i)=>'<button data-planning-day="'+i+'"><strong>'+d[0].slice(0,3)+'</strong><small>'+(plan()[i]||[]).length+' exercícios</small></button>').join('')+'</div></section>'+'<section class="panel"><h2>Planejamento semanal</h2><p>Semana '+week+' a '+shift(week,6)+'. Os registros ficam separados por semana.</p><button class="secondary" id="prev-week">← Anterior</button> <button class="secondary" id="next-week">Próxima →</button><p>Gere uma proposta conservadora com base nos treinos. Exercícios extras continuam no histórico, sem entrar automaticamente no plano.</p><button class="primary" id="propose-week">Preparar próxima semana</button>'+(p?'<div class="history"><b>Proposta para '+next+'</b><p>'+escapeHTML(p.message)+'</p><button class="primary" id="approve-week">Aprovar</button> <button class="secondary" id="reject-week">Descartar</button></div>':'')+'</section>';}
let day = 0,
  tab = 'inicio';
const navigationHistory=[];
data.extraActivities ||= [];
data.healthTracking ||= [];
function rewards50(){
 const entries=Object.entries(data.weeks||{}).flatMap(([w,days])=>Object.entries(days||{}).filter(([i,r])=>r?.savedAt&&Object.values(r).some((v,k)=>true)).map(([i,r])=>({date:shift(w,Number(i)),r}))).sort((a,b)=>a.date.localeCompare(b.date));
 const unique=[...new Set(entries.map(x=>x.date))];const weeks={};entries.forEach(x=>{const w=monday(new Date(x.date+'T12:00:00'));(weeks[w]||=[]).push(x);});
 const weekly=Object.values(weeks).filter(x=>x.length>=4).length;
 const xp=entries.length*50+weekly*100;
 let streak=0;for(let i=unique.length-1;i>=0;i--){if(i===unique.length-1||Math.round((Date.parse(unique[i+1])-Date.parse(unique[i]))/86400000)<=2)streak++;else break;}
 const level=Math.floor(xp/250)+1;
 const achievements=[entries.length>=1?'Primeiro treino':'',entries.length>=10?'10 treinos':'',weekly>=1?'Meta semanal':'',streak>=4?'Constância':''].filter(Boolean);
 return '<section class="panel"><h2>🏆 Minhas conquistas · TreinoFlow Rewards</h2><p>Recompensas por consistência, sem incentivo a treinar com dor ou abrir mão do descanso.</p><div class="progress"><b>Nível '+level+' · '+xp+' XP · ⭐ '+achievements.length+' conquistas</b></div><p>🔥 Sequência de registros: '+streak+' · Próximo nível: '+(level*250)+' XP</p><p>Treino registrado: +50 XP · semana com 4 ou mais sessões: +100 XP.</p><h3>Conquistas</h3><p>'+(achievements.length?achievements.map(escapeHTML).join(' · '):'Registre o primeiro treino para começar')+'</p><p>Desafios pessoais e rankings são opcionais. Não são atribuídos pontos por treinar lesionado, pular descanso ou aumentar cargas sem segurança.</p></section>';
}
function renderSpotifyTraining(){
 const items=[
 ['Podcast indicado','Podcast enviado por você; ouvir em caminhadas ou recuperação','https://open.spotify.com/show/49vY5pWIlpvlgtMeQjJDxj'],
 ['Minha playlist','Playlist enviada por você','https://open.spotify.com/playlist/0XwAX4iHIDaEe3FukqnerS'],
 ['Playlist sugerida · Spotify','Playlist compartilhada em 18/11/2026; sugestão para treinos e corridas','https://open.spotify.com/playlist/37i9dQZF1EIdy7dVdne3kM'],
 ['Playlist adicional 1 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1EIgzSCNweQzPQ'],
 ['Playlist adicional 2 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1DWYp5sAHdz27Y'],
 ['Playlist adicional 3 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1EIdBKZUQJyqDm'],
 ['Playlist adicional 4 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1DX36TRAnIL92N'],
 ['Playlist adicional 5 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/1jVnlXuuq8PlhmHniYHKTC'],
 ['Playlist adicional 6 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/4GsNHZShgU5q0b6HaL7D9k'],
 ['Nova playlist 1 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/1QVvmzfnOaqBM0Go8FvKKW'],
 ['Nova playlist 2 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/0g9WkzFoJJlYGGSn0WyeUO'],
 ['Nova playlist 3 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/6zYnCMF2oO7btK61FapHHs'],
 ['Nova playlist 4 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/70W5NjWZ7fu4sR2xYnP21N'],
 ['Nova playlist 5 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/6azlv4aMrg4dkTTdORMdXh'],
 ['Musculação · rock alternativo e eletrônico','Buscar playlists energéticas para força','https://open.spotify.com/search/alternative%20rock%20workout/playlists'],
 ['Corrida HIIT · eletrônica','Buscar playlists de batidas intensas','https://open.spotify.com/search/electronic%20running%20hiit/playlists'],
 ['Corrida contínua · indie e pós-punk','Buscar playlists para corrida em ritmo estável','https://open.spotify.com/search/indie%20running/playlists'],
 ['Recuperação · trip-hop e downtempo','Buscar playlists mais tranquilas','https://open.spotify.com/search/trip%20hop%20downtempo/playlists']
 ];
 $('#content').innerHTML='<section class="panel"><h2>🎧 Música para treinar · Spotify</h2><p>Playlists específicas compartilhadas por você, com links diretos para o Spotify.</p>'+items.filter(x=>x[2].includes('/playlist/')).map(([name,description,url])=>'<div class="history"><b>'+escapeHTML(name)+'</b><p>'+escapeHTML(description)+'</p><p><a href="'+url+'" target="_blank" rel="noopener noreferrer">Abrir no Spotify ↗</a></p></div>').join('')+'</section>';
}

const CHALLENGE10_START='2026-11-18';
const USER_RUN_20261121={date:'2026-11-21',url:'https://www.youtube.com/watch?v=5JTKdB7Tkfo',runMinutes:30,walkMinutes:10,totalMinutes:40,note:'Treino realizado em 21/11/2026: 30 min de corrida + 10 min de caminhada (40 min totais). Distância, pace e velocidades não informados.'};
const CHALLENGE10_EASY=[30,35,35,30,40,40,45,35,40,30];
const CHALLENGE10_INTERVALS=['6 × 1 min moderado','8 × 1 min moderado','6 × 2 min moderado','5 × 1 min moderado','6 × 2 min moderado','5 × 2 min forte controlado','6 × 2 min moderado','5 × 1 min moderado','4 × 3 min moderado','Trote leve opcional ou descanso'];
const CHALLENGE10_LONG=[5,5.5,6,5,7,7.5,8,6.5,9,10];
data.challenge10k ||= {logs:{},moveToFriday:{}};
let challenge10Week=0;
const challenge10Date=(w,offset)=>shift(CHALLENGE10_START,w*7+offset);
function renderChallenge10k(){
 const c=data.challenge10k;
 const w=challenge10Week;
 const moved=!!c.moveToFriday[w];
 const runs=[
  {key:'easy',name:'Quarta · corrida leve',date:challenge10Date(w,0),target:CHALLENGE10_EASY[w]+' min',instructions:'Ritmo confortável, em que consiga conversar. Caminhe para aquecer e desacelerar conforme necessário.',links:[['Minha playlist para correr','https://open.spotify.com/playlist/0XwAX4iHIDaEe3FukqnerS'],['Peloton · Endurance Run','https://www.onepeloton.com/classes/running'],['Peloton · Core Strength 10 min','https://www.onepeloton.com/app']],core:'Core leve 5–10 min após a corrida; substitui o core existente, sem duplicá-lo.'},
  {key:'interval',name:(moved?'Sexta':'Sábado')+' · intervalados',date:challenge10Date(w,moved?2:3),target:CHALLENGE10_INTERVALS[w],instructions:w===9?'Sessão opcional: trote muito leve ou descanso antes dos 10 km.':'Aquecer 5–10 min; alternar esforço indicado com 1–2 min de caminhada ou trote para recuperar; desacelerar 5–10 min. Ajustar ao condicionamento.',links:[['IBX Running · 20 min','https://www.youtube.com/watch?v=qR4BTLwSKMs'],['IBX Running · 30 min','https://www.youtube.com/watch?v=9TxO3D0169Q'],['IBX Running · 60 min Speed Day (avançado e opcional)','https://www.youtube.com/watch?v=xD9lbN0iqyY'],['Meu treino realizado em 21/11 · vídeo utilizado','https://www.youtube.com/watch?v=5JTKdB7Tkfo'],['Peloton · Intervals Run','https://www.onepeloton.com/classes/running'],['Peloton · Core Strength 10 min','https://www.onepeloton.com/app']],core:'Core leve/moderado de 10 min após os tiros; acompanha a transferência para sexta.'},
  {key:'long',name:'Domingo · corrida longa',date:challenge10Date(w,4),target:CHALLENGE10_LONG[w]+' km',instructions:'Ritmo conversável, sem buscar velocidade. Faça aquecimento e desaquecimento; caminhe quando necessário.',links:[['IBX Running · 60 min','https://www.youtube.com/watch?v=hy1N-0QTJW4'],['Peloton · Endurance Run','https://www.onepeloton.com/classes/running'],['Peloton · Core Strength 5 min','https://www.onepeloton.com/app']],core:'Core regenerativo opcional de 5 min; priorize a corrida longa e a recuperação.'}
 ];
 const sections=runs.map(r=>{
  const key=w+':'+r.key, saved=c.logs[key]||{};
  const field=(name,label,kind='number',step='0.1')=>'<label>'+label+'<input data-run-field="'+name+'" '+(kind==='number'?'type="number" min="0" step="'+step+'"':'type="text"')+' value="'+escapeHTML(saved[name]??'')+'"></label>';
  return '<article class="panel"><h3>'+escapeHTML(r.name)+' · '+escapeHTML(r.date)+'</h3><p><b>Meta: '+escapeHTML(r.target)+'</b></p><p>'+escapeHTML(r.instructions)+'</p><p>'+r.links.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(name)+' ↗</a>').join(' · ')+'</p><p class="footnote">As aulas são referências opcionais: siga a duração e a intensidade do seu plano, não necessariamente a do vídeo.</p>'+
  (w===0 && r.key==='interval' ? '<p><b>Treino de sábado, 21/11/2026:</b> <b>30 min de corrida + 10 min de caminhada = 40 min totais.</b> <a href="'+USER_RUN_20261121.url+'" target="_blank" rel="noopener noreferrer">Vídeo utilizado ↗</a>. Para salvar no histórico local, informe 40 no campo Tempo (min), marque Treino concluído e toque Salvar corrida. Distância, pace e velocidade permanecem sem informação.</p>' : '')+'<p><b>Core Peloton:</b> '+escapeHTML(r.core)+'</p><p class="footnote">As aulas Peloton podem exigir assinatura; adapte a duração à meta semanal.</p><div class="fields">'+field('distance','Distância (km)')+field('duration','Tempo (min)')+field('pace','Pace (min/km)','text')+field('speed','Velocidade média (km/h)')+field('effort','Esforço percebido (0–10)','number','1')+'</div>'+
  '<label><input type="checkbox" data-run-completed '+(saved.completed?'checked':'')+'> Treino concluído</label>'+
  '<button class="primary" data-save-run="'+r.key+'">Salvar corrida</button>'+(saved.savedAt?'<p class="footnote">Registro salvo em '+escapeHTML(saved.savedAt.slice(0,10))+'</p>':'')+'</article>';
 }).join('');
 const done=Object.values(c.logs).filter(x=>x.completed).length;
 $('#content').innerHTML='<section class="panel"><div class="eyebrow">DESAFIO 10 KM · 10 SEMANAS</div><h2>Minha evolução na corrida</h2><p>Início: 18/11/2026 · Meta final: domingo 24/01/2027 · '+done+' sessões concluídas registradas. Histórico independente da musculação.</p><p>Semana '+(w+1)+' de 10 · '+challenge10Date(w,0)+' a '+challenge10Date(w,4)+'</p><button class="secondary" data-challenge-nav="-1" '+(w===0?'disabled':'')+'>← Semana anterior</button> <button class="secondary" data-challenge-nav="1" '+(w===9?'disabled':'')+'>Próxima semana →</button><p><button class="secondary" data-challenge-switch="1">Intervalado na '+(moved?'sexta':'sábado')+' · mudar para '+(moved?'sábado':'sexta')+'</button></p><p class="footnote">Ao transferir para sexta, observe a recuperação do treino de pernas e funcional; não alteramos esses treinos automaticamente.</p></section>'+sections+'<section class="panel"><h3>Histórico do desafio</h3>'+(Object.entries(c.logs).filter(([k,v])=>v.savedAt).sort((a,b)=>Number(a[0].split(':')[0])-Number(b[0].split(':')[0])).map(([k,v])=>'<p><b>Semana '+(Number(k.split(':')[0])+1)+' · '+escapeHTML(k.split(':')[1])+'</b>: '+escapeHTML(v.distance||'—')+' km, '+escapeHTML(v.duration||'—')+' min, '+escapeHTML(v.pace||'—')+' min/km · '+(v.completed?'concluído':'não concluído')+'</p>').join('')||'<p>Nenhuma corrida registrada ainda.</p>')+'</section>';
}

function renderHome(){
 const records=Object.values(data.weeks||{}).flatMap(w=>Object.values(w||{})).filter(r=>r?.savedAt);
 const current=(data.weeks[week]||{})[day];
 const todayIndex=(new Date().getDay()+6)%7;
 const currentPlan=(data.weekPlans[week]||DAYS.map(x=>x[2]))[todayIndex]||[];
  day=todayIndex;
 $('#content').innerHTML='<div class="beta-eyebrow">SUA JORNADA FITNESS</div><h2 class="beta-title">Seu treino, <em>seu ritmo.</em></h2><p class="beta-muted">Todos os seus registros anteriores continuam aqui.</p><section class="beta-hero"><div class="beta-eyebrow">TREINO EM DESTAQUE · '+escapeHTML(DAYS[todayIndex][0])+'</div><h2>'+escapeHTML(DAYS[todayIndex][1])+'</h2><p>Planejamento atual · '+currentPlan.length+' exercícios</p><div class="beta-hero-stats"><span><b>'+records.length+'</b><small>Treinos salvos</small></span><span><b>'+((data.extraActivities||[]).length)+'</b><small>Extras</small></span><span><b>'+Object.keys(data.challenge10k?.logs||{}).filter(k=>data.challenge10k.logs[k]?.completed).length+'</b><small>Corridas 10 km</small></span></div><button class="beta-start" data-go="semana">▶ Abrir meu treino →</button></section><button class="beta-add" data-go="atividade">＋ Adicionar atividade ao dia</button><div class="beta-quick"><button data-go="desafio10k"><strong>🏃 Corrida</strong><small>Desafio 10 km</small></button><button data-go="evolução"><strong>📈 Evolução</strong><small>Resultados e histórico</small></button><button data-go="saúde"><strong>♡ Saúde</strong><small>Exames, sono e medidas</small></button><button data-go="vídeos"><strong>▶ Videoaulas</strong><small>Execução e mobilidade</small></button></div><section class="panel"><h3>Backup dos seus dados</h3>'+backupControls(KEY)+'</section>';
}
function renderMore(){
 const list=[['biblioteca','Biblioteca de exercícios'],['vídeos','Vídeos por objetivo'],['complementares','Atividades complementares'],['histórico','Histórico de treinos'],['conquistas','Conquistas'],['alimentação','Alimentação'],['saúde','Saúde'],['ideias','Ideias + Bluefit'],['spotify','Spotify'],['agenda','Agenda integrada'],['planejamento','Planejamento semanal'],['desafio10k','Desafio 10 km']];
 $('#content').innerHTML='<section class="panel"><h2>Mais recursos</h2><p>Todos os módulos do Fitness 50 original continuam disponíveis.</p>'+list.map(([id,name])=>'<button class="beta-more-item" data-go="'+id+'">'+name+' <span>→</span></button>').join('')+'</section>';
}
function renderActivity(){
 const selectedDate=shift(week,day);
 $('#content').innerHTML='<section class="panel"><div class="beta-eyebrow">REGISTRO RÁPIDO</div><h2>Adicionar atividade · '+escapeHTML(DAYS[day][0])+'</h2><p>Registro vinculado a <b>'+escapeHTML(selectedDate)+'</b>, sem alterar os treinos anteriores. Para mudar a data, volte a Meu treino e escolha o dia.</p><label>Modalidade<select id="extra-type"><option>Musculação</option><option>Corrida</option><option>Caminhada</option><option>Bike Indoor</option><option>Funcional</option><option>Mobilidade</option><option>Outra</option></select></label><label>Data<input id="extra-date" type="date" value="'+escapeHTML(selectedDate)+'" readonly></label><label>Duração (min)<input id="extra-minutes" type="number" min="1"></label><label>Observações<textarea id="extra-notes" placeholder="Distância, intensidade, exercícios..."></textarea></label><button class="primary" id="save-extra-activity">Salvar atividade</button></section><section class="panel"><h3>Atividades extras</h3>'+(data.extraActivities||[]).filter(x=>x.date===selectedDate).slice().reverse().map(x=>'<div class="history"><b>'+escapeHTML(x.type)+'</b><p>'+escapeHTML(x.date)+' · '+escapeHTML(x.minutes)+' min</p><small>'+escapeHTML(x.notes||'')+'</small></div>').join('')+'</section>';
}
function render() {  $('#beta-back').hidden=tab==='inicio';
  $('#beta-back').textContent=tab==='semana'?'← Início':'← Voltar';
 $('#tabs').innerHTML = ['inicio','semana','evolução','mais']
    .map(
      x =>
        '<button class="' +
        (tab === x ? 'selected' : '') +
        '" data-tab="' +
        x +
        '">' +
        {
          inicio: '⌂ Início',
          mais: '☰ Mais',
          desafio10k: '🏃 Desafio 10 KM', 
          semana: 'Minha semana',
          biblioteca: 'Biblioteca',
          vídeos: 'Vídeos + pausas', 
          histórico: 'Histórico',
          conquistas: '🏆 Conquistas',
          evolução: 'Evolução',
          alimentação: 'Alimentação',
          saúde: 'Saúde',
          ideias: 'Ideias + Bluefit',
          spotify: '🎧 Spotify', 
          agenda: 'Agenda integrada',
          planejamento: 'Planejamento', 
        }[x] +
        '</button>'
    )
    .join('');
  if (tab === 'inicio') renderHome();
  if (tab === 'mais') renderMore();
  if (tab === 'atividade') renderActivity();
  if (tab === 'desafio10k') renderChallenge10k();
  if (tab === 'semana') {renderWeek();restoreDraft();}
  if (tab === 'biblioteca') renderLibrary();
  if (tab === 'vídeos') renderGuides();
  if(tab==='complementares')renderHub(true);
  if (tab === 'histórico') renderHistory();
  if (tab === 'conquistas') $('#content').innerHTML=rewards50();
  if (tab === 'evolução') renderProgress();
  if (tab === 'alimentação') renderNutrition();
  if(tab==='saúde'){renderHealth();renderHealthTracking();$('#content').insertAdjacentHTML('afterbegin',healthNav());const sections=Array.from(document.querySelectorAll('#content>.panel'));sections.forEach((el,i)=>{if(i===0)return;el.hidden=healthSection==='Exames'?i===3:healthSection==='Medidas'?i===2:i===1||i===2;});const sel=$('#track-category');if(sel)sel.value=healthSection;}
  if (tab === 'ideias') renderIdeas();
  if (tab === 'spotify') renderSpotifyTraining();
  if (tab === 'agenda') renderAgenda();
  if (tab === 'planejamento') renderPlanning(); 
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
 const previousByName={};
 for(const rows of [current,...Object.values(data.weekPlans).flat()]){
  if(!Array.isArray(rows))continue;
  for(const x of rows)if(Array.isArray(x)&&typeof x[0]==='string'&&x[2]&&!previousByName[x[0]])previousByName[x[0]]=x[2];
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
  const loads={};
  for(const dayRows of plan)for(const x of dayRows)if(Array.isArray(x)&&x[0]&&x[2]&&!(x[0] in loads))loads[x[0]]=x[2];
  const pick=(name,reps,load)=>{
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
  const previousLoads={};
  oldPlan.forEach((rows,d)=>rows?.forEach((x,i)=>{
   const rec=data.weeks?.[prev]?.[d]||{};
   const actual=rec['load'+i];
   if(x?.[0]&&actual&&!previousLoads[x[0]])previousLoads[x[0]]=actual;
  }));
  const isStrength=name=>!/corrida|caminhada|bicicleta|funcional|descanso|mobilidade|alongamento|aquecimento|esteira|bike|cardio/i.test(name);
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
function extraExerciseHTML(x = {}) {
 return '<article class="exercise extra-exercise"><label>Nome do exercício<input class="extra-name" placeholder="Ex.: panturrilha no leg press" value="'+escapeHTML(x.name || '')+'"></label><div class="fields"><label>Séries / repetições<input class="extra-reps" placeholder="Ex.: 3×12" value="'+escapeHTML(x.reps || '')+'"></label><label>Carga / ritmo<input class="extra-load" placeholder="Ex.: 40 kg" value="'+escapeHTML(x.load || '')+'"></label></div><label>Observações (opcional)<input class="extra-notes" placeholder="Ex.: realizado após a corrida" value="'+escapeHTML(x.notes || '')+'"></label><button type="button" class="secondary remove-extra">Remover exercício</button></article>';
}
function splitSetsReps(value){
 const s=String(value??'').trim();
 const m=s.match(/^(\\d+)\\s*[×xX]\\s*(.+)$/);
 return m?{sets:m[1],reps:m[2]}:{sets:'',reps:s};
}
function perSetFields(i,record,reps,load){
 const parsed=splitSetsReps(record['reps'+i]??reps);
 const count=Math.min(12,Math.max(0,Number(record['sets'+i]??parsed.sets)||0));
 const existing=record['individualSets'+i]||[];
 return '<details class="per-set-details"><summary>Registrar cada série separadamente (opcional)</summary><p class="footnote">Informe o realizado em cada série. As cargas planejadas acima não serão substituídas.</p><div class="per-set-rows" data-set-rows="'+i+'">'+Array.from({length:count},(_,j)=>'<div class="fields" style="margin:8px 0"><label>Série '+(j+1)+' · repetições<input data-set-reps="'+i+':'+j+'" value="'+escapeHTML(existing[j]?.reps??'')+'" placeholder="Ex.: 12"></label><label>Carga realizada<input data-set-load="'+i+':'+j+'" value="'+escapeHTML(existing[j]?.load??'')+'" placeholder="Ex.: 40 kg"></label></div>').join('')+'</div><p class="footnote">Se mudar o número de séries planejadas, salve e reabra o dia para atualizar estas linhas.</p></details>';
}
function isCardioExercise(name){
 return /corrida|caminhada|bicicleta|bike|esteira|elíptico|aquecimento|funcional|mobilidade|alongamento|descanso|recuperação|cardio|hiit|tiros|intervalado/i.test(name);
}
function cleanRepsOnly(value){
 const raw=String(value??'').trim();
 const match=raw.match(/^(?:\d+)\s*[×xX]\s*(\d+)$/);
 return match?match[1]:raw;
}
function cardioFields(i,record,reps,load){
 const p=record['cardio'+i]||{};
 const suggested=String(reps||'');
 const defaultTime=(suggested.match(/\d+(?:[–-]\d+)?\s*min/i)||[])[0]||'';
 const field=(label,key,placeholder,value='')=>'<label>'+label+'<input data-cardio-field="'+i+':'+key+'" value="'+escapeHTML(p[key]??value)+'" placeholder="'+placeholder+'"></label>';
 return '<div class="fields cardio-fields">'+
 field('Tempo (min)','time','Ex.: 30',defaultTime)+
 field('Distância (km)','distance','Ex.: 5')+
 field('Velocidade (km/h)','speed','Ex.: 11')+
 field('Pace (min/km)','pace','Ex.: 6:30')+
 field('Inclinação (%)','incline','Ex.: 1')+
 field('Carga / intensidade / nível','intensity','Ex.: nível 4, moderado',record['load'+i]??(/^https:\/\//.test(load)?'':load))+
 '</div>';
}
function exerciseMetricFields(n,reps,load,i,record){
 if(isCardioExercise(n))return cardioFields(i,record,reps,load);
 const parsed=splitSetsReps(reps);
 const saved=splitSetsReps(record['reps'+i]??reps);
 const sets=record['sets'+i]??saved.sets??parsed.sets;
 const only=cleanRepsOnly(record['repsOnly'+i]??saved.reps??parsed.reps);
 return '<div class="fields"><label>Séries<input type="number" min="1" max="30" inputmode="numeric" data-sets="'+i+'" value="'+escapeHTML(sets)+'" placeholder="3"></label>'+
 '<label>Repetições<input type="number" min="1" max="100" inputmode="numeric" data-reps="'+i+'" value="'+escapeHTML(only)+'" placeholder="12"></label>'+
 '<label>Carga<input data-load="'+i+'" value="'+escapeHTML(record['load'+i]??load)+'" placeholder="Ex.: 40 kg"></label></div>'+
 perSetFields(i,record,reps,load);
}
function renderWeek() {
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
  const displayedFocus=week >= '2026-11-09' && data.personalFreeWeightsWeeks?.[week] && !(data.weeks[week]||{})[day]?.savedAt ? PERSONAL_FREE_WEIGHTS_LABELS[day] : week >= '2026-11-09' && data.pplLegsRestoredNov2026 && !(data.weeks[week]||{})[day]?.savedAt ? PPL_LABELS[day] : week >= '2026-11-09' ? actualFocus : focus;
  $('#content').innerHTML =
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
    displayedFocus +
    '</h2><p>Marque cada exercício, ajuste a carga e registre seu esforço.</p><div class="workout-toolbar"><button class="secondary" data-go="inicio">← Voltar ao início</button><button class="primary" data-go="atividade">＋ Atividade neste dia</button></div><div class="progress">' +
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
          '</span></label>' +
          (/^https:\/\/www\.youtube\.com\/(?:watch\?v=|results\?search_query=)/.test(load)
            ? '<p><a href="' + escapeHTML(load) + '" target="_blank" rel="noopener noreferrer">Abrir videoaula ↗</a></p>'
            : '') +
          '<details class="workout-expand"><summary>Editar séries, carga e vídeos</summary>' + exerciseMetricFields(n,reps,load,i,record) + '<details><summary>▶ Demonstração e técnica</summary><p>Veja a execução e compare equipamento, postura e amplitude antes de treinar.</p><a target="_blank" rel="noopener noreferrer" href="https://musclewiki.com/exercises">Biblioteca MuscleWiki com vídeos ↗</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query='+encodeURIComponent(n+' execução correta exercício')+'">Buscar vídeo deste exercício ↗</a><p><small>Referências externas; confirme que o movimento corresponde ao aparelho utilizado.</small></p></details><div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=' +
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
    '" placeholder="Ex.: 60"></label><label>Observações<textarea id="notes" placeholder="Como se sentiu?">' +
    escapeHTML(record.notes || '') +
    '</textarea></label><div class="fields"><label>Modalidade realizada<select id="activity-type"><option>Musculação</option><option>Corrida</option><option>Funcional</option><option>Caminhada</option><option>Misto</option><option>Descanso</option></select></label><label>Distância (km, se houver)<input id="distance" type="number" min="0" step="0.01" value="' + escapeHTML(record.distance ?? '') + '" placeholder="Ex.: 5.29"></label></div><button class="primary" id="save-workout">✓ Finalizar e salvar treino</button><div id="saved"></div></section>';
  $('#activity-type').value = record.activityType || 'Musculação';
  if (day === 5)
    $('#content').insertAdjacentHTML(
      'beforeend',
      '<p class="footnote"><a href="https://www.instagram.com/reel/DcuANfFh1qO/" target="_blank" rel="noopener">Ver treino original de ombros ↗</a></p>'
    );
}
function unifiedActivities(){const out=Object.entries(data.weeks||{}).flatMap(([w,days])=>Object.entries(days||{}).filter(([i,r])=>r?.savedAt).map(([i,r])=>({date:shift(w,Number(i)),name:DAYS[Number(i)]?.[1]||'Treino',type:'Treino',duration:Number(r.duration)||0,notes:r.notes||'',details:r})));(data.extraActivities||[]).forEach(x=>out.push({date:x.date,name:x.type,type:'Atividade extra',duration:Number(x.minutes)||0,notes:x.notes||'',details:x}));const c=data.challenge10k||{};Object.entries(c.logs||{}).forEach(([k,r])=>{if(!r.savedAt&&!r.completed)return;const [w,kind]=k.split(':');out.push({date:shift('2026-11-18',Number(w)*7+(kind==='easy'?0:kind==='interval'?(c.moveToFriday?.[w]?2:3):4)),name:kind==='long'?'Corrida longa':kind==='easy'?'Corrida leve':'Intervalado',type:'Desafio 10 km',duration:Number(r.duration)||0,notes:r.notes||'',details:r});});return out.sort((x,y)=>y.date.localeCompare(x.date));}
function renderHistory() {
  const rows=Object.entries(data.weeks||{}).flatMap(([wk,rs])=>DAYS.map((d,i)=>({name:d[0],focus:d[1],date:shift(wk,i),r:rs[i]}))).filter(x=>x.r?.savedAt).sort((a,b)=>b.date.localeCompare(a.date));
  const unified=unifiedActivities(),dates=[...new Set(unified.map(x=>x.date))];$('#content').innerHTML='<section class="panel"><h2>Histórico unificado</h2><p>Treinos, corridas e atividades extras por data.</p><div class="history-calendar">'+dates.slice(0,35).map(d=>'<button data-history-date="'+d+'">'+d.slice(5)+'<small>'+unified.filter(x=>x.date===d).length+' atividades</small></button>').join('')+'</div>'+unified.map(x=>'<details class="history-group" data-history-group="'+x.date+'"><summary>'+escapeHTML(x.date)+' · '+escapeHTML(x.name)+' <small>'+escapeHTML(x.type)+' · '+x.duration+' min</small></summary><p>'+escapeHTML(x.notes||'Sem observações')+'</p><pre>'+escapeHTML(JSON.stringify(x.details,null,2))+'</pre></details>').join('')+'</section>'+ '<section class="panel"><h2>Histórico de treinos</h2>' +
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
              escapeHTML(x.r.notes || 'Sem observações') + '</small>' + ((x.r.extras || []).length ? '<p><b>Exercícios extras:</b> ' + x.r.extras.map(y=>escapeHTML(y.name)+' ('+escapeHTML(y.reps || 'sem séries')+', '+escapeHTML(y.load || 'sem carga')+')').join('; ') + '</p>' : '') + '</div>'
          )
          .join('')
      : '<p>Salve um treino para começar seu histórico.</p>') +
    '</section><button class="secondary" id="export">Exportar meus dados (JSON)</button>';
}
const LIBRARY = [
  ['Supino máquina','Peito','Máquina','Ajuste o banco; mantenha ombros estáveis e empurre sem travar os cotovelos.'],
  ['Crucifixo halteres','Peito','Halteres','Abra os braços de modo controlado e mantenha leve flexão dos cotovelos.'],
  ['Puxada alta','Costas','Máquina','Puxe em direção ao peito sem balançar o tronco.'],
  ['Remada sentada','Costas','Máquina','Mantenha coluna neutra e aproxime os cotovelos do tronco.'],
  ['Remada com halteres','Costas','Halteres','Apoie o tronco e puxe o cotovelo para trás.'],
  ['Elevação lateral','Ombros','Halteres','Eleve os braços sem impulso, respeitando amplitude confortável.'],
  ['Desenvolvimento ombros','Ombros','Halteres','Empurre acima da cabeça sem arquear excessivamente as costas.'],
  ['Rosca bíceps','Bíceps','Halteres','Mantenha cotovelos próximos ao tronco e evite balanço.'],
  ['Rosca Scott','Bíceps','Máquina','Mantenha os braços apoiados e controle a descida.'],
  ['Tríceps polia','Tríceps','Máquina','Estabilize os cotovelos e estenda os braços.'],
  ['Coice tríceps polia','Tríceps','Máquina','Mantenha o braço superior imóvel e estenda o cotovelo.'],
  ['Agachamento leve','Pernas','Peso corporal','Desça em amplitude confortável com joelhos acompanhando os pés.'],
  ['Leg press','Pernas','Máquina','Mantenha quadril apoiado e evite travar os joelhos.'],
  ['Flexora sentada','Posteriores','Máquina','Flexione os joelhos lentamente, sem levantar o quadril.'],
  ['Extensora','Quadríceps','Máquina','Estenda os joelhos de forma controlada, sem trancos.'],
  ['Panturrilha','Panturrilhas','Máquina','Suba e desça com controle, sem impulsos.'],
  ['Ponte de glúteos','Glúteos','Peso corporal','Eleve o quadril contraindo glúteos, sem hiperestender a lombar.'],
  ['Prancha abdominal','Core','Peso corporal','Mantenha abdômen ativo e quadril alinhado.'],
  ['Bird dog','Core','Peso corporal','Estenda braço e perna opostos sem rodar a bacia.'],
  ['Abdominal máquina','Core','Máquina','Flexione o tronco de forma controlada, sem puxar com os braços.'],
  ['Abdominal invertido','Core','Peso corporal','Eleve a bacia lentamente, sem balanço.'],
  ['Corrida contínua confortável','Cardio','Esteira','Mantenha intensidade que permita conversar; reduza se houver fadiga.'],
  ["Face pull na polia","Ombros","Polia","Puxe a corda em direção ao rosto, sem arquear a lombar.","facepull deltoide posterior"],
  ["Supino reto com barra","Peito","Barra","Controle a descida.","bench press"],
  ["Supino inclinado com halteres","Peito","Halteres","Mantenha os ombros estáveis.","supino inclinado"],
  ["Fly máquina","Peito","Máquina","Controle a amplitude.","voador peck deck crucifixo"],
  ["Remada curvada","Costas","Barra","Mantenha coluna neutra.","remada barra"],
  ["Remada unilateral","Costas","Halteres","Apoie o tronco.","serrote"],
  ["Pullover","Costas","Halteres","Controle a amplitude.","pulôver"],
  ["Remada alta","Ombros","Barra","Use amplitude confortável.","upright row"],
  ["Crucifixo inverso","Ombros","Máquina","Controle o movimento.","voador inverso dorsal"],
  ["Elevação frontal","Ombros","Halteres","Evite balanço.","front raise"],
  ["Rosca martelo","Bíceps","Halteres","Mantenha punhos neutros.","hammer curl"],
  ["Rosca direta","Bíceps","Barra","Evite balanço.","bíceps curl"],
  ["Rosca alternada","Bíceps","Halteres","Alterne os braços.","curl"],
  ["Tríceps francês","Tríceps","Halteres","Controle a flexão do cotovelo.","frances"],
  ["Tríceps testa","Tríceps","Barra","Mantenha cotovelos estáveis.","skull crusher"],
  ["Tríceps corda","Tríceps","Polia","Estenda os cotovelos.","pushdown"],
  ["Agachamento sumô","Pernas","Halteres","Mantenha joelhos alinhados.","sumo"],
  ["Agachamento Smith","Pernas","Máquina","Ajuste a posição dos pés.","smith"],
  ["Stiff","Posteriores","Barra","Faça a dobradiça do quadril.","terra romeno rdl"],
  ["Flexora deitada","Posteriores","Máquina","Controle a flexão dos joelhos.","mesa flexora"],
  ["Abdutora","Glúteos","Máquina","Controle a abertura das pernas.","abdução"],
  ["Adutora","Pernas","Máquina","Controle o fechamento das pernas.","adução"],
  ["Abdução na polia","Glúteos","Polia","Mantenha a pelve estável.","abdutor cabo"],
  ["Glúteo na máquina","Glúteos","Máquina","Evite arquear a lombar.","coice"],
  ["Hip thrust","Glúteos","Máquina","Eleve o quadril com controle.","elevação pélvica"],
  ["Afundo","Pernas","Halteres","Mantenha equilíbrio e alinhamento.","passada lunge"],
  ["Step-up","Pernas","Peso corporal","Suba em apoio firme.","degrau"],
  ["Abdominal nas paralelas","Core","Peso corporal","Eleve os joelhos sem balanço.","paralela"],
  ["Abdominal curto","Core","Peso corporal","Flexione o tronco suavemente.","crunch"],
  ["Dead bug","Core","Peso corporal","Mantenha lombar estável.","inseto morto"],
  ["Pallof press","Core","Polia","Resista à rotação do tronco.","anti rotação"],
  ["Prancha lateral","Core","Peso corporal","Mantenha quadril alinhado.","side plank"],
  ["Bicicleta ergométrica","Cardio","Bicicleta","Ajuste banco e resistência.","bike"],
  ["Caminhada inclinada","Cardio","Esteira","Ajuste inclinação ao esforço.","caminhada esteira"],
  ["Elíptico","Cardio","Máquina","Mantenha ritmo confortável.","transport"],
  ["Corrida intervalada","Cardio","Esteira","Alterne esforço e recuperação.","hiit tiros"],
  ["Supino com halteres","Peito","Halteres","Controle a descida.","supino halteres"],
  ["Puxada neutra","Costas","Polia","Puxe sem balanço.","pulldown"],
  ["Panturrilha sentada","Panturrilhas","Máquina","Controle a amplitude.","gêmeos"],
  ["Abdominal bicicleta","Core","Peso corporal","Alterne os lados sem puxar o pescoço.","bicycle crunch"],
];
const libraryNormalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function renderLibrary() {
  const muscle = data.libraryMuscle || 'Todos';
  const equipment = data.libraryEquipment || 'Todos';
  const query = libraryNormalize(data.libraryQuery);
  const muscles = ['Todos', ...new Set(LIBRARY.map(x => x[1]))];
  const equipmentOptions = ['Todos', ...new Set(LIBRARY.map(x => x[2]))];
  const options = (items, selected) => items.map(x => '<option' + (x === selected ? ' selected' : '') + '>' + escapeHTML(x) + '</option>').join('');
  const filtered = LIBRARY.filter(x => (muscle === 'Todos' || x[1] === muscle) && (equipment === 'Todos' || x[2] === equipment) && query.split(' ').every(q=>libraryNormalize(x.join(' ')).includes(q)));
  $('#content').innerHTML = '<section class="panel"><div class="eyebrow">BIBLIOTECA FITNESS 50</div><h2>Encontre exercícios</h2><p>Filtre por músculo e equipamento, consulte a técnica e adicione exercícios ao treino selecionado. As referências externas abrem em nova aba. No Workout.cool, selecione equipamento e grupo muscular para localizar a demonstração; o site não oferece aqui um link direto verificado para cada exercício.</p><label>Buscar<input id="library-search" value="' + escapeHTML(data.libraryQuery || '') + '" placeholder="Nome do exercício"></label><div class="fields"><label>Grupo muscular<select id="library-muscle">' + options(muscles,muscle) + '</select></label><label>Equipamento<select id="library-equipment">' + options(equipmentOptions,equipment) + '</select></label></div><p>' + filtered.length + ' exercícios encontrados · adicionar ao treino de hoje: '+escapeHTML(iso(new Date()))+'</p><div class="library-chips">'+muscles.map(m=>'<button data-library-muscle-chip="'+escapeHTML(m)+'" class="'+(muscle===m?'active':'')+'">'+escapeHTML(m)+'</button>').join('')+'</div></section>' + filtered.map(x => {
    const idx = LIBRARY.indexOf(x);
    return '<article class="exercise"><b>' + escapeHTML(x[0]) + '</b><p>' + escapeHTML(x[1]) + ' · ' + escapeHTML(x[2]) + '</p><small>' + escapeHTML(x[3]) + '</small><div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(x[0] + ' exercício execução') + '">Imagens ↗</a><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(x[0] + ' execução exercício') + '">Vídeos ↗</a><a target="_blank" rel="noopener" href="https://www.workout.cool/pt" title="No Workout.cool selecione equipamento e músculo para localizar o exercício">Workout.cool ↗</a></div><button class="secondary" data-library-add="' + idx + '">Adicionar ao treino de hoje</button></article>';
  }).join('') + (filtered.length?'':'<p>Nenhum exercício encontrado. Tente outro nome ou limpe os filtros.</p>') + '<p class="footnote">As instruções são orientações gerais. Para ajustes individuais de técnica e carga, consulte seu personal.</p>';
}

function renderIdeas() {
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
    '</section><section class="panel"><div class="eyebrow">RUNNING · WEFLOW</div><h2>Videoaulas de corrida</h2><p>Explore aulas do canal WEFLOW conforme seu treino. Os links abaixo abrem buscas dentro do próprio canal; escolha o vídeo e a duração adequados à sua sessão.</p>' + [['Corrida leve / contínua','running corrida leve'],['Intervalado e HIIT','intervalado HIIT running'],['Técnica de corrida','técnica de corrida'],['Aquecimento e mobilidade','aquecimento corrida'],['Corrida na esteira','esteira running']].map(([name,term])=>'<div class="history"><b>'+name+'</b><p><a href="https://www.youtube.com/@WEFLOW/search?query='+encodeURIComponent(term)+'" target="_blank" rel="noopener">Ver vídeos WEFLOW ↗</a></p></div>').join('') + '<p><a href="https://www.youtube.com/@WEFLOW" target="_blank" rel="noopener">Visitar canal WEFLOW ↗</a></p><small>Faça sessões intensas em substituição a outro treino intenso, não como acréscimo automático.</small></section><section class="panel"><div class="eyebrow">BLUEFIT · VILA GALVÃO</div><h2>Aulas que combinam com seus objetivos</h2><p><b>Atenção:</b> estas são modalidades para verificar na unidade. Os horários da unidade Timóteo Penteado não foram confirmados publicamente; nenhuma sugestão abaixo é uma reserva ou aula agendada.</p>' +
    classes.map(([name,focus,note])=>'<div class="history"><b>'+name+'</b><p>'+focus+'</p><small>'+note+'</small></div>').join('') +
    '<p><a href="https://www.bluefit.com.br/academia/vila-galvao" target="_blank" rel="noopener">Consultar grade oficial da unidade ↗</a></p><p class="footnote">Confirme a grade na recepção antes de ir. Não utilizamos horários de outras unidades como referência.</p></section>' +
    '<section class="panel"><h2>Minha agenda de aulas</h2><p>Registre aqui horários confirmados diretamente pela academia.</p><label>Modalidade<input id="class-name" placeholder="Ex.: Funcional"></label><div class="fields"><label>Dia<select id="class-day">'+['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'].map(d=>'<option>'+d+'</option>').join('')+'</select></label><label>Horário<input id="class-time" type="time"></label></div><button id="save-class" class="primary">Adicionar aula confirmada</button>' +
    (savedClasses.length?savedClasses.map((c,i)=>'<div class="history"><b>'+escapeHTML(c.name)+'</b><p>'+escapeHTML(c.day)+' · '+escapeHTML(c.time)+'</p><button class="secondary" data-remove-class="'+i+'">Excluir aula</button></div>').join(''):'<p>Nenhuma aula cadastrada.</p>') + '</section>';
}
const WORK_AGENDA = [
  [['07:30','08:15'],['08:15','09:00'],['09:00','09:45'],['09:15','10:00'],['10:00','10:45'],['11:00','11:00'],['15:30','16:15'],['16:15','17:00'],['16:30','17:15'],['17:00','17:45'],['17:15','18:00'],['18:00','18:45']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:20'],['09:15','10:00'],['11:00','11:00'],['11:15','12:00'],['12:00','12:45'],['12:30','13:15'],['15:00','15:45'],['15:45','16:30'],['16:15','17:00'],['16:30','17:15'],['17:00','17:45'],['17:15','18:00'],['18:00','18:45']],
  [['07:30','08:15'],['07:45','08:30'],['08:30','09:20'],['09:15','10:00'],['10:00','10:45'],['11:00','11:00'],['15:30','16:15'],['17:00','17:00'],['17:45','18:35']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:15'],['09:15','10:00'],['11:00','11:00'],['11:15','12:00'],['12:00','12:45'],['15:45','16:30'],['18:00','18:45']],
  [['07:00','07:45'],['07:45','08:30'],['08:30','09:15'],['10:00','11:00'],['11:15','12:00'],['12:00','12:45']],
  [],[]
];
const MINUTES = t => Number(t.split(':')[0])*60 + Number(t.split(':')[1]);
function renderAgenda() {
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
 const merged=[];
 blocks.forEach(([start,end])=>{const last=merged[merged.length-1]; if(last && MINUTES(start)<=MINUTES(last[1])) {if(MINUTES(end)>MINUTES(last[1]))last[1]=end;} else merged.push([start,end]);});
 const free=[];let cursor=MINUTES('06:00');
 for(const [a,b] of merged){if(MINUTES(a)>cursor)free.push([cursor,MINUTES(a)]);cursor=Math.max(cursor,MINUTES(b));}
 if(cursor<MINUTES('21:00'))free.push([cursor,MINUTES('21:00')]);
 const fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 $('#content').innerHTML='<section class="panel"><div class="eyebrow">AGENDA INTEGRADA 2026</div><h2>Trabalho + treinos</h2><p>Compromissos da agenda regular enviada. Horários “Treino” sem duração não bloqueiam uma janela automaticamente; confirme seus compromissos. Reserve deslocamento e refeições.</p><div class="days">'+names.map((n,i)=>'<button data-agenda-day="'+i+'" class="'+(i===dayIdx?'active':'')+'">'+n.slice(0,3)+'</button>').join('')+'</div><h3>'+names[dayIdx]+'</h3><p><b>Compromissos:</b> '+(merged.length?merged.map(([a,b])=>a+'–'+b).join(' · '):'Nenhum registrado')+'</p><p><b>Janelas livres (mínimo 30 min):</b> '+(free.filter(([a,b])=>b-a>=30).map(([a,b])=>fmt(a)+'–'+fmt(b)).join(' · ')||'Nenhuma')+'</p><div class="progress">Sugestão: '+tips[dayIdx]+'</div></section><section class="panel"><h2>Combinar com aulas Bluefit</h2><p>Grade fornecida: Pilates, RPM, Bike Indoor, funcional, Sprint, GAP e outras aulas. A tabela original está desalinhada em alguns dias, portanto confirme o dia e horário antes de encaixar.</p><p>Priorize Pilates em dia de recuperação, Bike Indoor como substituição de corrida e funcional na sexta às 18h50, se confirmado. Evite somar duas sessões intensas no mesmo dia.</p><button class="secondary" data-tab="ideias">Ver exercícios e registrar aula confirmada</button></section>';
}

const ACETI_TIPS=[
 ['Organização semanal','Distribuir volume, recuperar e progredir cargas; não há divisão perfeita para todos.','https://pictame.com/en/discover/hashtag/treino'],
 ['Pernas','Agachamento no Smith e leg press são exemplos de combinação; a escolha depende de técnica, equipamento e recuperação.','https://www.kwai.com/@breno.aceti'],
 ['Costas e bíceps','Priorizar puxadas/remadas controladas e evitar balanço; usar variações de rosca com propósito.','https://www.kwai.com/@breno.aceti'],
 ['Abdômen','Controle, amplitude e progressão importam; exercícios não isolam completamente abdômen superior ou inferior.','https://www.findglocal.com/US/New-York/1190071527511738/Breno.aceti']
];
const ACETI_FOOD=[
 ['Café da manhã','Pão com dois ovos, café sem açúcar e fruta','Adaptação de exemplos públicos: pão com ovo pode fazer parte da rotina'],
 ['Almoço','Arroz, feijão, frango ou peixe e legumes','Adaptação: arroz com feijão e proteínas simples'],
 ['Lanche','Banana com aveia e chia; ou pipoca caseira e fruta','Adaptação sem laticínios; observar fome e porções'],
 ['Jantar','Arroz e feijão com carne magra e salada; ou wrap com frango e vegetais','Adaptação ao padrão alimentar do Fitness 50']
];
function acetiFoodHTML(){
 return '<section class="panel"><h2>Ideias de cardápio · referências de Breno Aceti</h2><p>Exemplos adaptados para o Fitness 50, não são cardápios prescritos por Breno nem dieta individualizada. Ele defende escolhas sustentáveis, frequência e quantidade, sem alimentos proibidos.</p>'+
 ACETI_FOOD.map(([meal,menu,note])=>'<div class="history"><b>'+escapeHTML(meal)+'</b><p>'+escapeHTML(menu)+'</p><small>'+escapeHTML(note)+'</small></div>').join('')+
 '<p>Prefira alimentos minimamente processados na maior parte do tempo; ultraprocessados com moderação. Para ajustar quantidades, calorias e proteína, consulte nutricionista.</p><p><a href="https://www.findglocal.com/US/New-York/1190071527511738/Breno.aceti" target="_blank" rel="noopener">Fonte pública sobre escolhas alimentares ↗</a></p></section>';
}
function acetiTrainingHTML(){
 return '<section class="panel"><h2>Treino · referências públicas de Breno Aceti</h2><p>Recomendações educacionais verificadas em legendas públicas; não substituem as orientações do seu personal. Priorize técnica e movimentos principais antes de acessórios, conforme objetivo e recuperação.</p>'+
 ACETI_TIPS.map(([title,tip,url])=>'<div class="history"><b>'+escapeHTML(title)+'</b><p>'+escapeHTML(tip)+'</p><a href="'+url+'" target="_blank" rel="noopener">Consultar fonte pública ↗</a></div>').join('')+'</section>';
}
function renderNutrition() {
  const n = data.nutrition || {};
  $('#content').innerHTML = '<section class="panel"><div class="eyebrow">ALIMENTAÇÃO</div><h2>Orientações para a semana</h2><p>Busque uma fonte de proteína em cada refeição, legumes e verduras, frutas e carboidratos adequados à intensidade do treino. Hidrate-se ao longo do dia.</p><div class="history"><b>Café da manhã</b><p>Pão com ovos e café sem açúcar; varie com fruta.</p></div><div class="history"><b>Almoço e jantar</b><p>Arroz, feijão, frango, peixe, ovos ou carne magra, mais legumes. Ajuste porções à fome e ao treino.</p></div><div class="history"><b>Lanches</b><p>Banana com aveia e chia; outras frutas ou fontes de proteína sem leite.</p></div><p><b>Atenção à caseína:</b> evite leite, queijos, iogurtes e whey derivados do leite. Produtos sem lactose ainda podem conter caseína.</p><p>São sugestões gerais, não uma prescrição nutricional individualizada.</p></section>'+acetiFoodHTML()+'<section class="panel"><h2>Meu diário alimentar</h2><label>Data<input id="food-date" type="date" value="' + escapeHTML(n.date || new Date().toISOString().slice(0,10)) + '"></label><label>Refeições e observações<textarea id="food-notes" placeholder="O que comi, horários, água e como me senti">' + escapeHTML(n.notes || '') + '</textarea></label><button id="save-food" class="primary">Salvar alimentação</button><p class="footnote">O registro mais recente fica salvo neste aparelho.</p></section>';
}
let healthSection='Exames';function healthNav(){return '<section class="panel"><h2>Saúde e bem-estar</h2><div class="health-nav">'+['Exames','Sono','Dieta','Medidas'].map(x=>'<button data-health-section="'+x+'" class="'+(healthSection===x?'active':'')+'">'+x+'</button>').join('')+'</div></section>';}
function renderHealth() {
  const p = data.profile || {};
  const labs = data.labs || [];
  const fields = [['height','Altura (cm)','188'],['weight','Peso (kg)','90'],['waist','Cintura (cm)','92'],['bp','Pressão arterial (ex.: 130/80)',''],['restingHR','Frequência cardíaca em repouso (bpm)',''],['bodyFat','Gordura corporal (%)','']];
  $('#content').innerHTML = '<section class="panel"><div class="eyebrow">MEUS NÚMEROS</div><h2>Perfil e medidas</h2>' + fields.map(([key,label,placeholder])=>'<label>'+label+'<input data-profile="'+key+'" value="'+escapeHTML(p[key] ?? (key==='weight'?data.weight??'':key==='waist'?data.waist??'':''))+'" placeholder="'+placeholder+'"></label>').join('') + '<button id="save-profile" class="primary">Salvar medidas</button></section><section class="panel"><h2>Resultados de exames</h2><p>Insira os valores exatamente como aparecem no laudo, com unidade, data e intervalo de referência.</p><label>Data do exame<input id="lab-date" type="date"></label><label>Nome do exame<input id="lab-name" placeholder="Ex.: colesterol LDL"></label><div class="fields"><label>Resultado<input id="lab-value" placeholder="Ex.: 90"></label><label>Unidade<input id="lab-unit" placeholder="Ex.: mg/dL"></label></div><label>Referência do laboratório<input id="lab-reference" placeholder="Ex.: inferior a 100 mg/dL"></label><label>Observações<textarea id="lab-notes"></textarea></label><button class="primary" id="save-lab">Adicionar exame</button><h3>Exames registrados</h3>'+(labs.length?labs.map((x,i)=>'<div class="history"><b>'+escapeHTML(x.name)+' — '+escapeHTML(x.value)+' '+escapeHTML(x.unit)+'</b><p>'+escapeHTML(x.date)+' · Referência: '+escapeHTML(x.reference||'não informada')+'</p><small>'+escapeHTML(x.notes||'')+'</small><p><button class="secondary" data-delete-lab="'+i+'">Excluir registro</button></p></div>').join(''):'<p>Nenhum exame cadastrado.</p>')+'<p class="footnote">Este aplicativo não interpreta resultados nem substitui avaliação profissional. Seus dados ficam neste navegador; exporte backups e evite dispositivos compartilhados.</p></section>';
}
function renderHealthTracking(){
 const items=data.healthTracking||[];
 const history=items.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>{
 const old=items.filter(y=>y.name.toLowerCase()===x.name.toLowerCase()&&y.unit===x.unit&&y.date<x.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const delta=old&&Number.isFinite(Number(x.value))&&Number.isFinite(Number(old.value))?' · Variação: '+(Number(x.value)-Number(old.value)).toFixed(2)+' '+escapeHTML(x.unit):'';
 return '<div class="history"><b>'+escapeHTML(x.category)+' · '+escapeHTML(x.name)+': '+escapeHTML(x.value)+' '+escapeHTML(x.unit)+'</b><p>'+escapeHTML(x.date)+delta+'</p><small>'+escapeHTML(x.notes||'')+'</small></div>';
 }).join('');
 $('#content').insertAdjacentHTML('beforeend','<section class="panel"><h2>Exames, sono, dieta e medidas · comparativo</h2><p>Registre um indicador em diferentes datas para comparar valores. As variações não são interpretações clínicas.</p><label>Categoria<select id="track-category"><option>Exames</option><option>Sono</option><option>Dieta</option><option>Medidas</option></select></label><label>Indicador<input id="track-name" placeholder="LDL, horas de sono, água, cintura..." /></label><div class="fields"><label>Valor<input id="track-value" type="number" step="any"></label><label>Unidade<input id="track-unit" placeholder="mg/dL, h, L, cm..."></label></div><label>Data<input id="track-date" type="date" value="'+iso(new Date())+'"></label><label>Observações<textarea id="track-notes"></textarea></label><button class="primary" id="save-health-tracking">Salvar indicador</button><h3>Histórico comparativo</h3>'+(history||'<p>Sem indicadores registrados.</p>')+'<p class="footnote">Dados de saúde ficam neste navegador, sem sincronização nem criptografia clínica. Não substitui avaliação profissional.</p></section>');
}
function miniChart(rows,title){const max=Math.max(1,...rows.map(x=>Number(x.value)||0));return '<section class="panel"><h3>'+escapeHTML(title)+'</h3>'+rows.map(x=>'<div class="chart-row"><small>'+escapeHTML(x.label)+'</small><div class="chart-track"><span style="width:'+Math.max(2,100*(Number(x.value)||0)/max)+'%"></span></div><b>'+escapeHTML(x.value)+'</b></div>').join('')+'</section>';}
function renderProgress() {
  const entries=Object.values(data.weeks||{}).flatMap(w=>Object.values(w)).filter(r=>r?.savedAt);
  const all=unifiedActivities(),weeks={};all.forEach(x=>{const w=monday(new Date(x.date+'T12:00:00'));(weeks[w]||=[]).push(x)});const keys=Object.keys(weeks).sort().slice(-8);const count=keys.map(w=>({label:w.slice(5),value:weeks[w].length}));const distance=keys.map(w=>({label:w.slice(5),value:weeks[w].filter(x=>/corrida/i.test(x.name+' '+x.type)).reduce((sum,x)=>sum+(Number(x.details.distance)||0),0).toFixed(1)}));const m=(data.healthTracking||[]).filter(x=>x.category==='Medidas'&&/peso|cintura/i.test(x.name));const name=m.at(-1)?.name;const mr=m.filter(x=>x.name===name).slice(-8).map(x=>({label:x.date.slice(5),value:Number(x.value)||0}));$('#content').innerHTML=miniChart(count,'Atividades por semana')+miniChart(distance,'Corrida · km por semana')+(mr.length?miniChart(mr,'Evolução de '+name):'')+'<section class="panel"><h2>Minha evolução</h2><div class="stats"><div><strong>' +
    entries.length +
    '</strong><span>treinos registrados</span></div><div><strong>' +
    entries.reduce((s, r) => s + (Number(r.duration) || 0), 0) +
    '</strong><span>minutos registrados</span></div></div><h3>Medidas corporais</h3><label>Cintura (cm)<input id="waist" type="number" step="0.1" value="' +
    escapeHTML(data.waist ?? 92) +
    '"></label><label>Peso (kg)<input id="weight" type="number" step="0.1" value="' +
    escapeHTML(data.weight ?? 90) +
    '"></label><button class="primary" id="save-measures">Salvar medidas</button><p class="footnote">Referências iniciais: 92 cm de cintura e 90 kg. Seus dados ficam somente neste navegador. Exporte uma cópia regularmente.</p></section>';
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'library-muscle') { data.libraryMuscle = t.value; save(); renderLibrary(); }
  if (t.id === 'library-equipment') { data.libraryEquipment = t.value; save(); renderLibrary(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'library-search') {
    const pos = t.selectionStart;
    data.libraryQuery = t.value;
    renderLibrary();
    const next = $('#library-search');
    next.focus();
    next.setSelectionRange(pos, pos);
  }
});
document.addEventListener('click', e => {
  const t = e.target?.closest?.('button');
  if (!t) return;
  if(t.id==='beta-back'){if(tab==='semana'&&dirty)keepDraft();tab=navigationHistory.pop()||'inicio';render();return;}
  if(t.dataset.hubCategory){hubCategory=t.dataset.hubCategory;render();return;}
 if(t.dataset.hubAdd){const [n,d,u]=JSON.parse(t.dataset.hubAdd);const w=monday(new Date()),di=(new Date().getDay()+6)%7;if(data.weeks?.[w]?.[di]?.savedAt){alert('Treino já salvo. Use Adicionar atividade para registrar extras.');return;}const p=(data.weekPlans[w]||PERSONAL_FREE_WEIGHTS_PLAN).map(x=>x.map(y=>[...y]));if(p[di].some(x=>x[0]===n)){alert('Já adicionado.');return;}p[di].push([n,d,u||'ajustar']);data.weekPlans[w]=p;save();week=w;day=di;go('semana');return;}
 if(t.dataset.go){go(t.dataset.go);return;}
  if(t.id==='save-extra-activity'){
    const minutes=Number($('#extra-minutes').value),date=$('#extra-date').value;
    if(!(minutes>0)||!date){alert('Informe data e duração válida.');return;}
    data.extraActivities.push({type:$('#extra-type').value,date,week:monday(new Date(date+'T12:00:00')),day:(new Date(date+'T12:00:00').getDay()+6)%7,minutes,notes:$('#extra-notes').value.trim(),savedAt:new Date().toISOString()});
    save();tab='semana';render();return;
  }
  if(t.id==='save-health-tracking'){
    const name=$('#track-name').value.trim(),value=$('#track-value').value.trim(),unit=$('#track-unit').value.trim(),date=$('#track-date').value;
    if(!name||!value||!unit||!date){alert('Preencha indicador, valor, unidade e data.');return;}
    data.healthTracking.push({category:$('#track-category').value,name,value,unit,date,notes:$('#track-notes').value.trim()});
    save();render();return;
  }
  if(t.dataset.libraryMuscleChip){data.libraryMuscle=t.dataset.libraryMuscleChip;save();renderLibrary();return;}
  if(t.dataset.planningDay!==undefined){day=Number(t.dataset.planningDay);go('semana');return;}
  if(t.dataset.healthSection){healthSection=t.dataset.healthSection;render();return;}
  if(t.dataset.historyDate){document.querySelectorAll('[data-history-group]').forEach(el=>el.open=el.dataset.historyGroup===t.dataset.historyDate);return;}
  if (t.dataset.challengeNav) {challenge10Week=Math.max(0,Math.min(9,challenge10Week+Number(t.dataset.challengeNav)));render();return;}
  if (t.dataset.challengeSwitch) {const c=data.challenge10k;c.moveToFriday[challenge10Week]=!c.moveToFriday[challenge10Week];save();render();return;}
  if (t.dataset.saveRun) {
   const parent=t.closest('article'), fields={};
   parent.querySelectorAll('[data-run-field]').forEach(el=>fields[el.dataset.runField]=el.value.trim());
   const d=Number(fields.distance),mins=Number(fields.duration);
   if(fields.distance && (!Number.isFinite(d)||d<0))return;
   if(fields.duration && (!Number.isFinite(mins)||mins<0))return;
   if(fields.effort && (Number(fields.effort)<0||Number(fields.effort)>10))return;
   if(d>0&&mins>0){if(!fields.pace){const seconds=Math.round(mins*60/d);fields.pace=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}if(!fields.speed)fields.speed=(d*60/mins).toFixed(2);}
   data.challenge10k.logs[challenge10Week+':'+t.dataset.saveRun]={...fields,completed:!!parent.querySelector('[data-run-completed]')?.checked,savedAt:new Date().toISOString()};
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
    const x = LIBRARY[Number(t.dataset.libraryAdd)];
    if (!x) return;
    const targetWeek=monday(new Date()),targetDay=(new Date().getDay()+6)%7;
    if(data.weeks?.[targetWeek]?.[targetDay]?.savedAt){alert('O treino de hoje já foi salvo. Registre exercícios adicionais em atividades extras para preservar o histórico.');return;}
    const current=(data.weekPlans[targetWeek]||PERSONAL_FREE_WEIGHTS_PLAN).map(d=>d.map(y=>[...y]));
    if(current[targetDay].some(y=>libraryNormalize(y[0])===libraryNormalize(x[0]))){alert('Este exercício já está no treino de hoje.');return;}
    current[targetDay].push([x[0],x[1]==='Cardio'?'15 min':'3×12',x[2]==='Peso corporal'?'peso corporal':'ajustar']);
    data.weekPlans[targetWeek]=current;
    save();
    alert('Exercício adicionado ao treino de hoje.');
    week=targetWeek;day=targetDay;go('semana');
    return;
  }
  if (t.id === 'propose-week') propose();
  if (t.id === 'approve-week') {const n=shift(week,7),p=(data.proposals||{})[n];if(p){data.weekPlans[n]=p.plan;delete data.proposals[n];save();tab='planejamento';render();}}
  if (t.id === 'reject-week') {delete data.proposals[shift(week,7)];save();render();}
  if (t.id === 'add-extra') { $('#extra-list').insertAdjacentHTML('beforeend',extraExerciseHTML()); }
  if (t.classList.contains('remove-extra')) { t.closest('.extra-exercise').remove(); }
  if (t.id === 'save-workout') {
    const r = {...record(day)};
    document
      .querySelectorAll('[data-done]')
      .forEach(el => (r['done' + el.dataset.done] = el.checked));
    document.querySelectorAll('[data-sets]').forEach(el => (r['sets' + el.dataset.sets] = el.value));
    document.querySelectorAll('[data-reps]').forEach(el => {
      const i=el.dataset.reps;
      r['repsOnly'+i]=el.value;
      r['reps'+i]=r['sets'+i] ? r['sets'+i]+'×'+el.value : el.value;
    });
    document
      .querySelectorAll('[data-load]')
      .forEach(el => (r['load' + el.dataset.load] = el.value));
    document.querySelectorAll('[data-cardio-field]').forEach(el=>{
      const [i,key]=el.dataset.cardioField.split(':');
      (r['cardio'+i] ||= {})[key]=el.value.trim();
    });
    document.querySelectorAll('[data-set-rows]').forEach(el=>{
      const i=el.dataset.setRows;
      const count=el.querySelectorAll('[data-set-reps]').length;
      const prior=r['individualSets'+i]||[];
      const rows=Array.from({length:count},(_,j)=>({
        reps:el.querySelector('[data-set-reps="'+i+':'+j+'"]')?.value.trim()||'',
        load:el.querySelector('[data-set-load="'+i+':'+j+'"]')?.value.trim()||''
      }));
      r['individualSets'+i]=rows.some(x=>x.reps||x.load)?rows:prior;
    });
    r.effort = Number($('#effort').value);
    r.duration = $('#duration').value;
    r.notes = $('#notes').value;
    r.extras = Array.from(document.querySelectorAll('.extra-exercise')).map(el=>({name:el.querySelector('.extra-name').value.trim(),reps:el.querySelector('.extra-reps').value.trim(),load:el.querySelector('.extra-load').value.trim(),notes:el.querySelector('.extra-notes').value.trim()})).filter(x=>x.name);
    r.activityType = $('#activity-type').value;
    r.distance = $('#distance').value;
    if (!r.savedAt) {
      const effectiveDay = plan()[day];
      const storedWeek = data.weekPlans[week] || DAYS.map(([, , exercises]) => exercises.map(exercise => [...exercise]));
      storedWeek[day] = effectiveDay;
      data.weekPlans[week] = storedWeek;
    }
    r.savedAt = new Date().toISOString();
    (data.weeks[week] ||= {})[day] = r;
    save();try{localStorage.removeItem(DRAFT_KEY)}catch{}dirty=false;render();$('#saved').textContent='Treino salvo neste aparelho ✓';
  }
  if (t.dataset.agendaDay !== undefined) { data.agendaDay=Number(t.dataset.agendaDay); save(); render(); }
  if (t.id === 'save-class') {
    const name=$('#class-name').value.trim(), time=$('#class-time').value;
    if (!name || !time) { alert('Informe modalidade e horário confirmado.'); return; }
    (data.bluefitClasses ||= []).push({name,day:$('#class-day').value,time});
    save(); render();
  }
  if (t.dataset.removeClass !== undefined) {
    if (confirm('Excluir esta aula da sua agenda?')) {
      data.bluefitClasses.splice(Number(t.dataset.removeClass),1); save(); render();
    }
  }
  if (t.id === 'save-food') {
    data.nutrition = {date: $('#food-date').value, notes: $('#food-notes').value};
    save(); alert('Registro alimentar salvo.');
  }
  if (t.id === 'save-profile') {
    const p = data.profile || {};
    document.querySelectorAll('[data-profile]').forEach(el=>p[el.dataset.profile]=el.value);
    data.profile=p; data.weight=p.weight; data.waist=p.waist;
    save(); alert('Perfil e medidas salvos.');
  }
  if (t.id === 'save-lab') {
    const name=$('#lab-name').value.trim(), value=$('#lab-value').value.trim(), date=$('#lab-date').value;
    if (!name || !value || !date) { alert('Preencha data, nome e resultado do exame.'); return; }
    (data.labs ||= []).push({date,name,value,unit:$('#lab-unit').value,reference:$('#lab-reference').value,notes:$('#lab-notes').value});
    save(); render();
  }
  if (t.dataset.deleteLab !== undefined) {
    if (confirm('Excluir este resultado de exame?')) { data.labs.splice(Number(t.dataset.deleteLab),1); save(); render(); }
  }
  if (t.id === 'save-measures') {
    data.waist = $('#waist').value;
    data.weight = $('#weight').value;
    (data.healthTracking ||= []).push({category:'Medidas',name:'Cintura',value:String(data.waist),unit:'cm',date:iso(new Date()),notes:'Evolução'},{category:'Medidas',name:'Peso',value:String(data.weight),unit:'kg',date:iso(new Date()),notes:'Evolução'});save();
    alert('Medidas salvas neste aparelho.');
  }
  if (t.id === 'export') {
    downloadBackup(JSON.stringify(data, null, 2), 'fitness50-dados.json');
  }
  if (t.id === 'import-backup') $('#backup-file').click();
  if (t.id === 'export-previous-backup') {
    const previous = localStorage.getItem(KEY + '-pre-import');
    if (previous !== null) downloadBackup(previous, 'fitness50-antes-da-importacao.json');
  }
});
document.addEventListener('input', e => {
  if(tab==='semana'&&e.target.closest('#content')){dirty=true;keepDraft();}
  if (e.target.id === 'effort')
    $('#effort-label').textContent = e.target.value + '/10';
});

document.addEventListener('change', event => {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.id === 'backup-file' && input.files?.length) {
    void restoreBackup(KEY, input.files[0], $('#backup-status'));
    input.value = '';
  }
});

const originalMetrics=new WeakMap();
document.addEventListener('focusin',e=>{const t=e.target;if(tab!=='semana'||!(t instanceof HTMLInputElement)||!t.matches('[data-sets],[data-reps],[data-load]')||t.disabled||t.readOnly)return;originalMetrics.set(t,t.value);t.value='';});
document.addEventListener('focusout',e=>{const t=e.target;if(!originalMetrics.has(t))return;if(!t.value.trim())t.value=originalMetrics.get(t);originalMetrics.delete(t);if(tab==='semana'&&dirty)keepDraft();});
render();

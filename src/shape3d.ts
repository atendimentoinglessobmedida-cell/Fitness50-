import type { ExerciseRow, FitnessState } from './model';

type Location = 'Academia' | 'Personal' | 'Casa' | 'Litoral';
type Day = { lateralFirst?: boolean; title: string; location: Location; minutes: string; kind: 'strength' | 'run' | 'recovery'; rows: ExerciseRow[] };

const strength = (title: string, location: Location, rows: ExerciseRow[], minutes = '45–60 min'): Day =>
  ({ title, location, rows, kind: 'strength', minutes });
const cardio = (title: string, location: Location, minutes: string, guidance: string, kind: Day['kind'] = 'run'): Day =>
  ({title, location, minutes, kind, rows:[[title,minutes,guidance]]});
const row = (name: string, reps: string, rest = 90): ExerciseRow => [name,reps,'Descanso de ' + rest + ' s'];
const core = row('Abdominal na polia','3×12–15',60);
const lower = strength('Inferiores e core','Academia',[
  row('Leg press','3×8–10',150),row('Cadeira flexora','3×10–12'),row('Cadeira extensora','3×10–12'),
  row('Hip thrust','3×8–12',120),row('Panturrilha','3×12–15',60),row('Abdominal na polia','3×10–15',60),row('Prancha','2×45 s',60),
]);
const personalUpper = strength('Superiores com personal','Personal',[
  row('Supino inclinado com halteres','3×8–10',120),row('Remada unilateral','3×8–12',120),row('Desenvolvimento','3×8–12',120),
  row('Elevação lateral','3×12–20',60),row('Crucifixo inverso','3×12–15',60),row('Rosca direta','2×10–12',60),row('Tríceps francês','2×10–12',60),
]);
const personalLower = strength('Inferiores e core com personal','Personal',[
  row('Agachamento com halteres','3×8–12',120),row('Terra romeno','3×8–10',150),row('Afundo búlgaro','3×8–10 por perna',120),
  row('Elevação pélvica','3×10–12'),row('Panturrilha','3×12–20',60),row('Abdominal reverso','3×12–15',60),row('Dead bug','2×10 por lado',60),
]);
const upper = strength('Superiores Shape 3D','Academia',[
  row('Supino inclinado','3×8–10',120),row('Puxada alta','3×8–12',120),row('Remada baixa','3×8–12',120),
  row('Elevação lateral','4×12–20',60),row('Face pull','3×12–15',60),row('Rosca Scott','3×10–12',60),row('Tríceps na polia','3×10–12',60),
]);
export const shapeReferences = ['Elevação lateral','Puxada alta','Supino inclinado','Supino inclinado com halteres'];
export function prioritizeLateral(day: Day): Day {
  if (day !== upper) return day;
  const [press,pulldown,lowRow,lateral,...accessories] = day.rows;
  return {...day,lateralFirst:true,rows:[press,pulldown,lateral,lowRow,...accessories]};
}
const recovery = cardio('Recuperação ativa','Casa','25–35 min','Caminhada e mobilidade leves ou descanso.','recovery');
const intervals = cardio('Corrida intervalada','Academia','29–39 min','10 min de aquecimento, 6–8 tiros de 40 s com 80–100 s de recuperação e 5–10 min leves. Use 14–15 km/h somente se já tolera essa velocidade com controle. Com fadiga, faça corrida leve ou caminhada.');
const aerobic = cardio('Corrida aeróbica','Academia','30–40 min','Ritmo conversável. Troque por caminhada se a recuperação estiver ruim.');
const aerobicCore = {...aerobic,title:'Corrida aeróbica e core',minutes:'40–50 min',rows:[...aerobic.rows,core,row('Prancha lateral','2×30 s por lado',60)]};
const functional = strength('Funcional com peso corporal','Litoral',[
  row('Flexão inclinada','2×8–12',60),row('Agachamento livre','2×10–12',60),row('Afundo com apoio','2×8 por perna',60),row('Prancha','2×20–30 s',60),
],'30 min');
// Treino adaptado do vídeo enviado em 12/12/2026. O vídeo reúne quatro
// movimentos de costas e dois de bíceps; mantemos um único exercício de
// tríceps para que o sábado continue sendo um dia completo de braços, sem
// repetir puxadas e remadas do treino regular.
export const VIDEO_BACK_ARMS_DEC19_ROWS: ExerciseRow[] = [
  ['Aquecimento: bicicleta + mobilidade de ombros','8 min','5 min leves na bicicleta + 3 min de círculos de ombros, retração escapular e 1 série leve da puxada'],
  ['Puxada unilateral ajoelhada','3×10–12 por lado','15–18 kg por lado; descanso 90 s; tronco estável'],
  ['Remada unilateral na máquina','3×10–12 por lado','carga inicial moderada; RIR 2–3; descanso 90 s'],
  ['Remada aberta na máquina','3×10–12','25 kg como referência; fechar as escápulas sem embalo'],
  ['Pulldown com braços estendidos','2×12–15','15–20 kg; cotovelos quase estendidos; descanso 60 s'],
  ['Rosca Scott na máquina','3×10–12','27 kg; manter se concluir com RIR 2'],
  ['Rosca unilateral na polia baixa','2×10–12 por lado','5–7,5 kg por lado; cotovelo fixo; descanso 60 s'],
  ['Tríceps na polia','3×10–12','31 kg; sem balanço; descanso 60–90 s'],
  ['Face pull na polia','2×12–15','carga leve a moderada; puxar em direção ao rosto sem elevar os ombros; descanso 60 s'],
  ['Abdominal na polia alta','3×12–15','carga moderada; flexionar o tronco sem puxar com os braços; descanso 60 s'],
];
const videoBackArms = strength('Costas e braços · treino do vídeo','Academia',VIDEO_BACK_ARMS_DEC19_ROWS,'65–75 min');
const special: Record<string,Day> = {
  '2026-12-19':videoBackArms,
  '2026-12-20':{title:'Descanso',location:'Litoral',minutes:'0 min',kind:'recovery',rows:[]},
  '2026-12-21':{...cardio('Corrida leve e core','Litoral','35 min',''),rows:[
    ['Caminhada','5 min','Piso firme e plano'],
    ['Corrida leve','20 min','Ritmo de conversa, sem tiros'],
    ['Caminhada leve','3 min','Desacelere aos poucos'],
    row('Dead bug','2×10 por lado',45),row('Prancha lateral','2×25 s por lado',45),
  ]},
  '2026-12-22':{...functional,title:'Funcional e core sem equipamentos',rows:[
    ['Caminhada e mobilidade','5 min','Aquecimento leve'],
    row('Flexão de braços','2×8–12',60),...functional.rows.slice(1,2),
    row('Ponte de glúteos','2×12',60),row('Bird dog','2×10 por lado',45),row('Prancha','2×30 s',45),
  ]},
  '2026-12-23':{title:'Descanso',location:'Casa',minutes:'0 min',kind:'recovery',rows:[]},
  '2026-12-24':strength('Inferiores A e core','Academia',[
    row('Stiff com halteres','2×10–12'),row('Cadeira flexora','2×12'),
    row('Extensão de joelho sentada sem carga','2×12 por lado'),
    row('Hip thrust','2×12'),row('Cadeira abdutora','2×12'),row('Cadeira adutora','2×12'),
    row('Panturrilha em pé','2×15'),row('Abdominal curto no solo','2×12',60),row('Prancha lateral','2×20 s por lado',60),
  ],'40–50 min'),
  '2026-12-25':strength('Full body em casa · halteres, barra e peso corporal','Casa',[
    ['Mobilidade de ombros e quadril','5 min','Movimentos leves, sem impacto'],
    row('Supino no chão com halteres','3×10–12',90),
    row('Remada unilateral com halter e apoio','3×12 por lado',90),
    row('Ponte de glúteos sem carga','1×12',60),
    row('Desenvolvimento sentado com halteres','2×10–12',75),
    row('Elevação lateral com halteres','2×12',60),
    row('Panturrilha em pé sem carga','1×15',60),
    row('Rosca direta com barra','2×12',60),
    row('Tríceps francês com halter','2×12',60),
    row('Abdominal curto no solo','2×12',45),
    row('Prancha frontal','2×25 s',45),
  ],'40–45 min'),
  '2026-12-26':strength('Pernas completas e core','Academia',[
    ['Bicicleta leve','6 min','Resistência baixa'],
    row('Leg press 45°','2×10–12',120),row('Stiff com halteres','2×12',90),
    row('Cadeira extensora','2×12',90),row('Mesa flexora','2×12',90),
    row('Hip thrust','2×12',120),row('Cadeira abdutora','2×12',60),
    row('Cadeira adutora','2×12',60),row('Panturrilha em pé','3×12–15',60),
    row('Abdominal reverso','2×12',45),row('Prancha lateral','2×25 s por lado',45),
  ],'50–60 min'),
  '2026-12-27':strength('Costas, ombros e braços completos','Academia',[
    ['Mobilidade de ombros e puxada leve','5 min','Aquecimento progressivo'],
    row('Puxada alta','3×12',90),row('Remada baixa','3×12',90),
    row('Pulldown com braços estendidos','2×12',75),
    row('Desenvolvimento na máquina','2×12',90),row('Elevação lateral','2×12',60),
    row('Crucifixo inverso na máquina','2×12',60),
    row('Rosca Scott','2×12',75),row('Tríceps na polia','2×12',75),
    row('Rosca martelo com halteres','2×12',60),row('Tríceps francês na polia','2×12',60),
    row('Supino inclinado · opcional','2×12',90),
  ],'55–65 min'),
  '2026-12-28':strength('Inferiores A e core','Academia',[
    ['Bicicleta leve','5 min','Aquecimento e uma série leve de leg press; só retome sem dor.'],
    ['Leg press 45°','3×12','120 s · joelhos alinhados; alternativa leg press horizontal'],
    ['Flexora sentada','3×12','90 s · movimento controlado; alternativa mesa flexora'],
    ['Hip thrust','2×12','120 s · alternativa elevação pélvica'],
    ['Cadeira abdutora','2×12','60 s · alternativa abdução na polia'],
    ['Panturrilha','2×12','60 s · alternativa panturrilha sentada'],
    ['Abdominal na polia','2×12','60 s · alternativa abdominal curto'],
  ],'45–55 min'),
  '2026-12-29':strength('Peito, costas e tríceps','Academia',[
    ['Mobilidade de ombros e supino leve','5 min','Uma série de adaptação'],
    ['Supino inclinado','3×12','120 s · alternativa supino máquina'],
    ['Supino máquina','2×12','90 s · alternativa halteres'],
    ['Remada baixa','2×12','90 s · alternativa remada com apoio'],
    ['Crucifixo na máquina','2×12','60 s · alternativa crucifixo na polia'],
    ['Tríceps na polia','2×12','60 s · alternativa tríceps francês'],
  ],'40–50 min'),
  '2026-12-30':strength('Costas, bíceps e ombros','Academia',[
    ['Mobilidade de ombros e puxada leve','5 min','Inclua uma série de adaptação.'],
    ['Puxada alta neutra','3×12','90 s · sem embalo; se as costas estiverem cansadas da terça, reduza a carga.'],
    ['Crucifixo inverso na máquina','2×12','60 s · peito apoiado'],
    ['Elevação lateral com halteres','3×12','60 s · movimento controlado'],
    ['Rosca direta com barra W','2×12','75 s · cotovelos junto ao corpo'],
    ['Rosca martelo sentada','2×12','60 s · sem balanço'],
    ['Corrida leve opcional','10–15 min','Ritmo de conversa, sem tiros. Poupe as pernas para quinta.'],
  ],'35–45 min + cardio opcional'),
  '2026-12-31':strength('Inferiores B e core','Academia',[
    ['Bicicleta leve','5 min','Aquecimento sem dor; série leve de adaptação'],
    ['Stiff com halteres','3×12','120 s · quadril para trás, coluna neutra; alternativa terra romeno com barra'],
    ['Cadeira extensora','2×12','90 s · amplitude confortável; alternativa leg press leve'],
    ['Mesa flexora','2×12','90 s · alternativa flexora sentada'],
    ['Hip thrust','2×12','120 s · alternativa elevação pélvica'],
    ['Cadeira adutora','2×12','60 s · alternativa adução na polia'],
    ['Panturrilha','2×12','60 s · alternativa panturrilha sentada'],
    ['Abdominal curto','2×12','60 s · alternativa abdominal na polia'],
  ],'45–55 min'),
  '2027-01-01':{title:'Ano-Novo · descanso',location:'Casa',minutes:'0 min',kind:'recovery',rows:[]},
  '2027-01-02':strength('Superiores completos','Academia',[
    ['Mobilidade de ombros e remada leve','5 min','Uma série de adaptação'],
    ['Supino inclinado','3×12','120 s · alternativa supino máquina'],
    ['Puxada alta','3×12','90 s · alternativa puxada unilateral'],
    ['Remada baixa','2×12','90 s · alternativa remada com apoio'],
    ['Desenvolvimento na máquina','2×12','90 s · alternativa halteres sentados'],
    ['Elevação lateral','2×12','60 s · alternativa polia'],
    ['Rosca Scott','2×12','60 s · alternativa rosca direta'],
    ['Tríceps na polia','2×12','60 s · alternativa tríceps francês'],
  ],'50–60 min'),
  '2027-01-03':cardio('5 km confortáveis · opcional','Academia','Até 40 min','Comece com caminhada 5 min; ritmo de conversa. Caminhe ou descanse se houver dor, fadiga ou sono ruim.'),
  '2027-01-04':lower,'2027-01-05':personalUpper,
};
const regular = [lower,personalUpper,recovery,personalLower,intervals,upper,aerobicCore];

export function threeSets(date:string, prescription:string) {
  return date < '2026-12-30' ? prescription : prescription.replace(/^[24](?=\s*[×x]\s*\d)/,'3');
}

export function shapeDay(date: string, day: number) {
  if (date < '2026-11-30') return undefined;
  const session=special[date] ?? regular[day];
  if(!session || date<'2026-12-30')return session;
  const rows=session.rows.map((row):ExerciseRow=>{
    const copy:ExerciseRow=[...row];
    copy[1]=threeSets(date,row[1]);
    return copy;
  });
  return {...session,rows};
}

export function weeklyDate(week: string, day: number) {
  const date = new Date(week + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + day);
  return date.toISOString().slice(0,10);
}

export function shapeNutrition(day: Day) {
  return {
    before: day.kind === 'recovery' ? 'Hidrate-se e mantenha sua rotina de refeições.' : 'Água e um carboidrato que você tolere, como banana ou pão. Ajuste a porção à sessão.',
    after: day.kind === 'recovery' ? 'Siga sua alimentação habitual.' : 'Combine proteína e carboidrato. Ex.: ovos ou tofu com arroz e legumes, também sem caseína.',
    recovery: day.kind === 'strength' ? 'Se houver dor, inchaço ou fadiga persistente, reduza a sessão. Evite tiros em dias de pernas.' : 'Se o sono ou a recuperação estiverem ruins, escolha caminhada ou descanso.',
  };
}

export function shapeContext(state: FitnessState, week: string, day: number) {
  const record = state.weeks?.[week]?.[day];
  const hasIndexedRecord = record && Object.keys(record).some(key=>/^(savedAt|done|reps|load|sets|cardio|individualSets|extras)/.test(key));
  if (hasIndexedRecord || state.productV2?.plans[week] || state.shape3dCustomDays?.[week + ':' + day]) return undefined;
  return shapeDay(weeklyDate(week,day),day);
}

export function targetRepetitions(prescription: string) {
  const match = prescription.match(/^\d+×(\d+)(?:[–-](\d+))?(?!\d)/);
  return /\bs\b/.test(prescription) ? 0 : Number(match?.[2] ?? match?.[1] ?? 0);
}
const clean = (name: string) => name.trim().toLocaleLowerCase('pt-BR');
const kilos = (load: string) => /^(\d+(?:[.,]\d+)?)\s*kg$/i.test(load.trim()) ? Number(load.trim().replace(',','.').replace(/\s*kg$/i,'')) : null;

export function loadTarget(state:FitnessState,name:string,date:string) {
  const sessions=new Map<string,number[]>();
  const add=(when:string,value:unknown)=>{
    const raw=String(value??'').trim();
    const kg=kilos(/^\d+(?:[.,]\d+)?$/.test(raw)?raw+' kg':raw);
    if(kg && kg>0 && when<date) sessions.set(when,[...(sessions.get(when)??[]),kg]);
  };
  for(const [week,days] of Object.entries(state.weeks)){
    for(const [d,record] of Object.entries(days)){
      const day=Number(d), when=weeklyDate(week,day);
      if(!record.savedAt || when>=date)continue;
      const names=state.productV2?.plans?.[week]?.[day]?.map(row=>row.name) ??
        state.weekPlans[week]?.[day]?.map(row=>row[0]) ?? [];
      names.forEach((n,i)=>{
        if(!record['done'+i] || clean(n)!==clean(name))return;
        const sets=record['individualSets'+i];
        if(Array.isArray(sets))for(const set of sets)if(Number(set?.reps)>0)add(when,set.load);
        if(!sessions.has(when))add(when,record['load'+i]);
      });
      for(const extra of record.extras??[])if(extra.name && clean(extra.name)===clean(name))add(when,extra.load);
    }
  }
  for(const set of Object.values(state.productV2?.series??{})){
    if(clean(set.name)===clean(name) && Number(set.reps)>0)add(weeklyDate(set.week,set.day),set.load);
  }
  const when=[...sessions.keys()].sort().at(-1);
  if(!when)return 'Carga a definir · sem registro compatível em kg';
  const values=sessions.get(when)!;
  const weight=Math.min(...values).toLocaleString('pt-BR');
  return 'Carga de referência: '+weight+' kg · '+when.split('-').reverse().join('/')+
    (new Set(values).size>1?' · menor carga registrada no dia':'');
}

export function exerciseHistory(state: FitnessState, name: string, date: string, targetReps: number, targetSets: number) {
  const sessions = Object.entries(state.weeks).flatMap(([week, days]) => Object.entries(days).flatMap(([day, record]) => {
    const when = weeklyDate(week,Number(day));
    if (!record.savedAt || when >= date) return [];
    const index = state.weekPlans[week]?.[Number(day)]?.findIndex(row => clean(row[0]) === clean(name)) ?? -1;
    if (index < 0 || !record['done'+index]) return [];
    const sets = record['individualSets'+index] as {load:string;reps:string;rir?:string}[] | undefined;
    const load = sets?.filter(set=>set.load).at(-1)?.load || String(record['load'+index] ?? '');
    return [{when,sets,load}];
  })).sort((a,b)=>b.when.localeCompare(a.when));
  const last = sessions[0];
  if (!last?.load) return 'Calibrar · sem carga anterior compatível';
  const recent = sessions.slice(0,2);
  const load = kilos(last.load);
  const qualified = recent.length === 2 && targetReps > 0 && targetSets > 0 && load !== null && load > 0 && recent.every(session =>
    session.sets?.length === targetSets && session.sets.every(set =>
      /^\d+$/.test(set.reps) && Number(set.reps) >= targetReps && /^\d+$/.test(set.rir ?? '') && Number(set.rir ?? "") >= 2 && kilos(set.load) === load));
  if (qualified && load !== null) {
    const format = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
    return 'Aumentar se houver incremento disponível de 2,5–5%: '+
      format.format(load*1.025)+'–'+format.format(load*1.05)+' kg · última carga: '+last.load;
  }
  const hard = last.sets?.some(set=>set.rir === '0' || set.rir === '1');
  return (hard ? 'Reduzir se o esforço continuar alto' : 'Manter e registrar repetições e RIR') + ' · última carga: ' + last.load;
}

export function weeklySummary(state: FitnessState, week: string) {
  const end = weeklyDate(week,6);
  const fallsWithin = (date: string) => date >= week && date <= end;
  const training = Object.entries(state.weeks[week] ?? {}).filter(([,record])=>record.savedAt);
  const series = new Map<string,number>();
  const loads: {name:string;load:string;date:string}[] = [];
  let minutes = 0;
  for (const [day, record] of training) {
    minutes += Number(record.duration) || 0;
    const rows = state.weekPlans[week]?.[Number(day)] ?? [];
    rows.forEach(([name],index)=>{
      if (!record['done'+index]) return;
      const sets = record['individualSets'+index] as {reps:string;load:string;rir?:string}[] | undefined;
      const effective = sets?.filter(set=>Number(set.reps)>0 && /^[0-3]$/.test(set.rir ?? '')).length ?? 0;
      if (effective) {
        const group = /agachamento|leg press|flexora|extensora|terra|hip thrust|pélvica|afundo|panturrilha/i.test(name) ? 'Inferiores' :
          /abdominal|prancha|dead bug/i.test(name) ? 'Core' : /supino|remada|puxada|rosca|desenvolvimento|elevação lateral|face pull|crucifixo|tríceps/i.test(name) ? 'Superiores' : 'Outros';
        series.set(group,(series.get(group) ?? 0)+effective);
      }
      const load = sets?.filter(set=>set.load).at(-1)?.load || String(record['load'+index] ?? '');
      if (load && !/descanso|https?:/i.test(load)) loads.push({name,load,date:weeklyDate(week,Number(day))});
    });
  }
  const extras = state.extraActivities.filter(item=>fallsWithin(item.date ?? ''));
  const runs = extras.filter(item=>/corrida/i.test(item.type)).map(item=>({date:item.date,minutes:item.minutes,notes:item.notes}));
  for (const [key,record] of Object.entries(state.challenge10k?.logs ?? {})) {
    const [index,kind] = key.split(':');
    if (!/^\d+$/.test(index) || (!record.savedAt && !record.completed)) continue;
    const offset = kind==='easy' ? 0 : kind==='long' ? 4 : state.challenge10k.moveToFriday?.[index] ? 2 : 3;
    const date = weeklyDate('2026-11-18',Number(index)*7+offset);
    if (!fallsWithin(date)) continue;
    runs.push({date,minutes:Number(record.duration)||0,notes:['Desafio 10 km',record.distance ? record.distance+' km' : '',record.pace ? record.pace+' min/km' : ''].filter(Boolean).join(' · ')});
    minutes += Number(record.duration)||0;
  }
  for (const [day,record] of training) {
    if (!/corrida/i.test(record.activityType ?? '')) continue;
    runs.push({date:weeklyDate(week,Number(day)),minutes:Number(record.duration)||0,notes:record.distance ? record.distance+' km' : record.notes});
  }
  runs.sort((a,b)=>a.date.localeCompare(b.date));
  const metrics = state.healthTracking.filter(item=>fallsWithin(item.date ?? '') && /peso|cintura|abdom|sono|recupera/i.test(item.name ?? ''));
  minutes += extras.reduce((total,item)=>total+(Number(item.minutes)||0),0);
  return { training:training.length, extras:extras.length, minutes, series:[...series], loads, runs, metrics };
}

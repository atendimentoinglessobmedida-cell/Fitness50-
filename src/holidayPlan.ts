import {shapeDay,weeklyDate} from './shape3d.ts';
import type {ExerciseRow, FitnessState} from './model';

type HolidayDay = {title:string; note:string; rows:ExerciseRow[]};
type HolidayWeek = Partial<Record<number,HolidayDay>>;
export const GYM_PROGRESSION = 'Se fez 12 em todas as séries com 2 sobrando em duas sessões no mesmo equipamento, teste o menor aumento. Não acrescente séries.';
export const TRAINER_PROGRESSION = 'Se a carga disponível já chegou ao limite e 12 ficou fácil, progrida para 13–15 com boa técnica em um ou dois exercícios. Não acrescente séries.';
const rest = (title:string, note:string):HolidayDay => ({title,note,rows:[]});
const normal = 'Última carga bem executada; deixe 2–3 repetições sobrando.';
const light = 'Carga leve; deixe pelo menos 3 repetições sobrando.';
const leg = (note:string):ExerciseRow[] => [
 ['Leg press','3×8–12',note],['Flexora sentada','3×8–12',note],
 ['Hip thrust na máquina','2×10–12',normal],
];
const run = ():HolidayDay => ({title:'5 km confortáveis · opcional',
 note:'Se estiver recuperado, corra em ritmo de conversa. Se as pernas estiverem pesadas, caminhe ou descanse.',
 rows:[['Corrida leve ou caminhada','Até 5 km','Ritmo confortável; sem tiros ou meta de tempo.']]});
function beachWeek(day:number,note:string):HolidayDay {
 const plan=shapeDay(weeklyDate('2026-12-21',day),day)!;
 return {title:plan.title,note,rows:plan.rows.map(row=>[...row])};
}
export const HOLIDAY_WEEKS: Record<string,HolidayWeek> = {
 '2026-12-14': {
  5:{title:'Braços e costas · stiff e abdominal',note:'Mantenha a carga confortável. Stiff é opcional: só faça se o joelho não incomodar. Sem agachamento ou corrida.',rows:[
   ['Rosca Scott','2×10–12',light],
   ['Rosca martelo sentada','2×10–12',light],
   ['Tríceps na máquina ou na polia com apoio','2×10–12',light],
   ['Stiff com halteres · opcional','2×10–12','Carga leve, joelhos levemente flexionados e amplitude confortável. Pule se houver dor.'],
   ['Abdominal curto no solo','2×12','Movimento controlado, sem puxar o pescoço.'],
   ['Puxada alta sentada','2×10–12',light],
   ['Remada com apoio no peito','2×10–12',light],
   ['Crucifixo inverso na máquina','2×10–12',light],
  ]},
  6:rest('Recesso · descanso','Caminhada leve opcional. Não há treino para repor.'),
 },
 '2026-12-21': {
  0:beachWeek(0,'Praia · 35 min. Corra em piso firme e plano. Se necessário, caminhe.'),
  1:beachWeek(1,'Praia · 30 min. Peso corporal, sem saltos.'),
  2:rest('Descanso','Sem treino hoje.'),
  3:beachWeek(3,'Academia · inferiores e core. Aqueça 5 min. Só sem dor; suspenda se incomodar. '+normal),
  4:beachWeek(4,'Casa · 40–45 min. Faça na ordem. Pernas só para ativação leve; pule se houver dor ou fadiga. '+normal),
  5:beachWeek(5,'Academia · 50–60 min. Faça uma série leve de adaptação no leg press. Retome sem aumentar cargas, em amplitude confortável. Pare se houver dor.'),
  6:beachWeek(6,'Academia · 55–65 min. Deixe 2–3 repetições em reserva. Supino opcional para manter o segundo estímulo de peito.'),
 },
 '2026-12-28': {
  0:{title:'Academia · inferiores',note:'Se a corrida de domingo deixou as pernas doloridas, reduza ou adie a sessão. '+GYM_PROGRESSION,rows:leg(normal)},
  1:rest('Descanso ou caminhada','Sem sessão com o personal.'),
  2:{title:'Academia · superiores',note:GYM_PROGRESSION,rows:[
   ['Supino máquina','3×8–12',normal],['Puxada alta máquina','3×8–12',normal],
   ['Remada sentada máquina','2×10–12',normal],['Elevação lateral com halteres','2×12–15',normal],
  ]},
  3:rest('Véspera de Ano-Novo · descanso','Caminhada leve opcional.'),
  4:rest('Ano-Novo · descanso','Caminhada leve opcional.'),
  5:{title:'Academia · corpo inteiro leve',note:'Sessão curta; mantenha as pernas leves se for correr amanhã.',rows:[
   ['Leg press','2×10–12',light],['Supino máquina','2×10–12',light],
   ['Remada sentada máquina','2×10–12',light],['Dead bug','2×8 por lado','Controle lombar'],
  ]},
  6:run(),
 },
 '2027-01-04': {
  0:{title:'Academia · inferiores',note:'Com o personal amanhã, mantenha a sessão leve. Se ele planejar pernas, prefira caminhada ou mobilidade hoje.',rows:[['Leg press','2×10–12',light],['Flexora sentada','2×10–12',light],['Hip thrust na máquina','2×10–12',light]]},
  1:rest('Retorno ao personal','Siga o treino definido pelo personal. Retome com técnica e cargas confortáveis, sem tentar compensar o recesso.'),
  2:rest('Recuperação · retorno à rotina','Caminhada ou mobilidade leve, se quiser. Descanse se sentir cansaço do treino anterior.'),
 },
};

export function holidayAppliedKey(key:string){
 if(key==='2026-12-21:4')return key+':fullbody';
 if(key==='2026-12-14:5') return key+':r3';
 if(/^2027-01-04:[012]$/.test(key)) return key+':r2';
 if(/^2026-12-21:[56]$/.test(key))return key+':fim-de-semana';
 if(/^2026-12-21:[2-4]$/.test(key))return key+':ab';
 return /^2026-12-21:[01]$/.test(key) ? key+':praia' : key;
}
export const holidayKey = (week:string,day:number) => week+':'+day;
export function activeHolidayDay(state:Pick<FitnessState,'holiday2026Applied'>,week:string,day:number) {
 return state.holiday2026Applied?.[holidayAppliedKey(holidayKey(week,day))] === true ? HOLIDAY_WEEKS[week]?.[day] : undefined;
}
export function pendingHolidayDays(state:Partial<FitnessState>, hasDraft:(key:string)=>boolean) {
 return Object.entries(HOLIDAY_WEEKS).flatMap(([week,days])=>Object.entries(days).flatMap(([index,session])=>{
  const day=Number(index), key=holidayKey(week,day);
  const record=state.weeks?.[week]?.[day];
  const series=Object.values(state.productV2?.series??{}).some(set=>set.week===week&&set.day===day);
  return !session || state.holiday2026Applied?.[holidayAppliedKey(key)] || (record && Object.keys(record).length) || series || hasDraft(key)
   ? [] : [{week,day,key,session}];
 }));
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {activeHolidayDay, HOLIDAY_WEEKS, pendingHolidayDays} from '../src/holidayPlan.ts';

test('recesso começa em 20/12, praia até terça e o plano vai até 06/01',()=>{
 const days=pendingHolidayDays({},()=>false).filter(x=>x.key!=='2026-12-14:5');
 assert.equal(days.length,18);
 const dates=days.map(({week,day})=>new Date(Date.parse(week+'T00:00:00Z')+day*86400000).toISOString().slice(0,10));
 assert.equal(dates[0],'2026-12-20');
 assert.equal(dates.at(-1),'2027-01-06');
 assert.equal(days[0].session.rows.length,0);
 for(const {session} of days.slice(1,3)){
  assert.match(session.note,/Praia/);
  assert.ok(session.rows.some(([name])=>/Dead bug|Prancha/.test(name)));
 }
 assert.match(days[4].session.note,/Academia · inferiores/);
 assert.equal(days[3].session.rows.length,0);
 for(const i of [4,6]){
  const names=days[i].session.rows.map(r=>r[0]).join(';');
  for(const re of [/flexora/,i===6?/Cadeira extensora/:/joelho|perna estendida/,/abdutora/,/adutora/,/Panturrilha/,/Abdominal/,/Prancha/,/Hip thrust|pélvica/])assert.match(names,re);
  assert.doesNotMatch(names,/agachamento|dead bug/i);
 }
 for(const i of [5,7]){
  const names=days[i].session.rows.map(r=>r[0]).join(';');
  for(const re of [/Supino/,/Remada/,/Elevação lateral/,/Rosca/,/Tríceps/])assert.match(names,re);
 }
 assert.match(HOLIDAY_WEEKS['2027-01-04'][1].title,/Retorno ao personal/);
 assert.deepEqual(Object.entries(HOLIDAY_WEEKS['2026-12-28']).filter(([,s])=>s.title.startsWith('Academia')).map(([d])=>d),['0','1','2','3','5']);
 assert.ok(days.every(({session})=>!session.rows.some(row=>row.some(field=>/\b\d+\s*kg\b/.test(field)))));
});

test('protege treino salvo, registro parcial, séries existentes, rascunho e aplicação anterior',()=>{
 const state:any={weekPlans:{'2026-12-28':{2:[['Puxada alta neutra']]}},weeks:{'2026-12-21':{0:{savedAt:'2026-12-21'},1:{done0:true}}},productV2:{series:{fixture:{week:'2026-12-28',day:1}}},holiday2026Applied:{'2026-12-28:2:superiores':true}};
 const days=pendingHolidayDays(state,key=>key==='2026-12-28:0');
 for(const key of ['2026-12-21:0','2026-12-21:1','2026-12-28:0','2026-12-28:1','2026-12-28:2']) {
  assert.ok(!days.some(day=>day.key===key),key);
 }
 assert.equal(activeHolidayDay(state,'2026-12-28',0),undefined);
 assert.match(activeHolidayDay(state,'2026-12-28',2)?.title??'',/Costas, bíceps e ombros/);
 assert.equal(activeHolidayDay(state,'2027-01-04',0),undefined);
});

test('atualiza o plano anterior sem substituir registro ou rascunho',()=>{
 const k='2026-12-21:2', k2='2026-12-21:5';
 const old={holiday2026Applied:{[k]:true,[k2]:true}};
 assert.ok(pendingHolidayDays(old,()=>false).some(x=>x.key===k));
 assert.ok(!pendingHolidayDays(old,key=>key===k2).some(x=>x.key===k2));
 assert.ok(!pendingHolidayDays({...old,weeks:{'2026-12-21':{2:{savedAt:'2026-12-23'}}}},()=>false).some(x=>x.key===k));
 assert.match(activeHolidayDay({holiday2026Applied:{[k+':ab']:true}},'2026-12-21',2)?.title??'',/Descanso/);
});

test('reaplica somente 04–06/01 sem apagar registro ou rascunho',()=>{
 const week='2027-01-04', key=week+':1';
 const old={holiday2026Applied:{[week+':0']:true,[key]:true,[week+':2']:true}};
 assert.deepEqual(pendingHolidayDays(old,()=>false).filter(x=>x.week===week).map(x=>x.day),[0,1,2]);
 assert.ok(!pendingHolidayDays(old,k=>k===key).some(x=>x.key===key));
 assert.ok(!pendingHolidayDays({...old,weeks:{[week]:{1:{savedAt:'2027-01-05'}}}},()=>false).some(x=>x.key===key));
 assert.match(activeHolidayDay({holiday2026Applied:{[key+':r2']:true}},week,1)?.title??'',/Retorno ao personal/);
 assert.equal(HOLIDAY_WEEKS[week][1].rows.length,0);
 assert.match(HOLIDAY_WEEKS[week][2].title,/Recuperação/);
});

test('19/12 inclui três exercícios de costas sem dead bug nem perda de dados',()=>{
 const week='2026-12-14',key=week+':5';
 const day=pendingHolidayDays({},()=>false).find(x=>x.key===key);
 assert.match(day?.session.title??'',/Braços/);
 assert.deepEqual(day?.session.rows.map(row=>row[0]),['Rosca Scott','Rosca martelo sentada','Tríceps na máquina ou na polia com apoio','Stiff com halteres · opcional','Abdominal curto no solo','Puxada alta sentada','Remada com apoio no peito','Crucifixo inverso na máquina']);
 assert.ok(day?.session.rows.slice(0,4).every(row=>row[1]==='2×10–12'));
 assert.match(day?.session.note??'',/Sem agachamento ou corrida/);
 assert.ok(day?.session.rows.slice(-3).every(row=>row[1]==='2×10–12'));
 const previous={holiday2026Applied:{[key]:true,[key+':r2']:true}};
 assert.ok(pendingHolidayDays(previous,()=>false).some(x=>x.key===key));
 assert.ok(!pendingHolidayDays(previous,k=>k===key).some(x=>x.key===key));
 assert.match(activeHolidayDay({holiday2026Applied:{[key+':r3']:true}},week,5)?.title??'',/Braços e costas/);
 assert.equal(HOLIDAY_WEEKS[week][4],undefined);
 assert.match(HOLIDAY_WEEKS[week][6]?.title??'',/descanso/);
 assert.ok(!pendingHolidayDays({weeks:{[week]:{5:{done0:true}}}},()=>false).some(x=>x.key===key));
 assert.ok(!pendingHolidayDays({},k=>k===key).some(x=>x.key===key));
});

test('25/12: full body em casa atualiza o plano antigo sem substituir rascunhos ou registros',()=>{
 const key='2026-12-21:4';
 const old={holiday2026Applied:{[key+':ab']:true}};
 const friday=pendingHolidayDays(old,()=>false).find(x=>x.key===key);
 assert.match(friday?.session.title??'',/Full body em casa/);
 const names=friday?.session.rows.map(r=>r[0]).join(';')??'';
 for(const re of [/halteres/,/barra/,/Ponte/,/Panturrilha/,/Prancha/])assert.match(names,re);
 assert.doesNotMatch(names,/máquina|polia|agachamento|dead bug/i);
 assert.ok(!pendingHolidayDays(old,k=>k===key).some(x=>x.key===key));
 assert.ok(!pendingHolidayDays({...old,weeks:{'2026-12-21':{4:{savedAt:'2026-12-25'}}}},()=>false).some(x=>x.key===key));
});

test('fim de semana: atualizar só dias livres da divisão anterior',()=>{
 const week='2026-12-21';
 const old={holiday2026Applied:{[week+':5:ab']:true,[week+':6:ab']:true}};
 const days=pendingHolidayDays(old,()=>false).filter(x=>x.week===week&&x.day>=5);
 assert.equal(days.length,2);
 for(const re of [/Leg press/,/Stiff/,/extensora/])assert.match(JSON.stringify(days[0].session.rows),re);
 for(const re of [/Puxada/,/Desenvolvimento/,/inverso/,/Scott/,/martelo/,/Tríceps francês/,/Tríceps na polia/])assert.match(JSON.stringify(days[1].session.rows),re);
 assert.ok(!pendingHolidayDays(old,k=>k===week+':5').some(x=>x.key===week+':5'));
});

 test('método 27/12 a 03/01: cinco sessões de força, dia 1 descanso, sem substituir rascunho',()=>{
 const week='2026-12-28'; const old={holiday2026Applied:{[week+':0']:true}};
 assert.ok(pendingHolidayDays(old,()=>false).some(x=>x.key===week+':0'));
 assert.ok(!pendingHolidayDays(old,k=>k===week+':0').some(x=>x.key===week+':0'));
 assert.equal(HOLIDAY_WEEKS[week][4].rows.length,0);
 assert.match(HOLIDAY_WEEKS[week][4].note,/Academia fechada/);
 for(const day of [0,1,3,5]){const session=HOLIDAY_WEEKS[week][day];assert.match(session.note,/2–3 RIR/);assert.ok(session.rows.some(row=>row[1]==='3×12'));}
 assert.match(HOLIDAY_WEEKS['2026-12-21'][6].title,/Costas, ombros e braços/);
 });

test('quarta substitui recuperação apenas quando não iniciada',()=>{
 const key='2026-12-28:2';
 const old={holiday2026Applied:{[key+':metodo']:true}};
 const day=pendingHolidayDays(old,()=>false).find(d=>d.key===key);
 assert.equal(day?.session.rows.length,7);
 assert.ok(!pendingHolidayDays(old,k=>k===key).some(d=>d.key===key));
 assert.ok(!pendingHolidayDays({...old,weeks:{'2026-12-28':{2:{done0:true}}}} as any,()=>false).some(d=>d.key===key));
});

test('quarta já marcada como atualizada recupera ficha vazia ou de recuperação sem sobrescrever progresso',()=>{
 const week='2026-12-28', key=week+':2';
 const state:any={holiday2026Applied:{[key+':superiores']:true}};
 const pending=()=>pendingHolidayDays(state,()=>false).find(d=>d.key===key);
 assert.equal(pending()?.session.rows.length,7);
 state.weekPlans={[week]:{2:[]}};
 assert.ok(pending());
 state.weekPlans[week][2]=HOLIDAY_WEEKS[week][2].rows;
 assert.equal(pending(),undefined);
 state.productV2={plans:{[week]:{2:[{name:'Caminhada ou corrida leve'}]}}};
 assert.ok(pending());
 assert.ok(!pendingHolidayDays(state,k=>k===key).some(d=>d.key===key));
 state.productV2.series={fixture:{week,day:2}};
 assert.equal(pending(),undefined);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {activeHolidayDay, HOLIDAY_WEEKS, pendingHolidayDays} from '../src/holidayPlan.ts';

test('recesso começa em 20/12, academia volta em 23/12, e encerra em 03/01',()=>{
 const days=pendingHolidayDays({},()=>false);
 assert.equal(days.length,15);
 const dates=days.map(({week,day})=>new Date(Date.parse(week+'T00:00:00Z')+day*86400000).toISOString().slice(0,10));
 assert.equal(dates[0],'2026-12-20');
 assert.equal(dates.at(-1),'2027-01-03');
 const trip=days.slice(0,3);
 assert.deepEqual(trip.map(({session})=>session.rows.length),[0,4,0]);
 assert.match(days[3].session.title,/Volta à academia/);
 assert.match(days[3].session.note,/Sem teste de aumento/);
 assert.deepEqual(Object.entries(HOLIDAY_WEEKS['2026-12-28']).filter(([,s])=>s.title.startsWith('Academia')).map(([d])=>d),['0','2','5']);
 assert.ok(days.every(({session})=>!session.rows.some(row=>row.some(field=>/\b\d+\s*kg\b/.test(field)))));
});

test('protege treino salvo, registro parcial, séries existentes, rascunho e aplicação anterior',()=>{
 const state:any={weeks:{'2026-12-21':{0:{savedAt:'2026-12-21'},1:{done0:true}}},productV2:{series:{fixture:{week:'2026-12-28',day:1}}},holiday2026Applied:{'2026-12-28:2':true}};
 const days=pendingHolidayDays(state,key=>key==='2026-12-28:0');
 for(const key of ['2026-12-21:0','2026-12-21:1','2026-12-28:0','2026-12-28:1','2026-12-28:2']) {
  assert.ok(!days.some(day=>day.key===key),key);
 }
 assert.equal(activeHolidayDay(state,'2026-12-28',0),undefined);
 assert.match(activeHolidayDay(state,'2026-12-28',2)?.title??'',/superiores/);
 assert.equal(activeHolidayDay(state,'2027-01-04',0),undefined);
});

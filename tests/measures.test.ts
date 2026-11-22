import { describe, expect, it } from 'vitest';
import { appendChangedMeasures } from '../src/measures';
const date='2026-11-21';
describe('medidas corporais',()=>{
 it('não duplica registros iguais no mesmo dia',()=>{
  const once=appendChangedMeasures([],date,'90','92',()=> 'id-1');
  expect(once).toHaveLength(2);
  expect(appendChangedMeasures(once,date,'90','92')).toEqual(once);
 });
 it('registra apenas o indicador alterado',()=>{
  const once=appendChangedMeasures([],date,'90','92',()=> 'id-1');
  const next=appendChangedMeasures(once,date,'91','92',()=> 'id-2');
  expect(next).toHaveLength(3);
  expect(next[next.length - 1]?.name).toBe('Peso');
  expect(once).toHaveLength(2);
 });
 it('não altera registros históricos de dias anteriores',()=>{
  const old=[{category:'Medidas',name:'Peso',value:'89',date:'2026-11-20'}];
  const next=appendChangedMeasures(old,date,'90','',()=> 'novo');
  expect(next[0]).toEqual(old[0]);
  expect(next[1].id).toBe('novo');
 });
});

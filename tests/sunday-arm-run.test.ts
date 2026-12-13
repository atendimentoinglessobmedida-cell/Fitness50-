import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSundayArmRun} from '../src/sundayArmRun.ts';

test('escolhe variações menos repetidas e reaproveita a carga salva',()=>{
 const plan=[[],[
  ['Rosca Scott','3×10',''],['Rosca direta','2×12',''],['Tríceps na polia','3×12',''],['Coice tríceps','2×12',''],
 ],[],[
  ['Rosca Scott','3×10',''],['Tríceps na polia','3×12',''],
 ],[],[],[]];
 const records={
  1:{savedAt:'2026-12-08',done0:true,load0:'27 kg',done1:true,load1:'12 kg',done2:true,load2:'31 kg',done3:true,load3:'15 kg'},
  3:{savedAt:'2026-12-10',done0:true,load0:'29 kg',done1:true,load1:'34 kg'},
 };
 const result=buildSundayArmRun(plan,records);
 assert.deepEqual(result.selected,['Rosca martelo com halteres','Rosca unilateral na polia baixa','Tríceps francês unilateral','Coice de tríceps na polia']);
 assert.match(result.rows.find(row=>row[0]==='Coice de tríceps na polia')![2],/15 kg/);
 assert.equal(result.rows.at(-1)?.[1],'30 min · inclinação 1% · RPE 5–6');
 assert.match(result.rows.at(-1)?.[2]??'',/youtube\.com/);
});

test('sem histórico usa opções familiares prioritárias e não adiciona inferiores',()=>{
 const result=buildSundayArmRun([[],[],[],[],[],[],[]],{});
 assert.deepEqual(result.selected,['Rosca Scott na máquina','Rosca martelo com halteres','Tríceps na polia','Tríceps francês unilateral']);
 assert.equal(result.rows.some(row=>/agachamento|leg press|flexora|extensora/i.test(row[0])),false);
});

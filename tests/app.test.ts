import {test} from 'node:test';
import assert from 'node:assert/strict';
import {archiveAndRestore, MAX_RECOVERY_COPIES, parseBackup, recoveryKeys, serializeBackup} from '../src/backupStorage.ts';
import {completeRunMetrics} from '../src/runMetrics.ts';
import {isNewRelease, parseRelease} from '../src/release.ts';

const key = 'fitness50-v1';
function memory(quota = Infinity) {
  const values = new Map<string,string>();
  return {
    get length() { return values.size; },
    key: (i: number) => [...values.keys()][i] ?? null,
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k:string, v:string) => {
      if (!values.has(k) && values.size >= quota) throw Error('quota');
      values.set(k,v);
    },
    removeItem: (k:string) => { values.delete(k); },
    clear: () => values.clear(),
  };
}
const state = (load: string) => ({
  weeks: {'2026-11-23': {0:{load0:load, done0:true}}},
  weekPlans: {},
  healthTracking:[{name:'Medida fictícia',value:'99'}],
});
test('exporta versão explícita e importa sem alterar formato de persistência', () => {
  const original = state('33 kg');
  const file = serializeBackup(original);
  assert.equal(JSON.parse(file).schemaVersion,1);
  assert.deepEqual(parseBackup(file),original);
  assert.deepEqual(parseBackup(JSON.stringify(original)),original);
  assert.throws(()=>parseBackup(JSON.stringify({...original,schemaVersion:99})),/desconhecida/);
});
test('importação conserva chave legada e cópias timestampadas mesmo no mesmo instante', () => {
  const storage = memory();
  storage.setItem(key,JSON.stringify(state('33 kg')));
  storage.setItem(key+'-pre-import','legado');
  const time = '2026-11-28T12:00:00.000Z';
  archiveAndRestore(storage,key,serializeBackup(state('34 kg')),time);
  archiveAndRestore(storage,key,serializeBackup(state('35 kg')),time);
  assert.deepEqual(JSON.parse(storage.getItem(key)!),state('35 kg'));
  assert.equal(storage.getItem(key+'-pre-import'),'legado');
  assert.deepEqual(recoveryKeys(storage,key).map(k=>JSON.parse(storage.getItem(k)!).weeks['2026-11-23'][0].load0),['34 kg','33 kg']);
});
test('falha ao arquivar mantém os dados ativos', () => {
  const storage = memory(1);
  const original = JSON.stringify(state('33 kg'));
  storage.setItem(key,original);
  assert.throws(()=>archiveAndRestore(storage,key,serializeBackup(state('34 kg'))));
  assert.equal(storage.getItem(key),original);
});
test('atualização considera versão e revisão, e rejeita respostas inválidas', () => {
  const current = parseRelease({version:'1.0.0',revision:'a'});
  assert.equal(isNewRelease(current,{version:'1.0.0',revision:'a'}),false);
  assert.equal(isNewRelease(current,{version:'1.0.0',revision:'b'}),true);
  assert.throws(()=>parseRelease({version:'1.0.0'}));
});
test('Desafio 10 km calcula pace e velocidade e rejeita medidas inválidas', () => {
  assert.deepEqual(completeRunMetrics({distance:'4',duration:'30'}),{distance:'4',duration:'30',pace:'7:30',speed:'8.00'});
  assert.equal(completeRunMetrics({distance:'-1',duration:'30'}),null);
  assert.equal(completeRunMetrics({effort:'11'}),null);
});
test('mantém apenas as cópias recentes e preserva a chave legada', () => {
  const storage = memory();
  storage.setItem(key,JSON.stringify(state('0 kg')));
  storage.setItem(key+'-pre-import','legado');
  for (let i=1;i<=MAX_RECOVERY_COPIES+3;i++)
    archiveAndRestore(storage,key,serializeBackup(state(i+' kg')),'2026-11-28T12:00:'+String(i).padStart(2,'0')+'.000Z');
  const copies = recoveryKeys(storage,key);
  assert.equal(copies.length,MAX_RECOVERY_COPIES);
  assert.equal(JSON.parse(storage.getItem(copies[0])!).weeks['2026-11-23'][0].load0,(MAX_RECOVERY_COPIES+2)+' kg');
  assert.equal(storage.getItem(key+'-pre-import'),'legado');
  assert.deepEqual(JSON.parse(storage.getItem(key)!),state((MAX_RECOVERY_COPIES+3)+' kg'));
});

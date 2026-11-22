import { describe, expect, it } from 'vitest';
import { parseBackup, importConfirmed, STORAGE_KEY, BACKUP_PREFIX, rotateBackups } from '../src/storage';
import { migrateData } from '../src/migrations';
import { monday, shift } from '../src/dates';
import { captureDraft, draftKey } from '../src/drafts';
function mockStorage(): Storage {
  const m = new Map<string,string>();
  return { get length(){return m.size},clear(){m.clear()},key(i){return [...m.keys()][i]??null},getItem(k){return m.get(k)??null},setItem(k,v){m.set(k,v)},removeItem(k){m.delete(k)} };
}
const sample = () => ({weeks:{'2026-11-16':{'0':{savedAt:'2026-11-16T10:00:00Z'}}},weekPlans:{'2026-11-16':[]},extraActivities:[{type:'caminhada'}]});
describe('dados e backups',()=>{
 it('importa e exporta sem perder propriedades',()=>{const s=mockStorage();const value=sample();expect(importConfirmed(JSON.stringify(value),s).ok).toBe(true);expect(JSON.parse(s.getItem(STORAGE_KEY)!)).toEqual(value);expect(parseBackup(s.getItem(STORAGE_KEY)!).summary.completedDays).toBe(1)});
 it('não substitui dados diante de JSON inválido',()=>{const s=mockStorage();s.setItem(STORAGE_KEY,JSON.stringify(sample()));expect(importConfirmed('[]',s).ok).toBe(false);expect(JSON.parse(s.getItem(STORAGE_KEY)!)).toEqual(sample())});
 it('mantém no máximo dois backups rotativos',()=>{const s=mockStorage();s.setItem(STORAGE_KEY,JSON.stringify(sample()));rotateBackups(s,1);rotateBackups(s,2);rotateBackups(s,3);expect([...Array(s.length)].map((_,i)=>s.key(i)).filter(k=>k?.startsWith('fitness50-backup-v2-'))).toHaveLength(2)});
 it('preserva backup quando a escrita do novo estado falha',()=>{
  const s=mockStorage();
  const original=sample();
  s.setItem(STORAGE_KEY,JSON.stringify(original));
  const failing:Storage={...s,get length(){return s.length},key:i=>s.key(i),getItem:k=>s.getItem(k),removeItem:k=>s.removeItem(k),setItem(k,v){if(k===STORAGE_KEY)throw new Error('quota');s.setItem(k,v)}};
  const changed={...sample(),profile:{weight:'99'}};
  expect(importConfirmed(JSON.stringify(changed),failing).ok).toBe(false);
  expect(JSON.parse(s.getItem(STORAGE_KEY)!)).toEqual(original);
  const backupKeys=Array.from({length:s.length},(_,i)=>s.key(i)).filter(k=>k?.startsWith(BACKUP_PREFIX));
  expect(backupKeys).toHaveLength(1);
  expect(s.getItem(backupKeys[0]!)).toBe(JSON.stringify(original));
 });
 it('migração é idempotente e preserva conteúdo',()=>{const original=sample();const once=migrateData(original);expect(migrateData(once)).toEqual(once);expect(once.weeks).toEqual(original.weeks)});
});
describe('datas e rascunhos',()=>{
 it('atravessa ano e mês',()=>{expect(shift('2026-12-30',3)).toBe('2027-01-02');expect(monday(new Date(2027,0,1))).toBe('2026-12-28')});
 it('preserva data civil em transição de horário de verão',()=>{expect(shift('2018-11-03',1)).toBe('2018-11-04')});
 it('isola rascunho e identifica campos',()=>{expect(draftKey('2026-11-16',0)).not.toBe(draftKey('2026-11-16',1));expect(captureDraft([{id:'load3',value:'40'}])).toEqual({load3:{value:'40',checked:undefined}})});
});

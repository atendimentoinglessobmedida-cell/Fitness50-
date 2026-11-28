import {collectHistory,historyCanonical,historyHash,mergeHistory,type HistoryEvent,type HistoryRule} from './historySync.ts';

type RecordValue=Record<string,unknown>;
export interface HistoryAdapter {
 rules:Record<string,HistoryRule>;
 get:()=>RecordValue;
 commit:(state:RecordValue,conflicts:HistoryEvent[])=>boolean;
}
interface LocalQueue {cursor:number;sent:string[]}
interface Reply {cursor:number;events:HistoryEvent[];more:boolean}

export async function syncHistory(adapter:HistoryAdapter, storageKey:string,device:string,
 exchange:(events:HistoryEvent[],cursor:number)=>Promise<Reply>,isConnected:()=>boolean){
 const previous:unknown=JSON.parse(localStorage.getItem(storageKey)??'null');
 const queue=previous&&typeof previous==='object'&&'cursor' in previous&&'sent' in previous&&
  Number.isSafeInteger(previous.cursor)&&Array.isArray(previous.sent)?previous as LocalQueue:{cursor:0,sent:[]};
 const records=await collectHistory(adapter.get(),adapter.rules,device);
 const sent=new Set(queue.sent);
 const hash=(event:HistoryEvent)=>historyHash([event.key,event.payload]);
 const pending=(await Promise.all(records.map(async event=>[event,await hash(event)] as const))).filter(([,id])=>!sent.has(id));
 const batch=pending.slice(0,30);
 const reply=await exchange(batch.map(([event])=>event),queue.cursor);
 if(!reply||!Number.isSafeInteger(reply.cursor)||reply.cursor<queue.cursor||!Array.isArray(reply.events))throw new Error('Resposta do histórico inválida.');
 if(!isConnected())return false;
 const current=structuredClone(adapter.get());
 const snapshot=historyCanonical(current);
 const merged=await mergeHistory(current,adapter.rules,reply.events);
 if(!isConnected()||historyCanonical(adapter.get())!==snapshot)throw new Error('O histórico mudou durante a leitura. O app tentará novamente.');
 if((merged.state!==current||merged.conflicts.length)&&!adapter.commit(merged.state,merged.conflicts))throw new Error('Falha ao salvar o histórico recebido.');
 const acknowledged=await Promise.all(reply.events.map(hash));
 const next={cursor:reply.cursor,sent:[...new Set([...sent,...acknowledged,...batch.map(([,id])=>id)])]};
 localStorage.setItem(storageKey,JSON.stringify(next));
 return reply.more||pending.length>batch.length;
}

export function mergeHistoryConflicts(existing:HistoryEvent[],incoming:HistoryEvent[]) {
 const unique=new Map(existing.map(event=>[historyCanonical([event.key,event.payload]),event]));
 for(const item of incoming)unique.set(historyCanonical([item.key,item.payload]),item);
 return [...unique.values()];
}

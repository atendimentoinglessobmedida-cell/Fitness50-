type RecordValue = Record<string, unknown>;
export type HistoryRule = {path:readonly string[]; shape:'list'|'map'|'nested'|'value'; accept?:(value:unknown,path:readonly string[])=>boolean};
export type HistoryEvent = {
 device:string; kind:'history'; key:string;
 payload:{group:string; path:string[]; value:unknown; fingerprint?:string; at?:string};
};

const dangerous = new Set(['__proto__','constructor','prototype']);
export const isHistoryRecord=(value:unknown):value is RecordValue=>!!value&&typeof value==='object'&&!Array.isArray(value);
const validSegment=(key:unknown):key is string=>typeof key==='string'&&key.length>0&&key.length<=256&&!dangerous.has(key);
function safeValue(value:unknown, depth=0):boolean {
 if(depth>18)return false;
 if(value===null||typeof value==='string'||typeof value==='boolean')return true;
 if(typeof value==='number')return Number.isFinite(value);
 if(Array.isArray(value))return value.length<=2000&&value.every(x=>safeValue(x,depth+1));
 return isHistoryRecord(value)&&Object.entries(value).every(([key,item])=>validSegment(key)&&safeValue(item,depth+1));
}

export function historyCanonical(value:unknown):string {
 if(Array.isArray(value))return '['+value.map(historyCanonical).join(',')+']';
 if(isHistoryRecord(value))return '{'+Object.keys(value).sort().filter(key=>value[key]!==undefined)
  .map(key=>JSON.stringify(key)+':'+historyCanonical(value[key])).join(',')+'}';
 return JSON.stringify(value)??'null';
}
export async function historyHash(value:unknown) {
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(historyCanonical(value)));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
function get(source:unknown,path:readonly string[]):unknown {
 return path.reduce((node:unknown,part)=>isHistoryRecord(node)&&Object.hasOwn(node,part)?node[part]:undefined,source);
}
export function historyFields(value:unknown,...fields:string[]) {
 return isHistoryRecord(value)&&fields.every(field=>typeof value[field]==='string');
}
function put(source:RecordValue,path:readonly string[],value:unknown):RecordValue {
 const [head,...tail]=path;
 if(!tail.length)return {...source,[head]:value};
 const current=source[head];
 return {...source,[head]:put(isHistoryRecord(current)?current:{},tail,value)};
}
function listIdentity(value:RecordValue){
 return [value.id,value.key,value.savedAt].find(x=>typeof x==='string'&&x.length>0);
}
function at(value:unknown) {
 return isHistoryRecord(value)?[value.updatedAt,value.savedAt,value.at,value.date].find(x=>typeof x==='string') as string|undefined:undefined;
}

export async function collectHistory(source:RecordValue,rules:Record<string,HistoryRule>,device:string):Promise<HistoryEvent[]> {
 const streams=Object.entries(rules).map(async ([group,rule])=>{
  const data=get(source,rule.path);
  const event=async(path:string[],value:unknown,fingerprint?:string):Promise<HistoryEvent>=>({
   kind:'history',device,key:group+':'+await historyHash(path),
   payload:{group,path,value,...(fingerprint?{fingerprint}:{}),...(at(value)?{at:at(value)}:{})},
  });
  if(rule.shape==='value')return data===undefined||!safeValue(data)||rule.accept?.(data,[])===false?[]:[await event([],data)];
  if(rule.shape==='list'){
   if(!Array.isArray(data))return [];
   const occurrences=new Map<string,number>();
   const entries=await Promise.all(data.filter(item=>isHistoryRecord(item)&&safeValue(item)&&rule.accept?.(item,[])!==false).map(async(value:RecordValue)=>{
    const fingerprint=await historyHash(value);
    return {value,fingerprint,identity:String(listIdentity(value)??fingerprint)};
   }));
   return Promise.all(entries.map(({value,fingerprint,identity})=>{
    const n=occurrences.get(identity)??0;occurrences.set(identity,n+1);
    return event([identity.slice(0,220)+':'+n],value,fingerprint);
   }));
  }
  if(!isHistoryRecord(data))return [];
  const entries=rule.shape==='map'?Object.entries(data).map(([key,value])=>[[key],value] as const):
   Object.entries(data).flatMap(([key,child])=>isHistoryRecord(child)?Object.entries(child).map(([name,value])=>[[key,name],value] as const):[]);
  return Promise.all(entries.filter(([path,value])=>path.every(validSegment)&&safeValue(value)&&rule.accept?.(value,path)!==false).map(([path,value])=>event([...path],value)));
 });
 return (await Promise.all(streams)).flat();
}

export async function mergeHistory(source:RecordValue,rules:Record<string,HistoryRule>,incoming:HistoryEvent[]){
 let state=source;
 const conflicts:HistoryEvent[]=[];
 const local=await collectHistory(source,rules,'');
 const indexed=new Map(local.map(item=>[item.key,item]));
 for(const item of incoming){
  const payload=item?.payload;
  const rule=payload&&Object.hasOwn(rules,payload.group)?rules[payload.group]:undefined;
  if(!rule||!Array.isArray(payload.path)||!payload.path.every(validSegment)||!safeValue(payload.value)||rule.accept?.(payload.value,payload.path)===false||
     payload.path.length!==({value:0,list:1,map:1,nested:2}[rule.shape])||
     item.key!==payload.group+':'+await historyHash(payload.path))throw new Error('Registro histórico da nuvem incompatível.');
  const existing=indexed.get(item.key)?.payload.value;
  if(existing!==undefined){
   if(historyCanonical(existing)!==historyCanonical(payload.value))conflicts.push(item);
   continue;
  }
  if(rule.shape==='list'){
   if(!isHistoryRecord(payload.value)||await historyHash(payload.value)!==payload.fingerprint)throw new Error('Registro histórico inválido.');
   const array=get(state,rule.path);
   if(array!==undefined&&!Array.isArray(array)){conflicts.push(item);continue;}
   state=put(state,rule.path,[...(Array.isArray(array)?array:[]),payload.value]);
  }else{
   const target=[...rule.path,...payload.path];
   const old=get(state,target);
   if(old!==undefined&&historyCanonical(old)!==historyCanonical(payload.value)){conflicts.push(item);continue;}
   state=put(state,target,payload.value);
  }
  indexed.set(item.key,item);
 }
 return {state,conflicts};
}

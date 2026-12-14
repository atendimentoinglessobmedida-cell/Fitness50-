export type Line={load:number,reps:number,kind:string,rir?:number}
export type Log={name:string,at:string,number:number,load:number|null,reps:number|null,kind?:string,rir?:number}
export const kinds=['Normal','Aquecimento','Drop set','Supersérie','Bi-set','Rest-pause','Falha técnica']
const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const n=(x:number)=>Math.round(x*100)/100
const fmt=(x:number)=>n(x).toLocaleString('pt-BR')
const key=(x:string)=>x.trim().toLowerCase()
export function prior(log:Log[],name:string,num:number,before:string){
 return log.filter(x=>key(x.name)===key(name)&&x.number===num&&x.at.slice(0,10)<before)
 .sort((a,b)=>b.at.localeCompare(a.at))[0]
}
export function advice(log:Log[],name:string,total:number,reps:number){
 const rows=log.filter(r=>key(r.name)===key(name)&&(!r.kind||r.kind==='Normal'))
 const days=[...new Set(rows.map(x=>x.at.slice(0,10)))].sort().reverse().slice(0,2)
 const load=rows.find(x=>x.at.startsWith(days[0]))?.load
 if(!load||!reps||!total||days.length<2)return 'Sem duas sessões comparáveis. Mantenha a referência.'
 const ok=days.every(d=>{
  const a=rows.filter(x=>x.at.startsWith(d))
  return a.length===total&&new Set(a.map(x=>x.number)).size===total&&a.every(x=>x.load===load&&(x.reps??0)>=reps&&(x.rir??-1)>=2)
 })
 return ok?'Duas sessões completas com reserva ≥ 2. Avalie '+fmt(load*1.025)+' kg no mesmo equipamento, se confortável.':'Mantenha: confira carga, meta de repetições e reserva nas duas últimas sessões.'
}
export function plates(total:number,bar:number){
 if(!Number.isFinite(total+bar)||total<bar||bar<0||total>2000)return 'Revise os pesos.'
 let left=(total-bar)/2
 const parts:string[]=[]
 for(const size of [25,20,15,10,5,2.5,1.25,.5,.25]){
  const count=Math.floor(left/size)
  if(count)parts.push(count+' × '+fmt(size)+' kg')
  left-=count*size
 }
 return 'Por lado: '+(parts.join(' + ')||'sem anilhas')+(left>0?' · faltam '+left+' kg por lado':'')
}
function el<K extends keyof HTMLElementTagNameMap>(root:HTMLElement,tag:K,label=''){
 const e=document.createElement(tag)
 e.textContent=label;root.append(e);return e
}
function btn(root:HTMLElement,label:string,fn:()=>void){
 const b=el(root,'button',label);b.type='button';b.onclick=fn;return b
}
function input(root:HTMLElement,label:string,value:string,type='text'){
 const i=el(el(root,'label',label),'input')
 i.type=type;i.value=value
 if(type==='number'){i.min='0';i.step='any';i.inputMode='decimal'}
 return i
}
function popup(title:string){
 const d=el(document.body,'dialog')
 d.className='lift-kit';d.setAttribute('aria-label',title)
 el(d,'style',`/* Generated using AppDeploy UI skill */
 dialog.lift-kit{width:min(94vw,490px);max-height:88dvh;overflow:auto;padding:22px;border:0;border-radius:20px;background:#faf9f4;color:#142d2b;margin:auto;box-sizing:border-box;text-align:left;line-height:1.5;font:16px/1.5 system-ui}
 .lift-kit::backdrop{background:#071b21ad}
 .lift-kit :is(h2,h3,p,summary,label,small){color:#142d2b;display:block;margin:8px 0;overflow-wrap:anywhere}
 .lift-kit summary{cursor:pointer;font-weight:700;padding:10px 0}
 .lift-kit details{border-top:1px solid #b4c9c2;padding:4px 0}
 .lift-kit :is(input,select,textarea,button){box-sizing:border-box;width:100%;padding:9px;border-radius:10px;border:1px solid #82a39a;min-height:44px;font:inherit;background:white;color:#163530;margin:4px 0}
 .lift-kit button{background:#12594f;color:white;cursor:pointer;font-weight:600}
 .lift-kit button:first-child{margin-top:4px}
 .lift-kit .keys{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
 .lift-kit button:focus-visible{outline:3px solid #e48f23}
 .lift-kit output{white-space:pre-line;overflow-wrap:anywhere;display:block;margin:10px 0}
 `)
 btn(d,'Fechar ×',()=>d.close()).style.cssText='float:right;width:auto;background:#e4eee8;color:#153832'
 el(d,'h2',title).style.clear='both'
 d.onclose=()=>d.remove()
 d.showModal();return d
}
function section(d:HTMLElement,title:string){
 const box=el(d,'details');el(box,'summary',title);return box
}
export function editor(name:string,num:number,last:Log|undefined,load:number|null,reps:number|null,tip:string,apply:(line:Line)=>void){
 const d=popup(name+' · série '+num)
 el(d,'p',last?'Anterior: '+(last.load??'—')+' kg × '+(last.reps??'—')+' · '+(last.kind||'Normal'):'Sem série anterior compatível')
 el(d,'small',tip)
 const kg=input(d,'Carga (kg)',String(last?.load??load??''),'number')
 const rep=input(d,'Repetições',String(last?.reps??reps??''),'number')
 const reserve=input(d,'Repetições em reserva (opcional)','','number')
 const type=el(el(d,'label','Tipo de série'),'select')
 for(const k of kinds)el(type,'option',k)
 const steps=el(d,'div');steps.className='keys'
 for(const step of [-1,.5,1])btn(steps,(step>0?'+':'')+fmt(step)+' kg',()=>kg.value=String(Math.max(0,n(Number(kg.value)+step))))
 const pad=section(d,'Teclado numérico')
 let active=kg
 for(const i of [kg,rep,reserve])i.onfocus=()=>{active=i;pad.querySelector('summary')!.textContent='Teclado · '+i.parentElement!.textContent}
 const grid=el(pad,'div');grid.className='keys'
 let digits=''
 for(const k of '123456789,0⌫')btn(grid,k,()=>{
  if(k==='⌫')digits=digits.slice(0,-1)
  else if(k===','){if(active===kg&&!digits.includes('.'))digits=(digits||'0')+'.'}
  else digits+=k
  active.value=digits.replace(/\.$/,'')
 })
 for(const i of [kg,rep,reserve])i.addEventListener('focus',()=>digits='')
 const err=el(d,'output')
 btn(d,'Usar nesta série',()=>{
  const load=kg.valueAsNumber,reps=rep.valueAsNumber,rir=reserve.valueAsNumber
  if(!(load>=0&&load<=2000&&Number.isInteger(reps)&&reps>0&&reps<=500)||reserve.value&&!(Number.isInteger(rir)&&rir>=0&&rir<=10)){err.textContent='Confira kg, repetições e reserva (0–10).';return}
  apply({load,reps,kind:type.value,...(reserve.value?{rir}:{})});d.close()
 })
}

type Book={imports:Log[],goals:Record<string,number>,food:{day:string,item:string,kcal:number,p:number,c:number,f:number}[],plans:{folder:string,title:string,rows:string}[],target?:number}
export function studio(scope:string,series:Log[],routine:string,storage:Storage=localStorage){
 const d=popup('Ferramentas de treino')
 const id='training-kit-v1:'+scope
 let book:Book
 try{book=JSON.parse(storage.getItem(id)||'null')??{imports:[],goals:{},food:[],plans:[]}}
 catch{el(d,'p','Armazenamento indisponível. Nenhum dado alterado.');return}
 el(d,'small',storage===localStorage?'Complementos locais neste navegador. Exporte antes de trocar de aparelho.':'Complementos nesta aba até encerrar a sessão. Exporte para conservar.')
 const status=el(d,'output')
 function save(){
  try{storage.setItem(id,JSON.stringify(book));status.textContent='Salvo.';return true}
  catch{status.textContent='Falha ao gravar. Exporte os dados.';return false}
 }
 const logs=()=>[...series,...book.imports]
 const month=section(d,'Balanço mensal e histórico')
 const period=input(month,'Mês',date().slice(0,7),'month')
 const search=input(month,'Filtrar por exercício','')
 const report=el(month,'output')
 function review(){
  const group=(m:string)=>logs().filter(x=>x.at.startsWith(m)&&key(x.name).includes(key(search.value)))
  const rows=group(period.value),prev=new Date(period.value+'-01T12:00:00')
  if(!period.value)return
  prev.setMonth(prev.getMonth()-1)
  const volume=(a:Log[])=>a.reduce((s,x)=>s+(x.load??0)*(x.reps??0),0)
  const names=[...new Set(rows.map(x=>x.name))]
  const days=[...new Set(rows.map(x=>x.at.slice(0,10)))].sort()
  report.textContent=days.length+' dias · '+rows.length+' séries · '+fmt(volume(rows))+' kg em séries com carga\nMês anterior: '+fmt(volume(group(date(prev).slice(0,7))))+' kg'+'\n'+days.map(x=>x.slice(-2)).join(' · ')+'\n'+names.map(name=>{
   const sets=rows.filter(x=>x.name===name)
   const max=Math.max(...sets.map(x=>x.load||0))
   const rm=Math.max(...sets.map(x=>x.reps&&x.reps<=10&&x.load?x.load*(1+x.reps/30):0))
   return name+' · '+sets.length+' séries · máx. '+fmt(max)+' kg'+(rm?' · 1RM est. '+fmt(rm)+' kg':'')
  }).join('\n')+'\n'+rows.sort((a,b)=>b.at.localeCompare(a.at)).slice(0,100).map(x=>x.at.slice(0,10)+' · '+x.name+' · '+(x.kind||'Normal')+' · '+(x.load??'—')+' × '+(x.reps??'—')).join('\n')
 }
 period.onchange=search.oninput=review;review()
 const goals=section(d,'Metas de carga e projeção')
 const names=el(goals,'select');names.setAttribute('aria-label','Exercício')
 const target=input(goals,'Objetivo (kg)','','number')
 const projection=el(goals,'output')
 function predict(){
  const values=new Map<string,number>()
  for(const r of logs())if(r.name===names.value&&r.load)values.set(r.at.slice(0,10),Math.max(values.get(r.at.slice(0,10))||0,r.load))
  const days=[...values.keys()].sort().slice(-6),a=days[0],b=days[days.length-1],last=values.get(b)||0
  const diff=last-(values.get(a)||0),goal=book.goals['kg:'+names.value]
  target.value=goal?String(goal):''
  projection.textContent='Últimas máximas (kg): '+days.map(v=>values.get(v)).join(' → ')+(goal?goal<=last?' · Meta atingida!':days.length<3||diff<=0?' · Sem tendência suficiente.':' · Estimativa linear, não garantia: '+date(new Date(Date.parse(b+'T12:00:00')+(goal-last)*(Date.parse(b)-Date.parse(a))/diff)):'')
 }
 function options(){names.replaceChildren();for(const name of new Set(logs().map(x=>x.name)))el(names,'option',name);predict()}
 options();names.onchange=predict
 btn(goals,'Salvar meta',()=>{if(names.value&&target.valueAsNumber>0&&target.valueAsNumber<=2000){book.goals['kg:'+names.value]=target.valueAsNumber;save();predict()}else projection.textContent='Registre uma série e indique uma meta válida.'})
 const calc=section(d,'Anilhas por lado')
 const total=input(calc,'Carga total (kg)','70','number'),bar=input(calc,'Barra ou estrutura (kg)','20','number'),result=el(calc,'output')
 const update=()=>result.textContent=plates(total.valueAsNumber,bar.valueAsNumber)
 total.oninput=bar.oninput=update;update()
 const lib=section(d,'Rotinas por pasta')
 const folder=input(lib,'Pasta','Academia'),title=input(lib,'Nome da rotina','')
 const rows=el(lib,'textarea');rows.rows=6;rows.value=routine;rows.setAttribute('aria-label','Um exercício por linha')
 const list=el(lib,'div')
 function show(){
  list.replaceChildren()
  book.plans.forEach((p,i)=>{
   const box=section(list,p.folder+' / '+p.title)
   p.rows.split('\n').filter(Boolean).forEach(line=>{const l=el(box,'label');const check=el(l,'input');check.type='checkbox';check.style.cssText='width:22px;vertical-align:middle';l.append(line)})
   btn(box,'Usar como modelo',()=>{rows.value=p.rows;folder.value=p.folder;title.value=p.title+' 2';rows.focus()})
   btn(box,'Remover rotina',()=>{if(confirm('Remover este modelo local?')){book.plans.splice(i,1);save();show()}})
  })
 }
 btn(lib,'Criar rotina independente',()=>{if(!title.value.trim()||!rows.value.trim()){title.focus();return}book.plans.push({folder:folder.value,title:title.value,rows:rows.value});save();show()});show()
 const food=section(d,'Diário alimentar')
 const day=input(food,'Data',date(),'date'),item=input(food,'Alimento e porção','')
 const fields=['Energia (kcal)','Proteínas (g)','Carboidratos (g)','Gorduras (g)'].map(x=>input(food,x,'','number'))
 const budget=input(food,'Meta pessoal (kcal)',String(book.target||''),'number')
 const totals=el(food,'output'),foods=el(food,'div')
 function meal(){
  const a=book.food.filter(x=>x.day===day.value)
  const sum=(k:'kcal'|'p'|'c'|'f')=>fmt(a.reduce((s,x)=>s+x[k],0))
  totals.textContent=sum('kcal')+(book.target?' / '+book.target:'')+' kcal · P '+sum('p')+' g · C '+sum('c')+' g · G '+sum('f')+' g'
  foods.replaceChildren()
  for(const x of a)btn(foods,x.item+' · '+x.kcal+' kcal · remover',()=>{if(confirm('Remover lançamento?')){book.food.splice(book.food.indexOf(x),1);save();meal()}})
 }
 day.onchange=meal;meal()
 btn(food,'Registrar porção',()=>{
  if(!item.value.trim()||!day.value||fields.some(x=>!(x.valueAsNumber>=0&&x.valueAsNumber<=50000))||!budget.checkValidity()){totals.textContent='Preencha alimento, energia e macros. Use 0 quando necessário.';return}
  const [kcal,p,c,f]=fields.map(x=>x.valueAsNumber)
  book.food.push({day:day.value,item:item.value,kcal,p,c,f});book.target=Number(budget.value);save();meal();item.value='';fields.forEach(x=>x.value='')
 })
 const transfer=section(d,'Importar e exportar')
 el(transfer,'p','CSV Strong ou Hevy em kg, datas AAAA-MM-DD. Importação local para relatórios, sem substituir prescrições.')
 const file=input(transfer,'Arquivo CSV','','file');file.accept='.csv'
 const preview=el(transfer,'output')
 file.onchange=async()=>{
  const f=file.files?.[0];if(!f||f.size>3000000){preview.textContent='Limite de 3 MB.';return}
  const lines=(await f.text()).trim().split(/\r?\n/)
  const sep=lines[0].includes(';')?';':','
  const split=(s:string)=>s.split(new RegExp(sep+'(?=(?:[^"]*"[^"]*")*[^"]*$)')).map(x=>x.trim().replace(/^"|"$/g,''))
  const head=split(lines.shift()||'').map(key)
  const get=(a:string[],...k:string[])=>a[head.findIndex(h=>k.includes(h))]||''
  const pending:Log[]=[]
  for(const line of lines){
   if(line.length>3000)continue
   const a=split(line),name=get(a,'exercise name','exercise_title','exercise'),at=get(a,'date','start_time').slice(0,10)
   const w=get(a,'weight','weight_kg','kg'),load=Number(w.replace(',','.')),reps=Number(get(a,'reps')),number=Number(get(a,'set order','set_index','set')||1)
   if(name&&w&&/^\d{4}-\d\d-\d\d$/.test(at)&&date(new Date(at+'T12:00:00'))===at&&load>=0&&load<=2000&&Number.isInteger(reps)&&reps>0&&reps<=500&&Number.isInteger(number)&&number>=0)pending.push({name,at,load,reps,number})
  }
  const fingerprint=(r:Log)=>JSON.stringify([key(r.name),r.at.slice(0,10),r.number,r.load,r.reps])
  const seen=new Set(logs().map(fingerprint))
  const fresh=pending.filter(x=>{const k=fingerprint(x);if(seen.has(k))return false;seen.add(k);return true})
  preview.textContent=fresh.length+' novas · '+(lines.length-fresh.length)+' ignoradas'
  if(fresh.length&&confirm(preview.textContent+' · confirmar kg e importar?')){book.imports.push(...fresh);save();review();options()}
  file.value=''
 }
 function download(filename:string,data:string){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 btn(transfer,'Exportar séries CSV',()=>download('series.csv',['Date,Exercise,Set,kg,Reps,Tipo',...logs().map(x=>[x.at.slice(0,10),x.name,x.number,x.load,x.reps,x.kind||'Normal'].map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(','))].join('\n')))
 btn(transfer,'Exportar complementos JSON',()=>download('complementos.json',JSON.stringify(book)))
}

export function launch(root:HTMLElement,scope:string,get:()=>Log[],routine:()=>string){
 const b=btn(root,'Ferramentas de treino',()=>studio(scope,get(),routine()))
 b.className='button secondary';b.style.cssText='margin:12px 0;width:100%;min-height:46px';root.prepend(b)
}
export function attach(button:HTMLButtonElement,name:string,get:()=>Log[],before:string,position:()=>number,total:number,reps:number,load:number|null){
 const edit=document.createElement('button')
 edit.type='button';edit.className='button secondary';edit.style.cssText='margin:6px 0;min-height:44px;width:100%'
 button.before(edit)
 const previous=()=>prior(get(),name,position(),before)
 const refresh=()=>{
  const last=previous()
  edit.hidden=position()>total
  edit.textContent='Série '+position()+' · '+(last?(last.load??'—')+' kg × '+(last.reps??'—')+' anterior':'ajustar')+' ›'
 }
 refresh()
 edit.onclick=()=>editor(name,position(),previous(),load,reps,advice(get().filter(r=>r.at.slice(0,10)<before),name,total,reps),line=>{
  button.dataset.line=JSON.stringify(line)
  edit.textContent=line.kind+' · '+line.load+' kg × '+line.reps+' · editar'
 })
 button.addEventListener('click',()=>queueMicrotask(()=>{if(!button.dataset.line)refresh()}))
}

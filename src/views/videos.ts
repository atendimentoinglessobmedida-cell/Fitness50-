import { $, CARDIO_CATS, COMPLEMENT_CATS, OFFICE_BREAKS, VIDEO_GUIDES, escapeHTML, hubCategory, hubSearch } from '../main';

export function renderHub(complement=false){
 const cats=complement?COMPLEMENT_CATS:CARDIO_CATS;
 const selected=cats.find(x=>x[0]===hubCategory);
 const add=(n:string,d:string,u='')=>'<button class="secondary" data-hub-add="'+escapeHTML(JSON.stringify([n,d,u]))+'">＋ Adicionar ao treino de hoje</button>';
 const video=(n:string,d:string,u:string)=>'<article class="exercise"><b>'+escapeHTML(n)+'</b><p>'+escapeHTML(d)+' · duração sugerida</p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(u)+'">'+(u.includes('results?')?'Buscar videoaulas':'Abrir vídeo')+' ↗</a><p>'+add(n,d,u)+'</p></article>';
 let html='<section class="panel"><h2>'+(complement?'Atividades complementares':'Vídeos por objetivo')+'</h2><p>As aulas de corrida são vídeos diretos e gratuitos do canal WeFlow no YouTube. Evite acumular sessões intensas.</p><div class="planning-grid">'+cats.map(x=>'<button data-hub-category="'+escapeHTML(x[0])+'">'+escapeHTML(x[0])+'</button>').join('')+'</div><p><button class="secondary" data-go="'+(complement?'vídeos':'complementares')+'">'+(complement?'Corrida e bike':'Funcional, pilates, yoga e core')+'</button></p></section>';
 if(selected){const [n,q,m,ex,directUrl]=selected;html+='<section class="panel"><h2>'+escapeHTML(n)+'</h2><h3>Videoaulas</h3>'+video(n+' · aula guiada'+(directUrl?' WeFlow':''),m+' min',directUrl||hubSearch(q+' '+m+' minutos'));
 if(n==='Alongamento')html+=VIDEO_GUIDES.filter(x=>x[0]==='Pausas ativas').map(x=>video(x[1],x[1].startsWith('20')?'20 min':'10 min',x[2])).join('');
 if(ex)html+='<h3>Exercícios individuais</h3>'+ex.map(([name,dose])=>'<article class="exercise"><b>'+escapeHTML(name)+'</b><p>'+escapeHTML(dose)+'</p><a target="_blank" rel="noopener noreferrer" href="'+hubSearch(name+' execução correta')+'">Ver execução ↗</a><p>'+add(name,dose)+'</p></article>').join('');
 html+='</section>';}
 html+=complement?'<details class="panel"><summary>Pausas ativas</summary>'+OFFICE_BREAKS.map(x=>'<p>'+escapeHTML(x.join(' · '))+'</p>').join('')+'</details>':'<details class="panel"><summary>Outras aulas WeFlow</summary>'+VIDEO_GUIDES.filter(x=>x[0]==='Corrida').map(x=>'<p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(x[2])+'">'+escapeHTML(x[1])+'</a></p>').join('')+'</details>';
 $('#content').innerHTML=html;
}

export function renderGuides(){renderHub();}

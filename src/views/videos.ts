import { $, CARDIO_CATS, COMPLEMENT_CATS, OFFICE_BREAKS, SPOTIFY_FITNESS_SUGGESTIONS, VIDEO_GUIDES, escapeHTML, hubCategory, hubSearch } from '../main';

export function spotifyFitnessHTML(){
 return '<section class="panel"><div class="eyebrow">SPOTIFY FITNESS · AULAS GUIADAS</div><h2>Vídeoaulas e treinos em áudio</h2><p>Referências de criadores e modalidades divulgados pelo Spotify. Os links abrem buscas, não episódios individuais verificados. Confira duração, idioma, equipamentos e acesso na sua conta antes de começar.</p>'+
 SPOTIFY_FITNESS_SUGGESTIONS.map(([when,creator,tip,url])=>'<div class="history"><b>'+escapeHTML(when)+'</b><p>'+escapeHTML(creator)+'</p><small>'+escapeHTML(tip)+'</small><p><a href="'+url+'" target="_blank" rel="noopener noreferrer">Pesquisar no Spotify ↗</a></p></div>').join('')+
 '<p><b>Acesso:</b> aulas Peloton requerem Premium em mercados compatíveis; alguns criadores independentes estão disponíveis gratuitamente. Aulas geralmente em inglês.</p><p><a href="https://support.spotify.com/br-pt/article/fitness-classes/" target="_blank" rel="noopener noreferrer">Como encontrar a seção Fitness no Spotify ↗</a></p><p>Use essas aulas como alternativas ou complementos leves, não como aumento automático do volume semanal. Personal em casa: halteres, barras, banco, colchonete e peso corporal; Bluefit nos outros dias de treino.</p></section>';
}

export function renderHub(complement=false){
 const cats=complement?COMPLEMENT_CATS:CARDIO_CATS;
 const selected=cats.find(x=>x[0]===hubCategory);
 const add=(n:string,d:string,u='')=>'<button class="secondary" data-hub-add="'+escapeHTML(JSON.stringify([n,d,u]))+'">＋ Adicionar ao treino de hoje</button>';
 const video=(n:string,d:string,u:string)=>'<article class="exercise"><b>'+escapeHTML(n)+'</b><p>'+escapeHTML(d)+' · duração sugerida</p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(u)+'">'+(u.includes('results?')?'Buscar videoaulas':'Abrir vídeo')+' ↗</a><p>'+add(n,d,u)+'</p></article>';
 let html='<section class="panel"><h2>'+(complement?'Atividades complementares':'Vídeos por objetivo')+'</h2><p>Escolha o foco. Buscas temáticas não são aulas individuais verificadas. Evite acumular sessões intensas.</p><div class="planning-grid">'+cats.map(x=>'<button data-hub-category="'+escapeHTML(x[0])+'">'+escapeHTML(x[0])+'</button>').join('')+'</div><p><button class="secondary" data-go="'+(complement?'vídeos':'complementares')+'">'+(complement?'Corrida e bike':'Funcional, pilates, yoga e core')+'</button></p></section>';
 if(selected){const [n,q,m,ex]=selected;html+='<section class="panel"><h2>'+escapeHTML(n)+'</h2><h3>Videoaulas</h3>'+video(n+' · aula guiada',m+' min',hubSearch(q+' '+m+' minutos'));
 if(n==='Corrida leve')html+=video('Corrida guiada · vídeo enviado','30 min','https://www.youtube.com/watch?v=9TxO3D0169Q');
 if(n==='HIIT e intervalados')html+=VIDEO_GUIDES.filter(x=>/intervalado|fartlek/i.test(x[1])).map(x=>video(x[1],'25 min',x[2])).join('');
 if(n==='Alongamento')html+=VIDEO_GUIDES.filter(x=>x[0]==='Pausas ativas').map(x=>video(x[1],x[1].startsWith('20')?'20 min':'10 min',x[2])).join('');
 if(ex)html+='<h3>Exercícios individuais</h3>'+ex.map(([name,dose])=>'<article class="exercise"><b>'+escapeHTML(name)+'</b><p>'+escapeHTML(dose)+'</p><a target="_blank" rel="noopener noreferrer" href="'+hubSearch(name+' execução correta')+'">Ver execução ↗</a><p>'+add(name,dose)+'</p></article>').join('');
 html+='</section>';}
 html+=complement?'<details class="panel"><summary>Pausas ativas</summary>'+OFFICE_BREAKS.map(x=>'<p>'+escapeHTML(x.join(' · '))+'</p>').join('')+'</details>':'<details class="panel"><summary>Técnica de corrida</summary>'+VIDEO_GUIDES.filter(x=>x[0]==='Corrida').map(x=>'<p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(x[2])+'">'+escapeHTML(x[1])+'</a></p>').join('')+'</details>'+spotifyFitnessHTML();
 $('#content').innerHTML=html;
}

export function renderGuides(){renderHub();}

export function renderSpotifyTraining(){
 const items=[
 ['Podcast indicado','Podcast enviado por você; ouvir em caminhadas ou recuperação','https://open.spotify.com/show/49vY5pWIlpvlgtMeQjJDxj'],
 ['Minha playlist','Playlist enviada por você','https://open.spotify.com/playlist/0XwAX4iHIDaEe3FukqnerS'],
 ['Playlist sugerida · Spotify','Playlist compartilhada em 18/11/2026; sugestão para treinos e corridas','https://open.spotify.com/playlist/37i9dQZF1EIdy7dVdne3kM'],
 ['Playlist adicional 1 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1EIgzSCNweQzPQ'],
 ['Playlist adicional 2 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1DWYp5sAHdz27Y'],
 ['Playlist adicional 3 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1EIdBKZUQJyqDm'],
 ['Playlist adicional 4 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/37i9dQZF1DX36TRAnIL92N'],
 ['Playlist adicional 5 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/1jVnlXuuq8PlhmHniYHKTC'],
 ['Playlist adicional 6 · Spotify','Sugestão musical compartilhada para treinar','https://open.spotify.com/playlist/4GsNHZShgU5q0b6HaL7D9k'],
 ['Nova playlist 1 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/1QVvmzfnOaqBM0Go8FvKKW'],
 ['Nova playlist 2 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/0g9WkzFoJJlYGGSn0WyeUO'],
 ['Nova playlist 3 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/6zYnCMF2oO7btK61FapHHs'],
 ['Nova playlist 4 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/70W5NjWZ7fu4sR2xYnP21N'],
 ['Nova playlist 5 · Spotify','Link direto para playlist enviada','https://open.spotify.com/playlist/6azlv4aMrg4dkTTdORMdXh'],
 ['Musculação · rock alternativo e eletrônico','Buscar playlists energéticas para força','https://open.spotify.com/search/alternative%20rock%20workout/playlists'],
 ['Corrida HIIT · eletrônica','Buscar playlists de batidas intensas','https://open.spotify.com/search/electronic%20running%20hiit/playlists'],
 ['Corrida contínua · indie e pós-punk','Buscar playlists para corrida em ritmo estável','https://open.spotify.com/search/indie%20running/playlists'],
 ['Recuperação · trip-hop e downtempo','Buscar playlists mais tranquilas','https://open.spotify.com/search/trip%20hop%20downtempo/playlists']
 ];
 $('#content').innerHTML='<section class="panel"><h2>🎧 Música para treinar · Spotify</h2><p>Playlists específicas compartilhadas por você, com links diretos para o Spotify.</p>'+items.filter(x=>x[2].includes('/playlist/')).map(([name,description,url])=>'<div class="history"><b>'+escapeHTML(name)+'</b><p>'+escapeHTML(description)+'</p><p><a href="'+url+'" target="_blank" rel="noopener noreferrer">Abrir no Spotify ↗</a></p></div>').join('')+'</section>';
}

import {commitProduct,productData} from '../productStorage';
import {customProductExercise} from '../productView';
import {notify} from '../feedback';
import { $, data, escapeHTML, iso } from '../main';

export const LIBRARY = [
  ['Supino máquina','Peito','Máquina','Ajuste o banco; mantenha ombros estáveis e empurre sem travar os cotovelos.'],
  ['Crucifixo halteres','Peito','Halteres','Abra os braços de modo controlado e mantenha leve flexão dos cotovelos.'],
  ['Puxada alta','Costas','Máquina','Puxe em direção ao peito sem balançar o tronco.'],
  ['Remada sentada','Costas','Máquina','Mantenha coluna neutra e aproxime os cotovelos do tronco.'],
  ['Remada com halteres','Costas','Halteres','Apoie o tronco e puxe o cotovelo para trás.'],
  ['Elevação lateral','Ombros','Halteres','Eleve os braços sem impulso, respeitando amplitude confortável.'],
  ['Desenvolvimento ombros','Ombros','Halteres','Empurre acima da cabeça sem arquear excessivamente as costas.'],
  ['Rosca bíceps','Bíceps','Halteres','Mantenha cotovelos próximos ao tronco e evite balanço.'],
  ['Rosca Scott','Bíceps','Máquina','Mantenha os braços apoiados e controle a descida.'],
  ['Tríceps polia','Tríceps','Máquina','Estabilize os cotovelos e estenda os braços.'],
  ['Coice tríceps polia','Tríceps','Máquina','Mantenha o braço superior imóvel e estenda o cotovelo.'],
  ['Agachamento leve','Pernas','Peso corporal','Desça em amplitude confortável com joelhos acompanhando os pés.'],
  ['Leg press','Pernas','Máquina','Mantenha quadril apoiado e evite travar os joelhos.'],
  ['Flexora sentada','Posteriores','Máquina','Flexione os joelhos lentamente, sem levantar o quadril.'],
  ['Extensora','Quadríceps','Máquina','Estenda os joelhos de forma controlada, sem trancos.'],
  ['Panturrilha','Panturrilhas','Máquina','Suba e desça com controle, sem impulsos.'],
  ['Ponte de glúteos','Glúteos','Peso corporal','Eleve o quadril contraindo glúteos, sem hiperestender a lombar.'],
  ['Prancha abdominal','Core','Peso corporal','Mantenha abdômen ativo e quadril alinhado.'],
  ['Bird dog','Core','Peso corporal','Estenda braço e perna opostos sem rodar a bacia.'],
  ['Abdominal máquina','Core','Máquina','Flexione o tronco de forma controlada, sem puxar com os braços.'],
  ['Abdominal invertido','Core','Peso corporal','Eleve a bacia lentamente, sem balanço.'],
  ['Corrida contínua confortável','Cardio','Esteira','Mantenha intensidade que permita conversar; reduza se houver fadiga.'],
  ["Face pull na polia","Ombros","Polia","Puxe a corda em direção ao rosto, sem arquear a lombar.","facepull deltoide posterior"],
  ["Supino reto com barra","Peito","Barra","Controle a descida.","bench press"],
  ["Supino inclinado com halteres","Peito","Halteres","Mantenha os ombros estáveis.","supino inclinado"],
  ["Fly máquina","Peito","Máquina","Controle a amplitude.","voador peck deck crucifixo"],
  ["Remada curvada","Costas","Barra","Mantenha coluna neutra.","remada barra"],
  ["Remada unilateral","Costas","Halteres","Apoie o tronco.","serrote"],
  ["Pullover","Costas","Halteres","Controle a amplitude.","pulôver"],
  ["Remada alta","Ombros","Barra","Use amplitude confortável.","upright row"],
  ["Crucifixo inverso","Ombros","Máquina","Controle o movimento.","voador inverso dorsal"],
  ["Elevação frontal","Ombros","Halteres","Evite balanço.","front raise"],
  ["Rosca martelo","Bíceps","Halteres","Mantenha punhos neutros.","hammer curl"],
  ["Rosca direta","Bíceps","Barra","Evite balanço.","bíceps curl"],
  ["Rosca alternada","Bíceps","Halteres","Alterne os braços.","curl"],
  ["Tríceps francês","Tríceps","Halteres","Controle a flexão do cotovelo.","frances"],
  ["Tríceps testa","Tríceps","Barra","Mantenha cotovelos estáveis.","skull crusher"],
  ["Tríceps corda","Tríceps","Polia","Estenda os cotovelos.","pushdown"],
  ["Agachamento sumô","Pernas","Halteres","Mantenha joelhos alinhados.","sumo"],
  ["Agachamento Smith","Pernas","Máquina","Ajuste a posição dos pés.","smith"],
  ["Stiff","Posteriores","Barra","Faça a dobradiça do quadril.","terra romeno rdl"],
  ["Flexora deitada","Posteriores","Máquina","Controle a flexão dos joelhos.","mesa flexora"],
  ["Abdutora","Glúteos","Máquina","Controle a abertura das pernas.","abdução"],
  ["Adutora","Pernas","Máquina","Controle o fechamento das pernas.","adução"],
  ["Abdução na polia","Glúteos","Polia","Mantenha a pelve estável.","abdutor cabo"],
  ["Glúteo na máquina","Glúteos","Máquina","Evite arquear a lombar.","coice"],
  ["Hip thrust","Glúteos","Máquina","Eleve o quadril com controle.","elevação pélvica"],
  ["Afundo","Pernas","Halteres","Mantenha equilíbrio e alinhamento.","passada lunge"],
  ["Step-up","Pernas","Peso corporal","Suba em apoio firme.","degrau"],
  ["Abdominal nas paralelas","Core","Peso corporal","Eleve os joelhos sem balanço.","paralela"],
  ["Abdominal curto","Core","Peso corporal","Flexione o tronco suavemente.","crunch"],
  ["Dead bug","Core","Peso corporal","Mantenha lombar estável.","inseto morto"],
  ["Pallof press","Core","Polia","Resista à rotação do tronco.","anti rotação"],
  ["Prancha lateral","Core","Peso corporal","Mantenha quadril alinhado.","side plank"],
  ["Bicicleta ergométrica","Cardio","Bicicleta","Ajuste banco e resistência.","bike"],
  ["Caminhada inclinada","Cardio","Esteira","Ajuste inclinação ao esforço.","caminhada esteira"],
  ["Elíptico","Cardio","Máquina","Mantenha ritmo confortável.","transport"],
  ["Corrida intervalada","Cardio","Esteira","Alterne esforço e recuperação.","hiit tiros"],
  ["Supino com halteres","Peito","Halteres","Controle a descida.","supino halteres"],
  ["Puxada neutra","Costas","Polia","Puxe sem balanço.","pulldown"],
  ["Panturrilha sentada","Panturrilhas","Máquina","Controle a amplitude.","gêmeos"],
  ["Abdominal bicicleta","Core","Peso corporal","Alterne os lados sem puxar o pescoço.","bicycle crunch"],
];

export const libraryNormalize=(v:string)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();

export const libraryCatalog=()=>[...LIBRARY,...productData().custom.map(x=>[x.name,x.muscle,x.equipment,'Exercício próprio',x.video??''])];
let selection='Todos';
export function renderLibrary() {
  const muscle = data.libraryMuscle || 'Todos';
  const equipment = data.libraryEquipment || 'Todos';
  const query = libraryNormalize(data.libraryQuery);
  const catalog=libraryCatalog();
  const muscles = ['Todos', ...new Set(catalog.map(x => x[1]))];
  const equipmentOptions = ['Todos', ...new Set(catalog.map(x => x[2]))];
  const options = (items:string[], selected:string) => items.map(x => '<option' + (x === selected ? ' selected' : '') + '>' + escapeHTML(x) + '</option>').join('');
  const filtered = catalog.filter(x => (selection==='Todos'||(selection==='Favoritos'?productData().favorites:productData().recent).includes(libraryNormalize(x[0]))) && (muscle === 'Todos' || x[1] === muscle) && (equipment === 'Todos' || x[2] === equipment) && query.split(' ').every(q=>libraryNormalize(x.join(' ')).includes(q)));
  $('#content').innerHTML = '<section class="panel"><div class="eyebrow">BIBLIOTECA FITNESS 50</div><h2>Encontre exercícios</h2><p>Filtre por músculo e equipamento, consulte a técnica e adicione exercícios ao treino selecionado. As referências externas abrem em nova aba. No Workout.cool, selecione equipamento e grupo muscular para localizar a demonstração; o site não oferece aqui um link direto verificado para cada exercício.</p><label>Buscar<input id="library-search" value="' + escapeHTML(data.libraryQuery || '') + '" placeholder="Nome do exercício"></label><div class="fields"><label>Grupo muscular<select id="library-muscle">' + options(muscles,muscle) + '</select></label><label>Equipamento<select id="library-equipment">' + options(equipmentOptions,equipment) + '</select></label><label>Lista<select id="product-library-list">'+options(['Todos','Favoritos','Recentes'],selection)+'</select></label></div><details><summary>Criar exercício próprio</summary><form id="product-library-custom"><label>Nome<input name="name" required></label><label>Grupo<input name="muscle" required></label><label>Equipamento<input name="equipment" required></label><label>Link do vídeo<input name="video" type="url"></label><button class="primary" type="submit">Criar exercício</button></form></details><p>' + filtered.length + ' exercícios encontrados · adicionar ao treino de hoje: '+escapeHTML(iso(new Date()))+'</p><div class="library-chips">'+muscles.map(m=>'<button data-library-muscle-chip="'+escapeHTML(m)+'" class="'+(muscle===m?'active':'')+'">'+escapeHTML(m)+'</button>').join('')+'</div></section>' + filtered.map(x => {
    const idx = catalog.indexOf(x);
    return '<article class="exercise"><b>' + escapeHTML(x[0]) + '</b><p>' + escapeHTML(x[1]) + ' · ' + escapeHTML(x[2]) + '</p><small>' + escapeHTML(x[3]) + '</small><div class="links"><a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(x[0] + ' exercício execução') + '">Imagens ↗</a><a target="_blank" rel="noopener" href="' + escapeHTML(x[4]?.startsWith('https://')?x[4]:'https://www.youtube.com/results?search_query='+encodeURIComponent(x[0]+' execução exercício')) + '">Vídeos ↗</a><a target="_blank" rel="noopener" href="https://www.workout.cool/pt" title="No Workout.cool selecione equipamento e músculo para localizar o exercício">Workout.cool ↗</a></div><button class="secondary" data-library-add="' + idx + '">Adicionar ao treino</button><button class="secondary" data-favorite="'+idx+'" aria-label="Favorito: '+escapeHTML(x[0])+'" aria-pressed="'+productData().favorites.includes(libraryNormalize(x[0]))+'">♡</button></article>';
  }).join('') + (filtered.length?'':'<p>Nenhum exercício encontrado. Tente outro nome ou limpe os filtros.</p>') + '<p class="footnote">As instruções são orientações gerais. Para ajustes individuais de técnica e carga, consulte seu personal.</p>';
  $('#product-library-list').addEventListener('change',event=>{
    selection=(event.target as HTMLSelectElement).value;renderLibrary();$('#product-library-list').focus();
  });
  $('#product-library-custom').addEventListener('submit',event=>{
    event.preventDefault();
    const f=new FormData(event.currentTarget as HTMLFormElement);
    const [name,muscle,equipment,video]=['name','muscle','equipment','video'].map(key=>String(f.get(key)??'').trim());
    if(!name||!muscle||!equipment){notify('Preencha nome, grupo e equipamento.');return;}
    const message=customProductExercise(name,muscle,equipment,video);
    notify(message);
    if(message==='Exercício criado.')renderLibrary();
  });
  $('#content').querySelectorAll<HTMLButtonElement>('[data-favorite]').forEach(button=>button.addEventListener('click',()=>{
    const name=libraryNormalize(catalog[Number(button.dataset.favorite)][0]),p=productData(),found=p.favorites.includes(name);
    if(commitProduct({...p,favorites:found?p.favorites.filter(item=>item!==name):[...p.favorites,name]})){
      if(selection==='Favoritos')renderLibrary();else button.setAttribute('aria-pressed',String(!found));
    }
  }));
}

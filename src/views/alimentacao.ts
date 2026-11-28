import { $, ACETI_FOOD, ACETI_TIPS, data, escapeHTML } from '../main';

export function acetiFoodHTML(){
 return '<section class="panel"><h2>Ideias de cardápio · referências de Breno Aceti</h2><p>Exemplos adaptados para o Fitness 50, não são cardápios prescritos por Breno nem dieta individualizada. Ele defende escolhas sustentáveis, frequência e quantidade, sem alimentos proibidos.</p>'+
 ACETI_FOOD.map(([meal,menu,note])=>'<div class="history"><b>'+escapeHTML(meal)+'</b><p>'+escapeHTML(menu)+'</p><small>'+escapeHTML(note)+'</small></div>').join('')+
 '<p>Prefira alimentos minimamente processados na maior parte do tempo; ultraprocessados com moderação. Para ajustar quantidades, calorias e proteína, consulte nutricionista.</p><p><a href="https://www.findglocal.com/US/New-York/1190071527511738/Breno.aceti" target="_blank" rel="noopener">Fonte pública sobre escolhas alimentares ↗</a></p></section>';
}

export function acetiTrainingHTML(){
 return '<section class="panel"><h2>Treino · referências públicas de Breno Aceti</h2><p>Recomendações educacionais verificadas em legendas públicas; não substituem as orientações do seu personal. Priorize técnica e movimentos principais antes de acessórios, conforme objetivo e recuperação.</p>'+
 ACETI_TIPS.map(([title,tip,url])=>'<div class="history"><b>'+escapeHTML(title)+'</b><p>'+escapeHTML(tip)+'</p><a href="'+url+'" target="_blank" rel="noopener">Consultar fonte pública ↗</a></div>').join('')+'</section>';
}

export function renderNutrition() {
  const n = data.nutrition || {};
  $('#content').innerHTML = '<section class="panel"><div class="eyebrow">ALIMENTAÇÃO</div><h2>Orientações para a semana</h2><p>Busque uma fonte de proteína em cada refeição, legumes e verduras, frutas e carboidratos adequados à intensidade do treino. Hidrate-se ao longo do dia.</p><div class="history"><b>Café da manhã</b><p>Pão com ovos e café sem açúcar; varie com fruta.</p></div><div class="history"><b>Almoço e jantar</b><p>Arroz, feijão, frango, peixe, ovos ou carne magra, mais legumes. Ajuste porções à fome e ao treino.</p></div><div class="history"><b>Lanches</b><p>Banana com aveia e chia; outras frutas ou fontes de proteína sem leite.</p></div><p><b>Atenção à caseína:</b> evite leite, queijos, iogurtes e whey derivados do leite. Produtos sem lactose ainda podem conter caseína.</p><p>São sugestões gerais, não uma prescrição nutricional individualizada.</p></section>'+acetiFoodHTML()+'<section class="panel"><h2>Meu diário alimentar</h2><label>Data<input id="food-date" type="date" value="' + escapeHTML(n.date || new Date().toISOString().slice(0,10)) + '"></label><label>Refeições e observações<textarea id="food-notes" placeholder="O que comi, horários, água e como me senti">' + escapeHTML(n.notes || '') + '</textarea></label><button id="save-food" class="primary">Salvar alimentação</button><p class="footnote">O registro mais recente fica salvo neste aparelho.</p></section>';
}

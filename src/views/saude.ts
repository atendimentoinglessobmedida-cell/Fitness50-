import { $, data, escapeHTML, iso } from '../main';
import { profileHTML } from './perfil';

export function renderHealth() {
  const labs = data.labs || [];
  $('#content').innerHTML = profileHTML() + '<section class="panel"><h2>Resultados de exames</h2><p>Insira os valores exatamente como aparecem no laudo, com unidade, data e intervalo de referência.</p><label>Data do exame<input id="lab-date" type="date"></label><label>Nome do exame<input id="lab-name" placeholder="Ex.: colesterol LDL"></label><div class="fields"><label>Resultado<input id="lab-value" placeholder="Ex.: 90"></label><label>Unidade<input id="lab-unit" placeholder="Ex.: mg/dL"></label></div><label>Referência do laboratório<input id="lab-reference" placeholder="Ex.: inferior a 100 mg/dL"></label><label>Observações<textarea id="lab-notes"></textarea></label><button class="primary" id="save-lab">Adicionar exame</button><h3>Exames registrados</h3>'+(labs.length?labs.map((x,i)=>'<div class="history"><b>'+escapeHTML(x.name)+' — '+escapeHTML(x.value)+' '+escapeHTML(x.unit)+'</b><p>'+escapeHTML(x.date)+' · Referência: '+escapeHTML(x.reference||'não informada')+'</p><small>'+escapeHTML(x.notes||'')+'</small><p><button class="secondary" data-delete-lab="'+i+'">Excluir registro</button></p></div>').join(''):'<p>Nenhum exame cadastrado.</p>')+'<p class="footnote">Este aplicativo não interpreta resultados nem substitui avaliação profissional. Seus dados ficam neste navegador; exporte backups e evite dispositivos compartilhados.</p></section>';
}

export function renderHealthTracking(){
 const items=data.healthTracking||[];
 const history=items.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>{
 const old=items.filter(y=>y.name.toLowerCase()===x.name.toLowerCase()&&y.unit===x.unit&&y.date<x.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const delta=old&&Number.isFinite(Number(x.value))&&Number.isFinite(Number(old.value))?' · Variação: '+(Number(x.value)-Number(old.value)).toFixed(2)+' '+escapeHTML(x.unit):'';
 return '<div class="history"><b>'+escapeHTML(x.category)+' · '+escapeHTML(x.name)+': '+escapeHTML(x.value)+' '+escapeHTML(x.unit)+'</b><p>'+escapeHTML(x.date)+delta+'</p><small>'+escapeHTML(x.notes||'')+'</small></div>';
 }).join('');
 $('#content').insertAdjacentHTML('beforeend','<section class="panel"><h2>Exames, sono, dieta e medidas · comparativo</h2><p>Registre um indicador em diferentes datas para comparar valores. As variações não são interpretações clínicas.</p><label>Categoria<select id="track-category"><option>Exames</option><option>Sono</option><option>Dieta</option><option>Medidas</option></select></label><label>Indicador<input id="track-name" placeholder="LDL, horas de sono, água, cintura..." /></label><div class="fields"><label>Valor<input id="track-value" type="number" step="any"></label><label>Unidade<input id="track-unit" placeholder="mg/dL, h, L, cm..."></label></div><label>Data<input id="track-date" type="date" value="'+iso(new Date())+'"></label><label>Observações<textarea id="track-notes"></textarea></label><button class="primary" id="save-health-tracking">Salvar indicador</button><h3>Histórico comparativo</h3>'+(history||'<p>Sem indicadores registrados.</p>')+'<p class="footnote">Dados de saúde ficam neste navegador, sem sincronização nem criptografia clínica. Não substitui avaliação profissional.</p></section>');
}

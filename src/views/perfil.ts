import { data, escapeHTML } from '../main';

export function profileHTML(){
  const p = data.profile || {};
  const fields = [['height','Altura (cm)','188'],['weight','Peso (kg)','90'],['waist','Cintura (cm)','92'],['bp','Pressão arterial (ex.: 130/80)',''],['restingHR','Frequência cardíaca em repouso (bpm)',''],['bodyFat','Gordura corporal (%)','']];
  return '<section class="panel"><div class="eyebrow">MEUS NÚMEROS</div><h2>Perfil e medidas</h2>' + fields.map(([key,label,placeholder])=>'<label>'+label+'<input data-profile="'+key+'" value="'+escapeHTML(p[key] ?? (key==='weight'?data.weight??'':key==='waist'?data.waist??'':''))+'" placeholder="'+placeholder+'"></label>').join('') + '<button id="save-profile" class="primary">Salvar medidas</button></section>';
}

import {durationMinutes, lessonURL, readTreadmillText, type Metric} from './treadmill.ts';

const fields: [Metric,string,string][] = [
  ['time','Tempo (min ou mm:ss)','Ex.: 29:59'],
  ['distance','Distância (km)','Ex.: 4,55'],
  ['speed','Velocidade (km/h)','Ex.: 9,1'],
  ['pace','Ritmo (min/km)','Ex.: 6:35'],
  ['calories','Calorias (kcal)','Ex.: 283'],
];

export function treadmillForm() {
  return '<fieldset class="treadmill-form" data-treadmill><legend>Corrida guiada por vídeo</legend>' +
    '<label>Link da aula<input data-lesson-url type="url" placeholder="https://"></label>' +
    '<label>Foto do painel da esteira<input data-treadmill-image type="file" accept="image/jpeg,image/png,image/webp"></label>' +
    '<p>A leitura funciona melhor com números e unidades visíveis. Na primeira leitura, o app baixa o leitor e depois o guarda para uso sem internet. A foto é processada no aparelho.</p>' +
    '<button type="button" class="button secondary" data-read-treadmill>Ler foto da esteira</button>' +
    '<p data-treadmill-status role="status"></p><div class="fields">' +
    fields.map(([key,label,placeholder])=>'<label>'+label+'<input data-treadmill-metric="'+key+'" inputmode="'+(key==='time'||key==='pace'?'text':'decimal')+'" placeholder="'+placeholder+'"></label>').join('') +
    '</div><p>Confira os números acima antes de salvar. Preencha manualmente o que não for reconhecido.</p></fieldset>';
}

function input(root: Element, selector: string) {
  return root.querySelector<HTMLInputElement>(selector);
}

async function imageForOCR(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1,1800 / Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Imagem indisponível');
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas;
  } finally { bitmap.close(); }
}

export function bindTreadmill(root: HTMLElement, type: HTMLSelectElement, minutes: HTMLInputElement) {
  const group = root.querySelector<HTMLElement>('[data-treadmill]');
  if (!group) return;
  const status = group.querySelector<HTMLElement>('[data-treadmill-status]')!;
  const button = group.querySelector<HTMLButtonElement>('[data-read-treadmill]')!;
  const photo = input(group,'[data-treadmill-image]')!;
  const time = input(group,'[data-treadmill-metric="time"]')!;
  const refresh = () => { group.hidden = type.value !== 'Corrida'; };
  type.addEventListener('change',refresh);
  refresh();
  let suggestedDuration: string | undefined;
  function copyDuration() {
    const value = durationMinutes(time.value);
    if (value === null || (minutes.value && minutes.value !== suggestedDuration)) return;
    suggestedDuration = String(Math.round(value*100)/100);
    minutes.value = suggestedDuration;
  }
  time.addEventListener('change',copyDuration);
  button.addEventListener('click',async () => {
    const file = photo.files?.[0];
    if (!file) { status.textContent = 'Selecione a foto do painel primeiro.'; return; }
    if (file.size > 12 * 1024 * 1024) { status.textContent = 'Escolha uma foto de até 12 MB.'; return; }
    button.disabled = true;
    photo.disabled = true;
    status.textContent = 'Lendo a foto no aparelho…';
    try {
      const image = await imageForOCR(file);
      const {createWorker,PSM} = await import('tesseract.js');
      const base = new URL('/ocr/',location.origin);
      const worker = await createWorker('eng',1,{
        workerPath:new URL('worker.min.js',base).href,
        corePath:new URL('tesseract-core-lstm.wasm.js',base).href,
        langPath:base.href,
        workerBlobURL:false,
        errorHandler: () => {},
      });
      try {
        await worker.setParameters({tessedit_pageseg_mode:PSM.SPARSE_TEXT});
        const result = await worker.recognize(image);
        const reading = readTreadmillText(result.data.text);
        let count = 0;
        for (const [key,value] of Object.entries(reading)) {
          const field = input(group,'[data-treadmill-metric="'+key+'"]');
          if (field && !field.value) { field.value=value; count++; }
        }
        copyDuration();
        status.textContent = count
          ? count+' campo(s) preenchido(s). Confira antes de salvar.'
          : 'Nenhum campo novo foi preenchido. Confira os valores ou digite os números manualmente.';
      } finally { await worker.terminate(); }
    } catch {
      status.textContent = 'A leitura falhou. Tente outra foto ou preencha os dados manualmente.';
    } finally {
      button.disabled = false;
      photo.disabled = false;
    }
  });
}

export function treadmillNotes(root: HTMLElement, notes: string, type: string) {
  if (type !== 'Corrida') return notes;
  const group = root.querySelector<HTMLElement>('[data-treadmill]');
  const url = input(root,'[data-lesson-url]')?.value.trim();
  const safe = url ? lessonURL(url) : null;
  const status = group?.querySelector<HTMLElement>('[data-treadmill-status]');
  if (url && !safe) {
    if (status) status.textContent = 'Use um link de aula que comece com https:// ou http://.';
    input(root,'[data-lesson-url]')?.focus();
    return null;
  }
  const details: string[] = [];
  for (const [key,label] of fields) {
    const field = input(root,'[data-treadmill-metric="'+key+'"]');
    const value = field?.value.trim();
    if (!value) continue;
    const valid = key==='time' ? durationMinutes(value)!==null :
      key==='pace' ? /^\d{1,2}:[0-5]\d$/.test(value) : /^\d{1,4}(?:[.,]\d{1,3})?$/.test(value);
    if (!valid) {
      if (status) status.textContent = 'Confira '+label.toLowerCase()+'.';
      field?.focus();
      return null;
    }
    details.push(label+': '+value);
  }
  return [notes, safe ? 'Aula: '+safe : '', ...details].filter(Boolean).join('\n');
}

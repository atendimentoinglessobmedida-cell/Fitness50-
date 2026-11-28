import {ask} from './feedback';

import {archiveAndRestore,dailyBackups,parseBackup,recoveryKeys} from './backupStorage.ts';
export {recoveryKeys,serializeBackup} from './backupStorage.ts';

export function backupControls(storageKey: string) {
  let legacy = false;
  let copies: string[] = [];
  let daily:string[]=[];
  let reminder=true;
  try {
    legacy = localStorage.getItem(storageKey + '-pre-import') !== null;
    copies = recoveryKeys(localStorage,storageKey).slice(0,3);
    daily=dailyBackups(localStorage,storageKey);
    const last=Date.parse(localStorage.getItem(storageKey+'-last-export')??'');
    reminder=!Number.isFinite(last)||Date.now()-last>=30*86400000;
  } catch {
    return '<p role="status">O armazenamento local está indisponível neste navegador.</p>';
  }
  return '<p>Exporte ou importe os registros deste aparelho.</p>' +
    (reminder?'<p id="backup-reminder">Guarde um JSON para recuperar seu histórico se mudar de aparelho.</p>':'') +
    '<button class="secondary" id="export" type="button">Exportar meus dados</button> ' +
    '<button class="secondary" id="import-backup" type="button">Importar backup</button>' +
    '<input id="backup-file" type="file" accept=".json,application/json" hidden>' +
    (copies.length ? '<details><summary>Cópias anteriores à importação</summary>' + copies.map(key =>
      '<button class="secondary" data-recovery-key="'+encodeURIComponent(key)+'" type="button">Exportar cópia '+new Date(key.slice((storageKey + '-pre-import-').length,(storageKey + '-pre-import-').length+24)).toLocaleString('pt-BR')+'</button>'
    ).join(' ') + '</details>' : '') +
    (daily.length ? '<details><summary>Cópias diárias recentes</summary>'+daily.map(key=>
      '<button class="secondary" data-recovery-key="'+encodeURIComponent(key)+'" type="button">Exportar '+key.slice(-10)+'</button>'
    ).join(' ')+'</details>' : '') +
    (legacy ? ' <button class="secondary" id="export-previous-backup" type="button">Exportar cópia anterior legada</button>' : '') +
    '<p id="backup-status" role="status"></p>';
}

export function downloadBackup(contents: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function restoreBackup(storageKey: string, file: File, status: HTMLElement) {
  let contents: string;
  try {
    contents = await file.text();
    parseBackup(contents);
  } catch (error) {
    status.textContent = error instanceof Error && error.message === 'Versão de backup desconhecida'
      ? error.message : 'Não consegui ler o backup. Escolha um JSON exportado pelo Fitness 50.';
    return;
  }

  const confirmed = await ask(
    'Importar este backup como seus dados ativos neste endereço? ' +
    'O app guardará uma cópia da versão atual deste aparelho antes de importar.'
  );
  if (!confirmed) {
    status.textContent = 'Importação cancelada.';
    return;
  }

  try {
    archiveAndRestore(localStorage,storageKey,contents);
  } catch {
    status.textContent = 'Não foi possível salvar a importação. Seus dados ativos estão preservados.';
    return;
  }

  window.location.reload();
}

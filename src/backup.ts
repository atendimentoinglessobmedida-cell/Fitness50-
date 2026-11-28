const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function parseBackup(contents: string) {
  const data: unknown = JSON.parse(contents, (key, value: unknown) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      throw new Error('Chave inválida');
    }
    return value;
  });

  if (!isRecord(data) || !isRecord(data.weeks) || !isRecord(data.weekPlans)) {
    throw new Error('Formato de backup inválido');
  }

  const validWeeks = Object.values(data.weeks).every(week =>
    isRecord(week) && Object.values(week).every(isRecord)
  );
  const validPlans = Object.values(data.weekPlans).every(week =>
    Array.isArray(week) && week.length === 7 && week.every(day =>
      Array.isArray(day) && day.every(exercise =>
        Array.isArray(exercise) && exercise.length >= 3 &&
        exercise.slice(0, 3).every(field => typeof field === 'string')
      )
    )
  );
  const listKeys = ['extraActivities', 'healthTracking', 'labs', 'bluefitClasses'];
  const validLists = listKeys.every(key => !(key in data) ||
    (Array.isArray(data[key]) && data[key].every(isRecord)));
  const challenge = data.challenge10k;
  const validChallenge = challenge === undefined ||
    (isRecord(challenge) && isRecord(challenge.logs) &&
     Object.values(challenge.logs).every(isRecord) && isRecord(challenge.moveToFriday));

  if (!validWeeks || !validPlans || !validLists || !validChallenge) {
    throw new Error('Estrutura de backup inválida');
  }

  return data;
}

export function backupControls(storageKey: string) {
  const hasPrevious = localStorage.getItem(storageKey + '-pre-import') !== null;
  return '<p>Para trazer seus registros de outro endereço, importe o arquivo JSON exportado pelo Fitness 50.</p>' +
    '<button class="secondary" id="export" type="button">Exportar meus dados</button> ' +
    '<button class="secondary" id="import-backup" type="button">Importar backup</button>' +
    '<input id="backup-file" type="file" accept=".json,application/json" hidden>' +
    (hasPrevious ? ' <button class="secondary" id="export-previous-backup" type="button">Exportar dados anteriores à importação</button>' : '') +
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
    contents = JSON.stringify(parseBackup(await file.text()));
  } catch {
    status.textContent = 'Não consegui ler o backup. Escolha um JSON exportado pelo Fitness 50.';
    return;
  }

  const confirmed = window.confirm(
    'Importar este backup como seus dados ativos neste endereço? ' +
    'O app guardará uma cópia da versão atual deste aparelho antes de importar.'
  );
  if (!confirmed) {
    status.textContent = 'Importação cancelada.';
    return;
  }

  try {
    const current = localStorage.getItem(storageKey);
    if (current !== null && current !== contents) {
      localStorage.setItem(storageKey + '-pre-import', current);
      localStorage.setItem(storageKey, contents);
    } else if (current === null) {
      localStorage.setItem(storageKey, contents);
    }
  } catch {
    status.textContent = 'Não foi possível salvar a importação. Seus dados ativos estão preservados.';
    return;
  }

  window.location.reload();
}

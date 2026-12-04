const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export function parseBackup(contents: string) {
  const data: unknown = JSON.parse(contents, (key, value: unknown) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      throw new Error('Chave inválida');
    }
    return value;
  });

  if (!isRecord(data) || !isRecord(data.weeks) || !isRecord(data.weekPlans)) {
    throw new Error('Formato de backup inválido');
  }

  if (data.schemaVersion !== undefined && data.schemaVersion !== 1) {
    throw new Error('Versão de backup desconhecida');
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

  const {schemaVersion: _version, ...restored} = data;
  return restored;
}

export function serializeBackup(data: Record<string,unknown>) {
  return JSON.stringify({...data,schemaVersion:1}, null, 2);
}

export const MAX_RECOVERY_COPIES = 10;

export function recoveryKeys(storage: Storage, key: string) {
  const prefix = key + '-pre-import-';
  return Array.from({length:storage.length}, (_,index)=>storage.key(index))
    .filter((item): item is string => item !== null && item.startsWith(prefix))
    .sort().reverse();
}

export function archiveAndRestore(storage: Storage, key: string, contents: string, stamp = new Date().toISOString()) {
  const restored = JSON.stringify(parseBackup(contents));
  const current = storage.getItem(key);
  if (current === restored) return;
  if (current !== null) {
    const prefix = key + '-pre-import-' + stamp;
    let archive = prefix;
    for (let suffix=1; storage.getItem(archive)!==null; suffix++) archive=prefix+'-'+suffix;
    storage.setItem(archive,current);
    if (storage.getItem(archive)!==current) throw new Error('Não foi possível preservar os dados existentes.');
  }
  storage.setItem(key,restored);
  for (const old of recoveryKeys(storage,key).slice(MAX_RECOVERY_COPIES)) {
    try { storage.removeItem(old); } catch { /* limpeza opcional */ }
  }
}
